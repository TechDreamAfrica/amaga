import * as functions from "firebase-functions/v1";
import * as admin from "firebase-admin";
admin.initializeApp();

// On submission create: force status Received, stamp server time.
// Never auto-approve for training.
export const onSubmissionCreated = functions.firestore
  .document("submissions/{submissionId}")
  .onCreate(async (snap) => {
    await snap.ref.update({
      submission_status: "Received",
      submitted_at: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

// On file upload: basic malware-scan hook placeholder.
// Production: call an AV scanning service (e.g. ClamAV / GCP Security Command Center)
// and quarantine files that fail before review.
export const onFileUploaded = functions.storage.object().onFinalize(async (object) => {
  if (!object.name?.startsWith("submissions/")) return;
  console.log(`[scan] ${object.name} (${object.size} bytes) — hook ready for AV integration`);
});
