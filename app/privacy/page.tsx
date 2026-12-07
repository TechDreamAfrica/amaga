import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Privacy Policy — Ghana Creative AI" };
export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-black text-navy">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-500">Version v1.0 · 7 December 2026 · Ghana Creative AI</p>
      <div className="prose-sm mt-6 space-y-5 text-[15px] leading-relaxed text-slate-700">
        <section><h2 className="text-lg font-extrabold text-navy">What we collect</h2><p>When you contribute, we collect your contact details (name, email, optional phone, country, region, creative role), information about your work (title, description, type, language, genre, region/community), the content you paste or upload, and your ownership declaration, permission choices, agreement version, consent timestamp, and consent evidence. Optional contributor accounts use Firebase Authentication.</p></section>
        <section><h2 className="text-lg font-extrabold text-navy">How we use it</h2><p>To review your submission (rights, quality, and cultural review), contact you about it, and — only where you have explicitly granted the relevant permission and the submission has been approved — include it in research or training datasets for the purposes you selected. We never use submissions for model training beyond the permissions explicitly granted.</p></section>
        <section><h2 className="text-lg font-extrabold text-navy">Storage &amp; security</h2><p>Metadata is stored in Cloud Firestore and files in Firebase Storage, private by default. Access is restricted by Firebase security rules and role-based admin permissions. Uploads are validated by file type and size (50 MB per file), scanned for malware, and protected by Firebase App Check and rate limiting. Private submission links are never exposed publicly.</p></section>
        <section><h2 className="text-lg font-extrabold text-navy">Retention &amp; deletion</h2><p>We retain submissions while they are under review and, for approved material, for as long as needed for the authorized purpose. You may request deletion of your personal data at any time (see Withdrawal below). Consent records are kept as evidence of what was agreed and when.</p></section>
        <section id="withdrawal"><h2 className="text-lg font-extrabold text-navy">Withdrawing a contribution</h2><p>To withdraw, contact us with your submission ID and email address. We will: (1) stop all future use of your contribution, (2) remove it from future dataset exports and training runs, and (3) delete or anonymize copies we control, subject to legal retention duties. Withdrawal cannot undo model training that has already occurred or remove knowledge already incorporated into a trained model — this limitation is explained before you submit and in the Contribution Agreement. Withdrawal does not affect uses already completed lawfully under your prior permissions.</p></section>
        <section><h2 className="text-lg font-extrabold text-navy">Your rights</h2><p>You keep ownership of your work. Submitting does not transfer ownership. You may request access, correction, or deletion of your personal data, and you may withdraw permissions prospectively. Contact us via the email on your submission confirmation.</p></section>
        <section><h2 className="text-lg font-extrabold text-navy">Compensation</h2><p>This project does not promise payment, royalties, or other benefits for contributions unless a separate formal arrangement is agreed in writing.</p></section>
        <p><Link href="/agreement" className="font-semibold text-navy underline">Read the Contribution Agreement →</Link></p>
      </div>
    </div>
  );
}
