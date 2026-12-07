/**
 * Ghana Creative AI — Cloud Functions
 *
 * Responsibilities:
 *  - Validate every submission server-side (never trust the browser).
 *  - Route rights-sensitive material to human verification.
 *  - Issue short-lived signed URLs for private files to reviewers only.
 *  - Export only records whose rights and permissions are verified, keeping
 *    training-approved and reference-only datasets separate.
 *  - Process withdrawal requests.
 *  - Enforce retention windows.
 */

const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { logger } = require("firebase-functions");
const admin = require("firebase-admin");
const crypto = require("node:crypto");

admin.initializeApp();
const db = admin.firestore();
const bucket = () => admin.storage().bucket();

const REGION = "europe-west1"; // closest Firebase region to Ghana with full service support
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_FILES = 5;
const MAX_TEXT_CHARS = 200000;
const ALLOWED_EXT = /\.(pdf|docx?|txt|rtf|mp3|wav|m4a|mp4|mov|fdx|fountain)$/i;

const COMMUNITY_SENSITIVE = new Set([
  "Folktale or traditional narrative",
  "Oral history",
  "Cultural documentation",
  "Ghanaian language text",
  "Interview transcript",
]);

function requireAdmin(request) {
  if (!request.auth?.token?.admin) {
    throw new HttpsError("permission-denied", "Reviewer access required.");
  }
  return request.auth;
}

async function audit(submissionId, actor, action, detail = {}) {
  await db.collection("audit_log").add({
    submission_id: submissionId,
    actor,
    action,
    detail,
    created_at: admin.firestore.FieldValue.serverTimestamp(),
  });
}

/* ------------------------------------------------------------------ */
/* Submission intake + validation                                      */
/* ------------------------------------------------------------------ */

exports.onSubmissionCreated = onDocumentCreated(
  { document: "submissions/{submissionId}", region: REGION },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const data = snap.data();
    const submissionId = event.params.submissionId;
    const problems = [];

    if (!data.title || data.title.length > 160) problems.push("invalid_title");
    if (!data.text_content && !(data.uploaded_files || []).length) problems.push("empty_content");
    if ((data.text_content || "").length > MAX_TEXT_CHARS) problems.push("text_too_long");
    if ((data.uploaded_files || []).length > MAX_FILES) problems.push("too_many_files");
    for (const file of data.uploaded_files || []) {
      if (file.size > MAX_FILE_BYTES) problems.push(`file_too_large:${file.name}`);
      if (!ALLOWED_EXT.test(file.name || "")) problems.push(`bad_extension:${file.name}`);
      if (file.path && !String(file.path).startsWith(`submissions/${submissionId}/`)) {
        problems.push(`unexpected_path:${file.name}`);
      }
    }

    if (problems.length) {
      logger.warn("Submission failed server-side validation", { submissionId, problems });
      await snap.ref.update({
        submission_status: "Requires Additional Information",
        validation_problems: problems,
        updated_at: admin.firestore.FieldValue.serverTimestamp(),
      });
      await audit(submissionId, "system", "validation_failed", { problems });
      return;
    }

    // Pull the permission record written alongside the submission.
    const permsSnap = await db
      .collection("permissions")
      .where("submission_id", "==", submissionId)
      .limit(1)
      .get();
    const perms = permsSnap.empty ? null : permsSnap.docs[0].data();

    const needsRightsReview =
      !perms ||
      perms.ownership_declaration !== true ||
      perms.third_party_rights_status !== "original" ||
      (perms.community_authorization_status &&
        perms.community_authorization_status !== "not_applicable") ||
      COMMUNITY_SENSITIVE.has(data.content_type);

    const update = {
      submission_status: needsRightsReview ? "Rights Verification" : "Awaiting Review",
      // Never auto-approve; scope stays reference-only until a human approves.
      dataset_scope: "reference_only",
      updated_at: admin.firestore.FieldValue.serverTimestamp(),
    };

    if (needsRightsReview) {
      update.flags = {
        ...(data.flags || {}),
        legal_review: perms ? perms.third_party_rights_status !== "original" : true,
        cultural_review:
          COMMUNITY_SENSITIVE.has(data.content_type) ||
          (perms &&
            perms.community_authorization_status &&
            perms.community_authorization_status !== "not_applicable"),
        information_requested: false,
      };
    }

    await snap.ref.update(update);
    await audit(submissionId, "system", needsRightsReview ? "routed_to_rights_review" : "intake_accepted");

    // Queue the acknowledgement email through the "Trigger Email" extension.
    if (data.contributor_email) {
      await db.collection("mail").add({
        to: data.contributor_email,
        template: {
          name: "submission-received",
          data: {
            name: data.contributor_name || "friend",
            reference: data.reference || submissionId,
            title: data.title,
            agreementVersion: perms?.agreement_version || "1.0",
          },
        },
      });
    }

    // Malware scanning hook — integrate Cloud Storage scanning (e.g. ClamAV
    // sidecar or a scanning extension) and set `scan_status` before review.
  },
);

