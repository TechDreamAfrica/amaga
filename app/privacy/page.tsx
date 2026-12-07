import type { Metadata } from "next";
import Link from "next/link";
import { LegalNotice, LegalShell } from "@/components/legal-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Ghana Creative AI collects, stores, protects and deletes contributor information and creative submissions.",
};

const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@ghanacreativeai.example";

export default function PrivacyPage() {
  return (
    <LegalShell
      title="Privacy Policy"
      version="1.0"
      updated="7 December 2026"
      intro="This policy explains what personal information we collect from contributors, why we need it, how it is protected, how long we keep it, and how you can withdraw a contribution or ask us to delete your data."
      aside={
        <nav className="rounded-xl border border-slate-200 bg-white p-4" aria-label="On this page">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">On this page</p>
          <ul className="mt-2 space-y-1.5">
            {[
              ["#who", "Who we are"],
              ["#what", "What we collect"],
              ["#why", "Why we collect it"],
              ["#storage", "Storage and security"],
              ["#sharing", "Sharing"],
              ["#retention", "Retention"],
              ["#withdrawal", "Withdrawal and deletion"],
              ["#rights", "Your rights"],
              ["#contact", "Contact"],
            ].map(([href, label]) => (
              <li key={href}>
                <a href={href} className="text-[12px] text-slate-600 hover:text-navy hover:underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      }
    >
      <h2 id="who">Who we are</h2>
      <p>
        Ghana Creative AI is a Ghana-focused creative AI research and infrastructure project. We
        collect original creative contributions from Ghanaian creatives and communities in order to
        build an ethically sourced, rights-aware dataset for language technology.
      </p>
      <p>
        For the purposes of Ghana’s Data Protection Act, 2012 (Act 843), the project team acts as the
        data controller for contributor information.
      </p>

      <h2 id="what">What we collect</h2>
      <h3>Contributor details</h3>
      <ul>
        <li>your full name, email address and, optionally, your phone number;</li>
        <li>your country, region in Ghana and creative role;</li>
        <li>the date you submitted and any correspondence with our review team.</li>
      </ul>
      <h3>Contribution details</h3>
      <ul>
        <li>the title, description, language, genre and regional context of the work;</li>
        <li>the text you paste and the files you upload (documents, audio, video);</li>
        <li>
          your ownership declaration, permission choices, third-party and community authorisation
          information;
        </li>
        <li>
          consent records — including the agreement version, the timestamp of your consent and a
          cryptographic hash of the consent event — and internal review notes.
        </li>
      </ul>
      <h3>Technical information</h3>
      <p>
        We use Firebase App Check and rate limiting to protect the service from abuse. These tools
        may process a device attestation token, approximate request metadata and timestamps. We do
        not use advertising trackers or sell data to third parties.
      </p>

      <h2 id="why">Why we collect it</h2>
      <ul>
        <li>to receive, acknowledge and administratively manage your contribution;</li>
        <li>to verify ownership, permissions and, where relevant, community authorisation;</li>
        <li>to review quality and cultural suitability;</li>
        <li>to include approved material in research and training datasets you authorised;</li>
        <li>to contact you about your submission, including requesting further information;</li>
        <li>to honour withdrawal requests and to keep an auditable record of consent; and</li>
        <li>to keep the service secure and prevent spam and abuse.</li>
      </ul>
      <p>
        We rely on your consent for the permissions you grant, and on the legitimate interests of the
        project for security, abuse prevention and the administration of contributions.
      </p>

      <h2 id="storage">Storage and security</h2>
      <ul>
        <li>
          Submission metadata is stored in Cloud Firestore; uploaded files are stored in Firebase
          Cloud Storage, which encrypts data in transit and at rest.
        </li>
        <li>
          Files are uploaded directly from your browser to private cloud storage using resumable
          uploads. They are not routed through, or stored on, the application server.
        </li>
        <li>
          Storage objects are private by default. Access requires an authenticated reviewer role;
          public download links are never generated for unreviewed material.
        </li>
        <li>
          Uploads are validated for file type and size, and scanned for malware before review.
          Security rules restrict reads and writes to authorised roles.
        </li>
        <li>Administrative access is role-based and logged. Reviewer actions are auditable.</li>
        <li>
          Consent evidence is stored with the agreement version and timestamp so that the exact
          permission you granted can be reconstructed.
        </li>
      </ul>
      <p>
        No system is perfectly secure. If a breach affecting contributor data occurs, we will notify
        affected contributors and the relevant authority as required by Act 843.
      </p>

      <h2 id="sharing">Sharing and disclosure</h2>
      <p>We do not sell contributor data. We share information only:</p>
      <ul>
        <li>
          with our infrastructure providers (Google Firebase for database, storage, authentication
          and abuse protection; Vercel for hosting), who process data on our instructions;
        </li>
        <li>
          with reviewers and researchers bound by confidentiality obligations, on a need-to-know
          basis;
        </li>
        <li>where required by law or a valid legal process in Ghana; or</li>
        <li>with your explicit consent.</li>
      </ul>
      <p>
        Approved contributions may be included in research datasets or model training runs. Where
        this happens, personal contact details are removed and only the work itself, its metadata and
        the attribution you agreed to are included. Reference-only material is never merged into
        training exports.
      </p>

      <h2 id="retention">Retention and deletion</h2>
      <p>
        We keep personal data only as long as it is needed for the purpose it was collected, as set
        out below.
      </p>
      <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-left text-[12.5px]">
          <thead className="bg-cream text-[10.5px] uppercase tracking-[0.08em] text-slate-500">
            <tr>
              <th className="px-3 py-2 font-semibold">Record</th>
              <th className="px-3 py-2 font-semibold">Retention</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-600">
            {[
              ["Contact details and submission metadata", "24 months after the last review activity, or earlier on verified deletion request"],
              ["Uploaded files", "24 months, unless approved for a dataset, in which case retained for the life of that dataset or until withdrawal"],
              ["Consent and permission records", "Retained for as long as the work is used, plus 6 years to evidence authorisation"],
              ["Review notes and audit logs", "6 years"],
              ["Rejected or withdrawn submissions", "Files deleted within 30 days; minimal record of the decision retained for audit"],
              ["Security and abuse-prevention logs", "12 months"],
            ].map(([a, b]) => (
              <tr key={a}>
                <td className="px-3 py-2.5 align-top font-medium text-navy">{a}</td>
                <td className="px-3 py-2.5 align-top">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3">
        Records may be kept longer where the law requires it, or where a dispute or rights claim is
        ongoing.
      </p>

      <h2 id="withdrawal">Withdrawal and deletion</h2>
      <p>
        You can withdraw a contribution, or reduce the permissions you granted, at any time using the{" "}
        <Link href="/withdraw">withdrawal form</Link> or by emailing{" "}
        <a href={`mailto:${contact}`}>{contact}</a>. Please include your submission reference so we
        can locate the record.
      </p>
      <h3>What happens after a withdrawal request</h3>
      <ul>
        <li>
          <strong>Within 5 working days</strong> we acknowledge the request and verify it against the
          submission record.
        </li>
        <li>
          <strong>Within 30 days</strong> we stop all use permitted only by the withdrawn permission,
          remove the work and its files from our systems, and exclude it from future dataset versions,
          exports and public displays.
        </li>
        <li>
          We record the date, the permission affected and the action taken, so the change can be
          audited.
        </li>
      </ul>
      <h3>What withdrawal cannot do</h3>
      <p>
        Withdrawal cannot retract a model’s previously learned behaviour, because trained model
        weights are not a searchable copy of your work. It also cannot recall material already
        published with your earlier permission. Where your work was part of a completed training run,
        we will note the withdrawal, exclude the work from all future training and evaluation, and
        consider retraining at the next scheduled model release. We will be honest with you about what
        a specific withdrawal can and cannot achieve.
      </p>
      <p>
        You may also ask us to delete your contact details while keeping an anonymous record of the
        contribution. This affects our ability to contact you about future changes.
      </p>

      <h2 id="rights">Your rights</h2>
      <p>Under Act 843 you have the right to:</p>
      <ul>
        <li>ask what personal data we hold about you, and receive a copy;</li>
        <li>ask us to correct inaccurate information;</li>
        <li>ask us to delete data we no longer have a lawful reason to keep;</li>
        <li>withdraw consent for the permissions you granted;</li>
        <li>object to processing based on our legitimate interests; and</li>
        <li>complain to the Data Protection Commission of Ghana.</li>
      </ul>
      <p>
        To exercise any of these rights, email <a href={`mailto:${contact}`}>{contact}</a>. We aim to
        respond within 30 days. We may need to verify your identity before acting on a request.
      </p>

      <h2>Children and young contributors</h2>
      <p>
        Contributors under 18 should submit with the involvement of a parent or guardian, who must be
        able to authorise the permissions granted. If we learn that a contribution was submitted by a
        child without appropriate authorisation, we will remove it.
      </p>

      <h2>International transfers</h2>
      <p>
        Our infrastructure providers may process data outside Ghana. Where this happens, we rely on
        contractual safeguards and standard data protection terms with those providers, consistent
        with Act 843’s requirements for cross-border transfers.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy as the project develops. Each version is dated, and the version that
        applied when you submitted remains attached to your consent record. Material changes will be
        announced on this page.
      </p>

      <h2 id="contact">Contact</h2>
      <p>
        Email <a href={`mailto:${contact}`}>{contact}</a> for privacy questions, deletion requests and
        withdrawal enquiries. For the terms you agree to when submitting, see the{" "}
        <Link href="/agreement">Contributor Agreement</Link>.
      </p>
      <LegalNotice />
    </LegalShell>
  );
}
