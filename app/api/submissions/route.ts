import { NextResponse } from "next/server";

// Demo-mode endpoint: when Firebase Admin is not configured, submissions are
// acknowledged and logged server-side. In production, wire this route (or the
// client SDK path in ContributeForm) to Firestore via Firebase Admin SDK with
// App Check verification. Never auto-approve: status is always "Received".
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { contributor, submission, permissions } = body || {};
    if (!contributor?.email || !submission?.title || !permissions?.ownership_declaration) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }
    // TODO(production): verify Firebase App Check token, rate-limit by IP/email,
    // write to Firestore collections: contributors, submissions, permissions.
    console.log("[submission received]", {
      submission_id: submission.submission_id,
      contributor_id: contributor.contributor_id,
      title: submission.title,
      content_type: submission.content_type,
      language: submission.language,
      status: "Received",
      agreement_version: permissions.agreement_version,
      consent_timestamp: permissions.consent_timestamp,
    });
    return NextResponse.json({ ok: true, submission_id: submission.submission_id, status: "Received" });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
