# Ghana Creative AI — Creative Contribution Platform

A production-shaped landing page and contribution system for a Ghana-focused creative AI project.
Ghanaian creatives submit original stories, scripts, lyrics, poetry, documentary material and
cultural knowledge — and control, permission by permission, what may be done with their work.

**Design philosophy:** simple to contribute · transparent about rights · built around Ghanaian creativity.

---

## What is included

| Area | Status |
| --- | --- |
| Landing page (hero, categories, why it matters, how it works, who can contribute, FAQ, final CTA) | Complete |
| Contribution form: details, type, content info, text + file upload, ownership, permissions, agreement | Complete, validated |
| File uploads: PDF/DOCX/DOC/TXT/RTF/MP3/WAV/M4A/MP4/MOV/FDX/Fountain, 25 MB each, 5 files | Complete, direct-to-storage with progress |
| Consent records with agreement version, timestamp and evidence hash | Complete |
| Reviewer dashboard: search, filters, review, approve/reject, flags, stats, exports | Complete |
| Firestore + Storage security rules, Cloud Functions | Complete |
| Contribution agreement, privacy policy, withdrawal flow | Complete |
| Firebase Auth / App Check / malware scanning / email delivery | Wired with clear setup steps below |

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run dev:clean  # clears .next first, use after switching branches or builds
```

> **Do not run `npm run build` while the dev server is running.** Both write to `.next`, and the
> production build replaces the chunk manifest the dev server is serving — the page then loads but
> its CSS/JS 404. Stop the dev server first, or run `npm run dev:clean` to recover.

For a production preview, use `npm run build && npm start` **without** a dev server on the same
port.

The app runs **without any configuration** in preview mode: submissions are stored in the browser
(`localStorage`) so you can walk through the whole flow end to end — submit a piece, then open
`/admin` (default password `change-me-admin-password`) and review it.

To use the real backend:

```bash
cp .env.example .env.local     # add your Firebase web config
npm run dev
```

## Architecture

```
app/
  page.tsx                 landing page composition
  contribute/page.tsx      standalone contribution page
  admin/page.tsx           reviewer dashboard (noindex, password-gated)
  agreement/page.tsx       contributor agreement (v1.0)
  privacy/page.tsx         privacy policy, retention table, withdrawal detail
  withdraw/page.tsx        withdrawal request flow
