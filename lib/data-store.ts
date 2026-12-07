"use client";

/**
 * Data layer for contributions.
 *
 * - When Firebase env vars are present, submissions and metadata are written to
 *   Cloud Firestore and files go straight to Firebase Storage with resumable
 *   uploads (never proxied through the application server).
 * - Without Firebase configuration the app runs in a clearly-labelled demo mode
 *   backed by localStorage so the page and dashboard are fully explorable.
 *
 * Firestore layout mirrors the documented schema:
 *   contributors/{contributor_id}
 *   submissions/{submission_id}
 *   permissions/{permission_id}
 *   reviews/{review_id}
 */

import { isFirebaseConfigured, loadFirebase } from "./firebase";
import { AGREEMENT_VERSION, type SubmissionStatus } from "./constants";
import type {
  PermissionRecord,
  ReviewRecord,
  Submission,
  SubmissionDraftInput,
  SubmissionFile,
} from "./types";
import { referenceId } from "./utils";

const DEMO_KEY = "gcai.submissions.v1";
const DEMO_SEED_FLAG = "gcai.seeded.v1";

/** Session-only object URLs for demo-mode files (never persisted). */
const demoFileUrls = new Map<string, string>();

export const storeMode = isFirebaseConfigured ? "firebase" : "demo";

/**
 * Firebase SDK modules are imported on demand so the landing page never pays
 * for them. `db` and `storage` come from the lazily-initialised app.
 */
async function firestoreKit() {
  const fb = await loadFirebase();
  if (!fb) return null;
  const mod = await import("firebase/firestore");
  return { db: fb.db, ...mod };
}

async function storageKit() {
  const fb = await loadFirebase();
  if (!fb) return null;
  const mod = await import("firebase/storage");
  return { storage: fb.storage, ...mod };
}

export interface UploadProgress {
  file: string;
  index: number;
  total: number;
  /** 0–100 for the current file */
  percent: number;
  /** 0–100 across all files */
  overall: number;
  state: "uploading" | "done" | "error";
  message?: string;
}

/* ------------------------------------------------------------------ */
/* Local demo persistence                                              */
/* ------------------------------------------------------------------ */

function readDemo(): Submission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DEMO_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Submission[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeDemo(rows: Submission[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEMO_KEY, JSON.stringify(rows));
  } catch {
    /* quota exceeded — demo mode only keeps the in-page list */
  }
}

function seedDemo() {
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem(DEMO_SEED_FLAG)) return;
  if (readDemo().length > 0) return;
  window.localStorage.setItem(DEMO_SEED_FLAG, "1");
  writeDemo(buildSampleData());
}

/* ------------------------------------------------------------------ */
/* Uploads                                                             */
/* ------------------------------------------------------------------ */

async function uploadToFirebase(
  draftId: string,
  files: File[],
  onProgress?: (p: UploadProgress) => void,
): Promise<SubmissionFile[]> {
  const kit = await storageKit();
  if (!kit) return [];
  const { storage, ref: storageRef, uploadBytesResumable, getDownloadURL } = kit;

  const totalBytes = files.reduce((s, f) => s + f.size, 0) || 1;
  const uploaded: SubmissionFile[] = [];
  let completedBytes = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const safeName = file.name.replace(/[^\w.\-]+/g, "_");
    const path = `submissions/${draftId}/${Date.now()}-${safeName}`;
    const task = uploadBytesResumable(storageRef(storage, path), file, {
      contentType: file.type || "application/octet-stream",
      customMetadata: { submissionId: draftId, originalName: file.name },
    });

    await new Promise<void>((resolve, reject) => {
      task.on(
        "state_changed",
        (snap: { bytesTransferred: number; totalBytes: number }) => {
          const filePct = snap.totalBytes ? (snap.bytesTransferred / snap.totalBytes) * 100 : 0;
          const overall = ((completedBytes + snap.bytesTransferred) / totalBytes) * 100;
          onProgress?.({
            file: file.name,
            index: i,
            total: files.length,
            percent: Math.round(filePct),
            overall: Math.min(99, Math.round(overall)),
            state: "uploading",
          });
        },
        (err) => reject(err),
        () => resolve(),
      );
    });

    completedBytes += file.size;
    let url: string | undefined;
    try {
      // Storage rules keep objects private; this only succeeds for authorised
      // callers (e.g. an authenticated contributor or an admin).
      url = await getDownloadURL(task.snapshot.ref);
    } catch {
      url = undefined;
    }
    uploaded.push({ name: file.name, size: file.size, type: file.type, path, url });
    onProgress?.({
      file: file.name,
      index: i,
      total: files.length,
      percent: 100,
      overall: Math.round((completedBytes / totalBytes) * 100),
      state: "done",
    });
  }
  return uploaded;
}

