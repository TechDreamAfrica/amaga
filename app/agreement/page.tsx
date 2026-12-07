import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Contribution Agreement — Ghana Creative AI" };
export default function AgreementPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-black text-navy">Contribution Agreement</h1>
      <p className="mt-2 text-sm text-slate-500">Version v1.0-2026-12-07 · Ghana Creative AI</p>
      <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-slate-700">
        <section><h2 className="text-lg font-extrabold text-navy">1. Ownership</h2><p>You confirm that you own the work you submit or have the authority to submit it. Submitting your work does not transfer ownership to Ghana Creative AI. For traditional folklore, community-owned cultural expressions, third-party materials, and works involving other contributors, you must hold the necessary rights and authorization — we do not assume an individual uploader owns rights to all submitted material.</p></section>
        <section><h2 className="text-lg font-extrabold text-navy">2. Permissions are separate and optional</h2><p>By ticking the authorization checkbox, you may grant any combination of: (a) AI model training, (b) AI research and evaluation, (c) public display with attribution, (d) creative demonstrations. Each permission is independent. Commercial AI training and use requires a separate, explicit permission. No permission is preselected, and no permission is implied by submitting.</p></section>
        <section><h2 className="text-lg font-extrabold text-navy">3. Review before use</h2><p>Every submission is reviewed for rights, quality, and cultural considerations. A submission is never automatically approved for training. Only content with the necessary permissions and approvals is included in the relevant research or training datasets. Reference-only and training-approved datasets are kept separate.</p></section>
        <section><h2 className="text-lg font-extrabold text-navy">4. Attribution</h2><p>Where you grant public display permission, we will attribute your work as you request in your submission (name or pseudonym). You may request attribution changes at any time.</p></section>
        <section><h2 className="text-lg font-extrabold text-navy">5. Withdrawal</h2><p>You may withdraw your contribution and permissions prospectively at any time (see the Privacy Policy). Withdrawal stops future use and removes your work from future datasets; it cannot undo model training already completed or copies already incorporated into model development.</p></section>
        <section><h2 className="text-lg font-extrabold text-navy">6. Compensation</h2><p>No payment, royalties, or other benefits are promised for contributions unless a separate formal arrangement is agreed in writing.</p></section>
        <section><h2 className="text-lg font-extrabold text-navy">7. Consent evidence</h2><p>We record your permission choices, the agreement version, a consent timestamp, and consent evidence with each submission so both parties can see exactly what was agreed.</p></section>
        <p><Link href="/privacy" className="font-semibold text-navy underline">Read the Privacy Policy →</Link></p>
      </div>
    </div>
  );
}