components/
  contribution-form.tsx    the six-step form, upload progress, confirmation
  sections/*               landing page sections
  admin/*                  dashboard + review drawer
  ui/*                     small accessible primitives (button, field, checkbox, progress)
lib/
  constants.ts             categories, languages, regions, limits, statuses
  validation.ts            client validation mirroring server rules
  data-store.ts            Firebase <-> demo data layer, exports, stats
  firebase.ts              lazy Firebase init (no config = preview mode)
firestore.rules            private-by-default, admin-only reads
storage.rules              private files, type/size enforcement, immutable uploads
functions/index.js         validation, routing, signed URLs, exports, withdrawals, retention
firestore.indexes.json     composite indexes for dashboard filters
```

### Data model

Collections match the project specification:

- `contributors` — contributor_id, full_name, email, phone, country, region, creative_role, created_at
- `submissions` — submission_id, contributor_id, title, description, content_type, language, genre,
  region_context, text_content, uploaded_file_urls, submission_status, submitted_at
- `permissions` — permission_id, submission_id, ownership_declaration, ai_training_permission,
  research_permission, public_display_permission, demonstration_permission, commercial_use_permission,
  third_party_rights_status, community_authorization_status, agreement_version, consent_timestamp,
  consent_evidence
- `reviews` — review_id, submission_id, reviewer_id, review_status, rights_review, quality_review,
  cultural_review, review_notes, reviewed_at
- Supporting: `audit_log`, `withdrawal_requests`, `exports`

Statuses: `Received → Awaiting Review → Rights Verification → Approved / Rejected /
Requires Additional Information / Withdrawn`. **Nothing is ever auto-approved for training.**
The Cloud Function forces new records to `reference_only` and a human decision is required before
`dataset_scope` can become `training_approved` (which happens when an approved record with explicit
training permission is exported).

## Firebase setup

1. Create a project, then enable **Firestore**, **Storage**, **Authentication** (Anonymous sign-in,
   plus Email/Password or Google for reviewer accounts) and **App Check** (reCAPTCHA v3 for web,
   enforce on Firestore, Storage and Functions).
2. Register a web app and copy the config into `.env.local`.
3. Deploy rules, indexes and functions:

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add
   firebase deploy --only firestore:rules,firestore:indexes,storage
   cd functions && npm install && cd ..
   firebase deploy --only functions
   ```

4. Create a reviewer account, then grant the admin custom claim by calling the `grantReviewer`
   function once from an existing admin (or via the Admin SDK):

   ```js
   admin.auth().setCustomUserClaims(uid, { admin: true });
   ```

5. Recommended: install the **Trigger Email** extension and add the `submission-received`
   template (the intake function writes to `mail/`). Configure a malware scanner for the storage
   bucket and write `scan_status` before approval — both are marked in code where they plug in.
6. Hosting: import the repository into **Vercel**, add the same environment variables
   (`NEXT_PUBLIC_FIREBASE_*`), and deploy. No server-side secrets are required for the public page.

### Environment variables

See `.env.example`. The public Firebase keys are not secrets; access is controlled by rules and App
Check. `NEXT_PUBLIC_ADMIN_PASSWORD` only gates the **preview** dashboard — in production, remove it
and rely on Firebase Auth custom claims (`admin: true`), which the rules already require.

## Security and privacy model

- **Private by default.** Firestore rules forbid all public reads; Storage rules allow only reviewers
  to read submitted files. A contributor can create a submission but can never set an approved
  status, flag state, review or training scope.
- **Direct-to-storage uploads.** Files go from the browser to Firebase Storage using resumable
  uploads with per-file progress. The application server never proxies file bytes, and uploads are
  immutable once written.
- **File validation twice.** Extension, MIME type and size are checked in the browser, in Storage
  rules, and again in the intake Cloud Function (which quarantines rejects as
  `Requires Additional Information`).
- **Consent evidence** — agreement version, timestamp, exact permission booleans and a hash are
  stored with each permission record and included in exports for auditability.
- **Rights gating** — non-original material, community-sensitive categories, co-created works and
  licensed material are routed to `Rights Verification` and flagged for legal/cultural review.
- **Independent permissions** — five separate permissions, none preselected, plus an explicit
  opt-out for contributors who want review only. Commercial use is a separate, explicit opt-in.
- **Separate datasets** — training-approved and reference-only exports are computed with disjoint
  filters so the two can never be merged by accident. Withdrawn and rejected records are excluded.
- **Withdrawal** — the contributor-facing request is verified against the original email; the
  function removes or reduces permissions, deletes files for full withdrawals, and logs the change.
  The policy is explicit that previously trained models cannot unlearn a work.
- **Retention** — a scheduled sweep purges files and content for rejected/withdrawn submissions
  after 30 days; the privacy policy documents the full schedule.
- **Abuse prevention** — Firebase App Check, anonymous auth for uploads, an intake honeypot, strict
  schema validation, and infrastructure-level rate limiting. Add per-email/IP throttling in the
  intake function (a `rate_limits` collection is reserved and write-only to the Admin SDK).

## UI notes

- The component primitives in `components/ui/` follow the same pattern as shadcn/ui
  (`cva` variants + `tailwind-merge` + native accessible controls). They are checked in rather
  than generated by the shadcn CLI so the repository has no extra setup step.
- Colour tokens: white surfaces, navy `#0E1F3C` text, gold `#C99A2B` accent, and restrained
  red/gold/green Ghana accents used as a 3px rule, card edges and small markers. Flat buttons,
  hairline borders, no gradients, no glass effects, no shadow stacks.

## Accessibility and performance

- Semantic landmarks, skip link, visible focus rings, labelled fields with inline errors and an
  error summary that links to the failing field.
- All controls are native inputs with 44px+ touch targets; dialogs trap scrolling and close on Escape.
- No animation beyond a short fade, and only when `prefers-reduced-motion` allows it.
- Low-bandwidth friendly: one optimised hero image, system fonts, no icon font, no animation
  libraries, static rendering for every page, ~87 kB shared JS.

## Notes for launch

- `public/images/hero-creatives.jpg` is a generated placeholder. Replace it with a properly
  licensed photograph of Ghanaian creatives, with credits and consent on file.
- The agreement and privacy policy are versioned working documents written for transparency. Have
  them reviewed by qualified Ghanaian counsel before large-scale collection; bump
  `AGREEMENT_VERSION` in `lib/constants.ts` when the text changes so consent records stay accurate.
- Contact addresses default to `hello@ghanacreativeai.example`; set `NEXT_PUBLIC_CONTACT_EMAIL`.
- No payment, royalties or compensation are promised anywhere in the product, because no such
  arrangement currently exists.