async function uploadDemo(
  draftId: string,
  files: File[],
  onProgress?: (p: UploadProgress) => void,
): Promise<SubmissionFile[]> {
  const totalBytes = files.reduce((s, f) => s + f.size, 0) || 1;
  const uploaded: SubmissionFile[] = [];
  let completedBytes = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const path = `demo/${draftId}/${Date.now()}-${file.name}`;
    // Simulated resumable upload so the progress UI behaves like production.
    const steps = 12;
    for (let step = 1; step <= steps; step++) {
      await new Promise((r) => setTimeout(r, 45 + Math.random() * 70));
      const bytesSoFar = Math.round((file.size * step) / steps);
      onProgress?.({
        file: file.name,
        index: i,
        total: files.length,
        percent: Math.round((step / steps) * 100),
        overall: Math.min(
          99,
          Math.round(((completedBytes + bytesSoFar) / totalBytes) * 100),
        ),
        state: "uploading",
      });
    }
    const blobUrl = typeof URL !== "undefined" ? URL.createObjectURL(file) : undefined;
    if (blobUrl) demoFileUrls.set(path, blobUrl);
    completedBytes += file.size;
    uploaded.push({
      name: file.name,
      size: file.size,
      type: file.type,
      path,
      url: blobUrl,
    });
    onProgress?.({
      file: file.name,
      index: i,
      total: files.length,
      percent: 100,
      overall: Math.round((completedBytes / totalBytes) * 100),
      state: "done",
    });
  }
  return uploaded;
}

/* ------------------------------------------------------------------ */
/* Rate limiting                                                       */
/* ------------------------------------------------------------------ */

/**
 * Asks the backend whether this email has submitted too often in the current
 * window. Fails open if the function is not deployed, so a missing function
 * never blocks a legitimate contributor.
 */
