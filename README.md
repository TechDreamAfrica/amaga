# Ghana Creative AI

A modern, mobile-responsive landing page and contribution platform inviting Ghanaian creatives to contribute original work to build an African-focused Creative AI.

**Design philosophy: Simple to contribute. Transparent about rights. Built around Ghanaian creativity.**

## What's included

- Welcoming homepage (hero with Ghanaian creative collage, What We Are Building, Why It Matters, How It Works, Who Can Contribute, FAQ, final CTA)
- Functional contribution form: details, content type, language/genre, paste-text + file uploads (PDF/DOCX/TXT/MP3/WAV/video/screenplay, 50 MB limit, per-file progress, direct-to-Storage uploads)
- Ownership declaration (required), separate optional permissions (AI training, research, public display, creative demos, separate commercial-use), plus extra rights/authorization checks for folklore, community, third-party, and co-authored work
- Submission confirmation with submission ID
- Firebase backend integration (Auth, Firestore, Storage, Cloud Functions, App Check) with graceful demo mode when unconfigured
- Admin dashboard (`/admin`): search, filters (type/language/status), permission review, approve/reject/request-info/rights-verification/withdraw, legal & cultural review flags, stats, and CSV export of approved datasets (training-approved kept separate from reference-only)
- Privacy Policy (`/privacy`) and Contribution Agreement (`/agreement`) pages, including withdrawal and compensation terms
- Security rules: `firestore.rules`, `storage.rules`

## Tech stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · Lucide icons · Firebase (Auth, Firestore, Storage, Cloud Functions, App Check) · Vercel hosting

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Without Firebase env vars the site runs in **demo mode**: submissions POST to `/api/submissions` (logged server-side) and the admin dashboard shows sample data. The full UI — including upload progress — works end-to-end.

## Configure Firebase (production)

1. Create a Firebase project; enable Authentication (Email/Password), Cloud Firestore, and Cloud Storage.
2. Copy `.env.example` to `.env.local` and fill in the `NEXT_PUBLIC_FIREBASE_*` values from Firebase Console.
3. Deploy rules: `firebase deploy --only firestore:rules,storage:rules`
4. Deploy functions: `cd functions && npm install && npm run build && firebase deploy --only functions`
5. Set admin custom claims (`admin: true`) for dashboard users; replace the demo admin gate in `app/admin/page.tsx` with Firebase Auth + custom-claim checks.
6. Enable Firebase App Check and verify tokens in the `/api/submissions` route (see TODO there).

## Firestore collections

`contributors`, `submissions`, `permissions`, `reviews` — see `app/lib/types.ts` for field definitions. Submission statuses: Received, Awaiting Review, Rights Verification, Approved, Rejected, Requires Additional Information, Withdrawn. Submissions are never auto-approved for training.

## Deploy to Vercel

Import the repo in Vercel, add the same env vars, and deploy. No build customization needed.