/* ------------------------------------------------------------------ */
/* Rate limiting                                                       */
/* ------------------------------------------------------------------ */

const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_MAX = 5; // submissions per email + IP per window

exports.checkSubmissionRate = onCall({ region: REGION }, async (request) => {
  const email = String(request.data?.email || "").trim().toLowerCase();
  if (!email || email.length > 200) {
    throw new HttpsError("invalid-argument", "A valid email address is required.");
  }
  const ip = request.rawRequest?.ip || "unknown";
  const key = crypto.createHash("sha256").update(`${email}|${ip}`).digest("hex").slice(0, 40);
  const ref = db.collection("rate_limits").doc(key);
  const now = Date.now();

  const allowed = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.exists ? snap.data() : null;
    const windowStart = data?.window_start?.toMillis?.() ?? 0;
    const count = now - windowStart < RATE_WINDOW_MS ? data.count : 0;
    if (count >= RATE_MAX) return false;
    tx.set(
      ref,
      {
        email_hash: crypto.createHash("sha256").update(email).digest("hex"),
        count: count + 1,
        window_start: admin.firestore.Timestamp.fromMillis(
          count === 0 ? now : windowStart,
        ),
        updated_at: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
    return true;
  });

  return { allowed, limit: RATE_MAX, window_minutes: RATE_WINDOW_MS / 60000 };
});

/* ------------------------------------------------------------------ */
/* Signed upload URLs for very large files                             */
/* ------------------------------------------------------------------ */

/**
 * For files near the size limit, clients may request a direct signed PUT URL
 * instead of a resumable SDK upload. The URL is scoped to one object path and
 * expires in 10 minutes; Storage rules still validate the object on write.
 */
exports.createUploadUrl = onCall({ region: REGION }, async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in required.");
  const { submissionId, fileName, contentType, size } = request.data || {};
  if (typeof submissionId !== "string" || !/^[A-Za-z0-9-]{6,40}$/.test(submissionId)) {
    throw new HttpsError("invalid-argument", "Invalid submission id.");
  }
  if (typeof fileName !== "string" || !ALLOWED_EXT.test(fileName)) {
    throw new HttpsError("invalid-argument", "Unsupported file type.");
  }
  if (Number(size) > MAX_FILE_BYTES) {
    throw new HttpsError("invalid-argument", "File exceeds the 25 MB limit.");
  }
  const safeName = fileName.replace(/[^\w.\-]+/g, "_");
  const path = `submissions/${submissionId}/${Date.now()}-${safeName}`;
  const [url] = await bucket().file(path).getSignedUrl({
    version: "v4",
    action: "write",
    expires: Date.now() + 10 * 60 * 1000,
    contentType: contentType || "application/octet-stream",
  });
  return { url, path };
});

/* ------------------------------------------------------------------ */
/* Private file access for reviewers                                   */
/* ------------------------------------------------------------------ */

exports.getSubmissionFileUrl = onCall({ region: REGION }, async (request) => {
  requireAdmin(request);
  const path = request.data?.path;
  if (typeof path !== "string" || !path.startsWith("submissions/")) {
    throw new HttpsError("invalid-argument", "A valid submission file path is required.");
  }
  const [url] = await bucket().file(path).getSignedUrl({
    version: "v4",
    action: "read",
    expires: Date.now() + 15 * 60 * 1000,
  });
  return { url };
});