async function enforceRateLimit(email: string): Promise<void> {
  try {
    const fb = await loadFirebase();
    if (!fb) return;
    const { httpsCallable } = await import("firebase/functions");
    const check = httpsCallable<{ email: string }, { allowed: boolean }>(
      fb.functions,
      "checkSubmissionRate",
    );
    const result = await check({ email });
    if (!result.data?.allowed) {
      throw new Error(
        "Too many submissions from this email in a short period. Please wait a few minutes and try again.",
      );
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("Too many submissions")) throw err;
    // Network/function-not-deployed errors are ignored intentionally.
  }
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

export async function createSubmission(
  input: SubmissionDraftInput,
  onProgress?: (p: UploadProgress) => void,
): Promise<Submission> {
  const now = new Date().toISOString();
  const submissionId = referenceId("SUB");
  const contributorId = referenceId("CON");
  const permissionId = referenceId("PERM");

  const uploadedFiles = input.files.length
    ? storeMode === "firebase"
      ? await uploadToFirebase(submissionId, input.files, onProgress)
      : await uploadDemo(submissionId, input.files, onProgress)
    : [];

  const permissions: PermissionRecord = {
    permission_id: permissionId,
    submission_id: submissionId,
    ownership_declaration: input.ownership_declaration,
    ai_training_permission: input.ai_training_permission,
    research_permission: input.research_permission,
    public_display_permission: input.public_display_permission,
    demonstration_permission: input.demonstration_permission,
    commercial_use_permission: input.commercial_use_permission,
    permission_opt_out: input.permission_opt_out,
    third_party_rights_status: input.third_party_rights_status,
    third_party_details: input.third_party_details,
    community_authorization_status: input.community_authorization_status,
    agreement_version: AGREEMENT_VERSION,
    consent_timestamp: input.consent ? now : null,
    consent_evidence: input.consent
      ? JSON.stringify({
          agreement_version: AGREEMENT_VERSION,
          accepted_at: now,
          permissions: {
            ai_training: input.ai_training_permission,
            research: input.research_permission,
            public_display: input.public_display_permission,
            demonstration: input.demonstration_permission,
            commercial_use: input.commercial_use_permission,
          },
          method: "web-form-checkbox",
          text_hash: simpleHash(
            `${submissionId}|${input.email}|${AGREEMENT_VERSION}|${now}`,
          ),
        })
      : "",
  };

  const submission: Submission = {
    submission_id: submissionId,
    contributor_id: contributorId,
    reference: submissionId,
    title: input.title.trim(),
    description: input.description.trim(),
    content_type: input.content_type,
    language: input.language,
    genre: input.genre,
    region_context: input.region_context?.trim() || "",
    text_content: input.text_content,
    uploaded_files: uploadedFiles,
    submission_status: "Received",
    submitted_at: now,
    updated_at: now,
    contributor: {
      contributor_id: contributorId,
      full_name: input.full_name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone?.trim() || "",
      country: input.country,
      region: input.region || "",
      creative_role: input.creative_role,
      created_at: now,
    },
    permissions,
    reviews: [],
    flags: { legal_review: false, cultural_review: false, information_requested: false },
    // Always reference-only at intake. A reviewer decision (and only a reviewer
    // decision) can promote a record to training-approved.
    dataset_scope: "reference_only",
  };

  // Community-sensitive material always needs a human rights check first.
  if (
    input.third_party_rights_status !== "original" ||
    (input.community_authorization_status &&
      input.community_authorization_status !== "not_applicable")
  ) {
    submission.submission_status = "Rights Verification";
  }

  if (storeMode === "firebase") {
    await enforceRateLimit(input.email);
    const kit = await firestoreKit();
    if (kit) {
      const { db, doc, setDoc, serverTimestamp } = kit;
      // Anonymous account keeps the upload path attributable without requiring
      // contributors to create an account. Email verification can be added later.
      const fb = await loadFirebase();
      const auth = fb?.auth;
      if (auth && !auth.currentUser) {
        try {
          const { signInAnonymously } = await import("firebase/auth");
          await signInAnonymously(auth);
        } catch {
          /* continue — security rules will report the failure clearly */
        }
      }
      await setDoc(doc(db, "contributors", contributorId), {
        ...submission.contributor,
        auth_uid: auth?.currentUser?.uid ?? null,
        submission_count: 1,
        created_at: serverTimestamp(),
      });
      // Permissions are written before the submission so the intake function
      // always finds a matching record when it validates and routes the work.
      await setDoc(doc(db, "permissions", permissionId), {
        ...permissions,
        consent_timestamp: input.consent ? serverTimestamp() : null,
        created_at: serverTimestamp(),
      });
      await setDoc(doc(db, "submissions", submissionId), {
        submission_id: submissionId,
        contributor_id: contributorId,
        reference: submission.reference,
        title: submission.title,
        description: submission.description,
        content_type: submission.content_type,
        language: submission.language,
        genre: submission.genre,
        region_context: submission.region_context,
        text_content: submission.text_content,
        uploaded_file_urls: uploadedFiles.map((f) => f.path),
        uploaded_files: uploadedFiles.map(({ name, size, type, path }) => ({ name, size, type, path })),
        submission_status: submission.submission_status,
        submitted_at: serverTimestamp(),
        updated_at: serverTimestamp(),
        flags: submission.flags,
        dataset_scope: "reference_only",
        contributor_name: submission.contributor.full_name,
        contributor_email: submission.contributor.email,
        contributor_country: submission.contributor.country,
        contributor_role: submission.contributor.creative_role,
      });
    }
  } else {
    seedDemo();
    const rows = readDemo();
    rows.unshift(submission);
    writeDemo(rows);
  }

  return submission;
}

export async function listSubmissions(): Promise<Submission[]> {
  if (storeMode === "demo") {
    seedDemo();
    return readDemo().sort((a, b) => (a.submitted_at < b.submitted_at ? 1 : -1));
  }

  const kit = await firestoreKit();
  if (!kit) return [];
  const { db, collection, getDocs, limit: limitTo, orderBy, query } = kit;

  const [subsSnap, contributorsSnap, permsSnap, reviewsSnap] = await Promise.all([
    getDocs(query(collection(db, "submissions"), orderBy("submitted_at", "desc"), limitTo(500))),
    getDocs(collection(db, "contributors")),
    getDocs(collection(db, "permissions")),
    getDocs(collection(db, "reviews")),
  ]);

  const contributors = new Map(contributorsSnap.docs.map((d) => [d.id, d.data()]));
  const perms = new Map<string, PermissionRecord>();
  for (const d of permsSnap.docs) {
    const data = d.data() as PermissionRecord;
    if (data?.submission_id) perms.set(data.submission_id, data);
  }
  const reviews = new Map<string, ReviewRecord[]>();
  for (const d of reviewsSnap.docs) {
    const data = d.data() as ReviewRecord;
    if (!data?.submission_id) continue;
    const list = reviews.get(data.submission_id) ?? [];
    list.push(data);
    reviews.set(data.submission_id, list);
  }

  return subsSnap.docs.map((d) => {
    const data = d.data();
    const c = contributors.get(data.contributor_id) ?? {};
    const toIso = (value: unknown, fallback?: string) => {
      const v = value as { toDate?: () => Date } | string | undefined;
      if (v && typeof v === "object" && typeof v.toDate === "function") return v.toDate().toISOString();
      if (typeof v === "string") return v;
      return fallback;
    };
    return {
      submission_id: data.submission_id ?? d.id,
      contributor_id: data.contributor_id,
      reference: data.reference ?? data.submission_id ?? d.id,
      title: data.title ?? "",
      description: data.description ?? "",
      content_type: data.content_type ?? "",
      language: data.language ?? "",
      genre: data.genre ?? "",
      region_context: data.region_context ?? "",
      text_content: data.text_content ?? "",
      uploaded_files: (data.uploaded_files ?? []).map((f: SubmissionFile) => ({
        ...f,
        url: undefined,
      })),
      submission_status: data.submission_status ?? "Received",
      submitted_at: toIso(data.submitted_at, new Date().toISOString()) as string,
      updated_at: toIso(data.updated_at),
      contributor: {
        contributor_id: data.contributor_id,
        full_name: c.full_name ?? "—",
        email: c.email ?? "—",
        phone: c.phone ?? "",
        country: c.country ?? "",
        region: c.region ?? "",
        creative_role: c.creative_role ?? "",
        created_at: toIso(c.created_at, "") as string,
      },
      permissions: perms.get(data.submission_id) ?? emptyPermissions(data.submission_id ?? d.id),
      reviews: reviews.get(data.submission_id) ?? [],
      flags: data.flags ?? { legal_review: false, cultural_review: false, information_requested: false },
      dataset_scope: data.dataset_scope,
    } satisfies Submission;
  });
}

function emptyPermissions(submissionId: string): PermissionRecord {
  return {
    permission_id: "",
    submission_id: submissionId,
    ownership_declaration: true,
    ai_training_permission: false,
    research_permission: false,
    public_display_permission: false,
    demonstration_permission: false,
    commercial_use_permission: false,
    permission_opt_out: false,
    third_party_rights_status: "unknown",
    community_authorization_status: "unknown",
    agreement_version: AGREEMENT_VERSION,
    consent_timestamp: null,
    consent_evidence: "",
  };
}

export async function updateSubmissionStatus(
  submissionId: string,
  status: SubmissionStatus,
  flags?: Partial<Submission["flags"]>,
): Promise<void> {
  if (storeMode === "demo") {
    const rows = readDemo();
    const idx = rows.findIndex((r) => r.submission_id === submissionId);
    if (idx >= 0) {
      rows[idx] = {
        ...rows[idx],
        submission_status: status,
        dataset_scope: status === "Withdrawn" ? "reference_only" : rows[idx].dataset_scope,
        updated_at: new Date().toISOString(),
        flags: { ...rows[idx].flags, ...(flags ?? {}) },
      };
      writeDemo(rows);
    }
    return;
  }
  const kit = await firestoreKit();
  if (!kit) return;
  const { db, doc, updateDoc, serverTimestamp } = kit;
  await updateDoc(doc(db, "submissions", submissionId), {
    submission_status: status,
    ...(status === "Withdrawn" ? { dataset_scope: "reference_only" } : {}),
    updated_at: serverTimestamp(),
    ...(flags ? { flags } : {}),
  });
}

export async function addReview(
  submissionId: string,
  review: Omit<ReviewRecord, "review_id" | "submission_id" | "reviewed_at">,
): Promise<void> {
  const record: ReviewRecord = {
    review_id: referenceId("REV"),
    submission_id: submissionId,
    reviewed_at: new Date().toISOString(),
    ...review,
  };

  if (storeMode === "demo") {
    const rows = readDemo();
    const idx = rows.findIndex((r) => r.submission_id === submissionId);
    if (idx >= 0) {
      rows[idx] = {
        ...rows[idx],
        submission_status: review.review_status,
        reviews: [record, ...rows[idx].reviews],
        updated_at: record.reviewed_at,
        flags: {
          ...rows[idx].flags,
          legal_review: review.rights_review === "flagged" ? true : rows[idx].flags.legal_review,
          cultural_review:
            review.cultural_review === "flagged" ||
            review.cultural_review === "needs_community_input"
              ? true
              : rows[idx].flags.cultural_review,
        },
        dataset_scope:
          review.review_status === "Approved" &&
          review.rights_review === "clear" &&
          rows[idx].permissions.ai_training_permission &&
          rows[idx].permissions.ownership_declaration &&
          rows[idx].permissions.third_party_rights_status === "original"
            ? "training_approved"
            : rows[idx].dataset_scope,
      };
      writeDemo(rows);
    }
    return;
  }

  const kit = await firestoreKit();
  if (!kit) return;
  const { db, doc, setDoc, updateDoc, serverTimestamp } = kit;
  await setDoc(doc(db, "reviews", record.review_id), {
    ...record,
    reviewed_at: serverTimestamp(),
  });
  // Promotion to training-approved requires an approved review *and* verified
  // permissions. The permission record is re-read so a stale UI cannot force it.
  let datasetScope = "reference_only";
  if (review.review_status === "Approved") {
    const permsSnap = await kit.getDocs(
      kit.query(
        kit.collection(db, "permissions"),
        kit.where("submission_id", "==", submissionId),
        kit.limit(1),
      ),
    );
    const perms = permsSnap.empty ? null : permsSnap.docs[0].data();
    const eligible =
      perms?.ownership_declaration === true &&
      perms?.ai_training_permission === true &&
      perms?.third_party_rights_status === "original" &&
      perms?.community_authorization_status !== "unavailable";
    if (eligible && review.rights_review === "clear") datasetScope = "training_approved";
  }

  await updateDoc(doc(db, "submissions", submissionId), {
    submission_status: review.review_status,
    dataset_scope: datasetScope,
    updated_at: serverTimestamp(),
  });
}

export async function withdrawSubmission(submissionId: string): Promise<void> {
  await updateSubmissionStatus(submissionId, "Withdrawn");
}

export async function recordReviewerAction(
  submissionId: string,
  action: string,
  reviewer = "admin",
): Promise<void> {
  if (storeMode === "demo") return;
  const kit = await firestoreKit();
  if (!kit) return;
  const { db, addDoc, collection, serverTimestamp } = kit;
  await addDoc(collection(db, "audit_log"), {
    submission_id: submissionId,
    actor: reviewer,
    action,
    created_at: serverTimestamp(),
  });
}

/** Demo helper: resolve a file for previewing inside the dashboard. */
export function resolveDemoFileUrl(path: string | undefined) {
  if (!path) return undefined;
  return demoFileUrls.get(path);
}

/** Firebase helper: ask a Cloud Function for a short-lived signed URL. */
export async function getPrivateFileUrl(path: string): Promise<string | null> {
  if (storeMode === "demo") return resolveDemoFileUrl(path) ?? null;
  const kit = await storageKit();
  if (!kit) return null;
  try {
    return await kit.getDownloadURL(kit.ref(kit.storage, path));
  } catch {
    return null;
  }
}

export function computeStats(rows: Submission[]) {
  const byStatus: Record<string, number> = {};
  const byType: Record<string, number> = {};
  const byLanguage: Record<string, number> = {};
  const byRegion: Record<string, number> = {};
  let trainingApproved = 0;
  let referenceOnly = 0;
  let permissionsGranted = 0;
  let commercial = 0;

  for (const r of rows) {
    byStatus[r.submission_status] = (byStatus[r.submission_status] ?? 0) + 1;
    byType[r.content_type] = (byType[r.content_type] ?? 0) + 1;
    byLanguage[r.language] = (byLanguage[r.language] ?? 0) + 1;
    const region = r.region_context || r.contributor.region || "Unspecified";
    byRegion[region] = (byRegion[region] ?? 0) + 1;
    if (r.dataset_scope === "training_approved") trainingApproved++;
    if (r.dataset_scope === "reference_only") referenceOnly++;
    if (
      r.permissions.ai_training_permission ||
      r.permissions.research_permission ||
      r.permissions.public_display_permission ||
      r.permissions.demonstration_permission
    )
      permissionsGranted++;
    if (r.permissions.commercial_use_permission) commercial++;
  }

  return {
    total: rows.length,
    byStatus,
    byType,
    byLanguage,
    byRegion,
    trainingApproved,
    referenceOnly,
    permissionsGranted,
    commercial,
  };
}

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */

/**
 * Only records that are fully verified may be exported for training.
 * Reference-only material (no training permission, unresolved rights or
 * unapproved status) is exported separately and never mixed in.
 */
export function buildExport(
  rows: Submission[],
  scope: "training_approved" | "reference_only",
) {
  const isTrainingEligible = (r: Submission) =>
    r.submission_status === "Approved" &&
    r.permissions.ai_training_permission &&
    r.permissions.ownership_declaration &&
    r.permissions.third_party_rights_status === "original" &&
    r.permissions.community_authorization_status !== "unavailable";

  const eligible = rows.filter((r) => {
    if (r.submission_status === "Rejected" || r.submission_status === "Withdrawn") return false;
    // The two datasets are kept strictly disjoint: a record that qualifies for
    // training never appears in the reference-only export.
    return scope === "training_approved" ? isTrainingEligible(r) : !isTrainingEligible(r);
  });

  return eligible.map((r) => ({
    submission_id: r.submission_id,
    reference: r.reference,
    title: r.title,
    content_type: r.content_type,
    language: r.language,
    genre: r.genre,
    region_context: r.region_context,
    description: r.description,
    text_content: r.text_content,
    files: r.uploaded_files.map((f) => ({ name: f.name, path: f.path, type: f.type, size: f.size })),
    submitted_at: r.submitted_at,
    permissions: {
      agreement_version: r.permissions.agreement_version,
      consent_timestamp: r.permissions.consent_timestamp,
      ai_training: r.permissions.ai_training_permission,
      research: r.permissions.research_permission,
      public_display: r.permissions.public_display_permission,
      demonstration: r.permissions.demonstration_permission,
      commercial_use: r.permissions.commercial_use_permission,
    },
    rights: {
      ownership_declaration: r.permissions.ownership_declaration,
      third_party_rights_status: r.permissions.third_party_rights_status,
      community_authorization_status: r.permissions.community_authorization_status,
    },
    status: r.submission_status,
    dataset_scope: scope,
    exported_at: new Date().toISOString(),
  }));
}

export function toCsv(records: Record<string, unknown>[]) {
  if (!records.length) return "";
  const headers = Array.from(
    new Set(records.flatMap((r) => Object.keys(r))),
  );
  const escape = (value: unknown) => {
    if (value === null || value === undefined) return "";
    const str =
      typeof value === "object" ? JSON.stringify(value) : String(value);
    return `"${str.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
  };
  return [
    headers.join(","),
    ...records.map((row) => headers.map((h) => escape(row[h])).join(",")),
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function simpleHash(input: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function buildSampleData(): Submission[] {
  const day = 24 * 60 * 60 * 1000;
  const iso = (offsetDays: number) => new Date(Date.now() - offsetDays * day).toISOString();

  const base = (
    partial: Partial<Submission> & {
      submission_id: string;
      contributorName: string;
      email: string;
      region: string;
      role: string;
      type: string;
      language: string;
      genre: string;
      title: string;
      description: string;
      status: SubmissionStatus;
      perms: Partial<PermissionRecord>;
      daysAgo: number;
      thirdParty?: string;
      community?: string;
      reviewNote?: string;
    },
  ): Submission => ({
    submission_id: partial.submission_id,
    contributor_id: `CON-${partial.submission_id.slice(-6)}`,
    reference: partial.submission_id,
    title: partial.title,
    description: partial.description,
    content_type: partial.type,
    language: partial.language,
    genre: partial.genre,
    region_context: partial.region,
    text_content: partial.description,
    uploaded_files: [],
    submission_status: partial.status,
    submitted_at: iso(partial.daysAgo),
    updated_at: iso(partial.daysAgo),
    contributor: {
      contributor_id: `CON-${partial.submission_id.slice(-6)}`,
      full_name: partial.contributorName,
      email: partial.email,
      phone: "",
      country: "Ghana",
      region: partial.region,
      creative_role: partial.role,
      created_at: iso(partial.daysAgo),
    },
    permissions: {
      permission_id: `PERM-${partial.submission_id.slice(-6)}`,
      submission_id: partial.submission_id,
      ownership_declaration: true,
      ai_training_permission: false,
      research_permission: false,
      public_display_permission: false,
      demonstration_permission: false,
      commercial_use_permission: false,
      permission_opt_out: false,
      third_party_rights_status: partial.thirdParty ?? "original",
      third_party_details: "",
      community_authorization_status: partial.community ?? "not_applicable",
      agreement_version: AGREEMENT_VERSION,
      consent_timestamp: iso(partial.daysAgo),
      consent_evidence: JSON.stringify({ agreement_version: AGREEMENT_VERSION, accepted_at: iso(partial.daysAgo), method: "web-form-checkbox" }),
      ...partial.perms,
    },
    reviews: partial.reviewNote
      ? [
          {
            review_id: `REV-${partial.submission_id.slice(-6)}`,
            submission_id: partial.submission_id,
            reviewer_id: "reviewer.demo",
            review_status: partial.status,
            rights_review: partial.status === "Approved" ? "clear" : "pending",
            quality_review: partial.status === "Approved" ? "accepted" : "pending",
            cultural_review: "clear",
            review_notes: partial.reviewNote,
            reviewed_at: iso(Math.max(0, partial.daysAgo - 1)),
          },
        ]
      : [],
    flags: { legal_review: false, cultural_review: false, information_requested: false },
  });

  const rows: Submission[] = [
    base({
      submission_id: "SUB-DEMO-001",
      contributorName: "Ama Serwaa Mensah",
      email: "ama.mensah@example.com",
      region: "Ashanti",
      role: "Storyteller",
      type: "Short story",
      language: "Twi (Akan)",
      genre: "Social realism",
      title: "The Rainmaker's Granddaughter",
      description:
        "A short story about a young woman in Kumasi who inherits her grandfather's rainmaking duties and must reconcile tradition with city life.",
      status: "Approved",
      daysAgo: 9,
      perms: { ai_training_permission: true, research_permission: true, public_display_permission: true },
      reviewNote: "Original work confirmed. Language quality strong. Training use authorised.",
    }),
    base({
      submission_id: "SUB-DEMO-002",
      contributorName: "Kwame Ofori",
      email: "kwame.ofori@example.com",
      region: "Greater Accra",
      role: "Screenwriter",
      type: "Movie screenplay",
      language: "English",
      genre: "Drama",
      title: "Accra Nocturne",
      description:
        "A feature screenplay following two trotro drivers across one long Accra night, written in English with Twi dialogue passages.",
      status: "Awaiting Review",
      daysAgo: 3,
      perms: { ai_training_permission: true, research_permission: true },
      reviewNote: "",
    }),
    base({
      submission_id: "SUB-DEMO-003",
      contributorName: "Efua Nartey",
      email: "efua.nartey@example.com",
      region: "Volta",
      role: "Cultural researcher",
      type: "Oral history",
      language: "Ewe",
      genre: "Historical",
      title: "Anlo Fishing Songs of the Volta",
      description:
        "Transcripts and translations of songs recorded with elders in Anloga, documented with community consent for research and cultural archiving.",
      status: "Rights Verification",
      daysAgo: 5,
      thirdParty: "traditional",
      community: "documented",
      perms: { research_permission: true, public_display_permission: true },
      reviewNote: "Community consent letter on file; awaiting cultural review sign-off.",
    }),
    base({
      submission_id: "SUB-DEMO-004",
      contributorName: "Nana Yaa Boateng",
      email: "nana.boateng@example.com",
      region: "Central",
      role: "Musician / songwriter",
      type: "Original song lyrics",
      language: "Fante (Mfantse)",
      genre: "Highlife",
      title: "Sea Breeze Highlife",
      description:
        "Original highlife lyrics in Fante about returning home to Cape Coast after years abroad, with chord notes for the composer.",
      status: "Received",
      daysAgo: 1,
      perms: { ai_training_permission: true, demonstration_permission: true },
      thirdParty: "co_created",
      reviewNote: "",
    }),
    base({
      submission_id: "SUB-DEMO-005",
      contributorName: "Ibrahim Sulley",
      email: "ibrahim.sulley@example.com",
      region: "Northern",
      role: "Documentary filmmaker",
      type: "Documentary script",
      language: "Dagbani",
      genre: "Documentary and non-fiction",
      title: "Mole Voices",
      description:
        "A documentary treatment and narration script on the changing livelihoods around Mole National Park, in Dagbani with English translation.",
      status: "Requires Additional Information",
      daysAgo: 7,
      perms: { research_permission: true },
      thirdParty: "third_party",
      reviewNote: "Contributor asked to confirm rights to the archival park footage referenced.",
    }),
  ];

  return rows.map((r) => ({
    ...r,
    dataset_scope:
      r.submission_status === "Approved" &&
      r.permissions.ai_training_permission &&
      r.permissions.third_party_rights_status === "original"
        ? "training_approved"
        : "reference_only",
  }));
}


/* ------------------------------------------------------------------ */
/* Withdrawal requests                                                 */
/* ------------------------------------------------------------------ */

export interface WithdrawalRequestInput {
  reference: string;
  email: string;
  reason: string;
  scope: "all" | "training_only" | "display_only" | "commercial_only";
}

export async function createWithdrawalRequest(
  input: WithdrawalRequestInput,
): Promise<{ request_id: string }> {
  const request_id = `WDR-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const record = {
    request_id,
    ...input,
    status: "pending_verification",
    created_at: new Date().toISOString(),
  };

  if (storeMode === "firebase") {
    const kit = await firestoreKit();
    if (kit) {
      const { db, addDoc, collection, serverTimestamp } = kit;
      await addDoc(collection(db, "withdrawal_requests"), {
        ...record,
        created_at: serverTimestamp(),
      });
    }
  } else {
    try {
      const key = "gcai.withdrawals.v1";
      const existing = JSON.parse(window.localStorage.getItem(key) ?? "[]") as unknown[];
      window.localStorage.setItem(key, JSON.stringify([record, ...existing]));
    } catch {
      /* preview mode only */
    }
  }

  return { request_id };
}