/* ------------------------------------------------------------------ */
/* Dataset export                                                      */
/* ------------------------------------------------------------------ */

function isTrainingEligible(data, perms) {
  return (
    data.submission_status === "Approved" &&
    perms?.ownership_declaration === true &&
    perms?.ai_training_permission === true &&
    perms?.third_party_rights_status === "original" &&
    (perms?.community_authorization_status === "not_applicable" ||
      perms?.community_authorization_status === "documented") &&
    (data.scan_status ?? "clean") === "clean"
  );
}

exports.exportDataset = onCall({ region: REGION, timeoutSeconds: 540 }, async (request) => {
  const auth = requireAdmin(request);
  const scope = request.data?.scope;
  if (!["training_approved", "reference_only"].includes(scope)) {
    throw new HttpsError("invalid-argument", "scope must be training_approved or reference_only.");
  }

  const subsSnap = await db.collection("submissions").limit(5000).get();
  const permSnap = await db.collection("permissions").limit(5000).get();
  const permsBySubmission = new Map();
  for (const doc of permSnap.docs) {
    const p = doc.data();
    if (p.submission_id) permsBySubmission.set(p.submission_id, p);
  }

  const records = [];
  for (const doc of subsSnap.docs) {
    const data = doc.data();
    const perms = permsBySubmission.get(data.submission_id || doc.id);
    if (scope === "training_approved" && !isTrainingEligible(data, perms)) continue;
    if (scope === "reference_only") {
      if (["Rejected", "Withdrawn"].includes(data.submission_status)) continue;
      if (isTrainingEligible(data, perms)) continue; // keep datasets disjoint
    }
    records.push({
      submission_id: data.submission_id || doc.id,
      reference: data.reference,
      title: data.title,
      content_type: data.content_type,
      language: data.language,
      genre: data.genre,
      region_context: data.region_context,
      description: data.description,
      text_content: data.text_content,
      files: (data.uploaded_files || []).map((f) => ({
        name: f.name,
        path: f.path,
        type: f.type,
        size: f.size,
      })),
      submitted_at: data.submitted_at?.toDate?.().toISOString() || null,
      status: data.submission_status,
      dataset_scope: scope,
      permissions: {
        agreement_version: perms?.agreement_version,
        consent_timestamp: perms?.consent_timestamp?.toDate?.().toISOString() || null,
        consent_evidence: perms?.consent_evidence,
        ai_training: !!perms?.ai_training_permission,
        research: !!perms?.research_permission,
        public_display: !!perms?.public_display_permission,
        demonstration: !!perms?.demonstration_permission,
        commercial_use: !!perms?.commercial_use_permission,
      },
      rights: {
        ownership_declaration: !!perms?.ownership_declaration,
        third_party_rights_status: perms?.third_party_rights_status,
        community_authorization_status: perms?.community_authorization_status,
      },
    });
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const path = `exports/${scope}/gcai-${scope}-${stamp}.json`;
  const payload = JSON.stringify(
    {
      project: "Ghana Creative AI",
      scope,
      exported_at: new Date().toISOString(),
      exported_by: auth.uid,
      record_count: records.length,
      record_layout: "one JSON object per submission, JSONL below",
      records,
    },
    null,
    2,
  );

  const file = bucket().file(path);
  await file.save(payload, { contentType: "application/json", resumable: false });
  const [url] = await file.getSignedUrl({
    version: "v4",
    action: "read",
    expires: Date.now() + 60 * 60 * 1000,
  });

  await db.collection("exports").add({
    scope,
    path,
    record_count: records.length,
    exported_by: auth.uid,
    created_at: admin.firestore.FieldValue.serverTimestamp(),
  });
  await audit("dataset", auth.uid, `export_${scope}`, { path, record_count: records.length });

  return { url, path, count: records.length };
});

/* ------------------------------------------------------------------ */
/* Withdrawals                                                         */
/* ------------------------------------------------------------------ */

exports.onWithdrawalRequest = onDocumentCreated(
  { document: "withdrawal_requests/{requestId}", region: REGION },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const req = snap.data();
    const subs = await db
      .collection("submissions")
      .where("reference", "==", req.reference)
      .limit(1)
      .get();

    if (subs.empty) {
      await snap.ref.update({
        status: "not_found",
        processed_at: admin.firestore.FieldValue.serverTimestamp(),
      });
      return;
    }

    const submission = subs.docs[0];
    const data = submission.data();
    if ((data.contributor_email || "").toLowerCase() !== (req.email || "").toLowerCase()) {
      await snap.ref.update({
        status: "verification_failed",
        processed_at: admin.firestore.FieldValue.serverTimestamp(),
      });
      await audit(submission.id, "system", "withdrawal_verification_failed", { requestId: snap.id });
      return;
    }

    const batch = db.batch();
    batch.update(submission.ref, {
      submission_status: "Withdrawn",
      dataset_scope: "reference_only",
      withdrawn_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Reduce or remove permissions according to the requested scope.
    const permsSnap = await db
      .collection("permissions")
      .where("submission_id", "==", data.submission_id || submission.id)
      .limit(1)
      .get();
    if (!permsSnap.empty) {
      const patch = {};
      if (req.scope === "all") {
        patch.ai_training_permission = false;
        patch.research_permission = false;
        patch.public_display_permission = false;
        patch.demonstration_permission = false;
        patch.commercial_use_permission = false;
        patch.withdrawn_at = admin.firestore.FieldValue.serverTimestamp();
      }
      if (req.scope === "training_only") patch.ai_training_permission = false;
      if (req.scope === "display_only") patch.public_display_permission = false;
      if (req.scope === "commercial_only") patch.commercial_use_permission = false;
      batch.update(permsSnap.docs[0].ref, patch);
    }

    batch.update(snap.ref, {
      status: "processed",
      processed_at: admin.firestore.FieldValue.serverTimestamp(),
    });
    await batch.commit();

    // Delete files when the entire contribution is withdrawn.
    if (req.scope === "all") {
      const paths = (data.uploaded_files || []).map((f) => f.path).filter(Boolean);
      await Promise.all(
        paths.map((p) => bucket().file(p).delete({ ignoreNotFound: true }).catch(() => null)),
      );
    }

    await audit(submission.id, "system", `withdrawal_${req.scope}`, { requestId: snap.id });
  },
);

/* ------------------------------------------------------------------ */
/* Retention sweep                                                     */
/* ------------------------------------------------------------------ */

exports.retentionSweep = onSchedule(
  { schedule: "every day 02:00", timeZone: "Africa/Accra", region: REGION },
  async () => {
    const now = Date.now();
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    const snap = await db.collection("submissions").limit(5000).get();

    for (const doc of snap.docs) {
      const data = doc.data();
      const updated = data.updated_at?.toDate?.().getTime() || data.submitted_at?.toDate?.().getTime() || 0;
      const shouldPurge =
        ["Rejected", "Withdrawn"].includes(data.submission_status) &&
        now - updated > thirtyDays;

      if (!shouldPurge) continue;

      const paths = (data.uploaded_files || []).map((f) => f.path).filter(Boolean);
      await Promise.all(
        paths.map((p) => bucket().file(p).delete({ ignoreNotFound: true }).catch(() => null)),
      );
      await doc.ref.update({
        uploaded_files: [],
        uploaded_file_urls: [],
        files_purged_at: admin.firestore.FieldValue.serverTimestamp(),
        text_content: "",
        description: "[content removed under retention policy]",
      });
      await audit(doc.id, "system", "retention_purge");
    }
  },
);

/* ------------------------------------------------------------------ */
/* Reviewer provisioning (one-off, by an existing admin)               */
/* ------------------------------------------------------------------ */

exports.grantReviewer = onCall({ region: REGION }, async (request) => {
  requireAdmin(request);
  const email = request.data?.email;
  if (typeof email !== "string") throw new HttpsError("invalid-argument", "email required");
  const user = await admin.auth().getUserByEmail(email);
  await admin.auth().setCustomUserClaims(user.uid, { admin: true });
  await audit("reviewers", request.auth.uid, "grant_reviewer", { email });
  return { ok: true, uid: user.uid };
});
