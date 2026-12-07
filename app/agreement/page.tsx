import type { Metadata } from "next";
import Link from "next/link";
import { LegalNotice, LegalShell } from "@/components/legal-shell";

export const metadata: Metadata = {
  title: "Contribution Agreement",
  description:
    "The terms under which creative work is contributed to Ghana Creative AI, including permissions, ownership and withdrawal.",
};

const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@ghanacreativeai.example";

export default function AgreementPage() {
  return (
    <LegalShell
      title="Contributor Agreement"
      version="1.0"
      updated="7 December 2026"
      intro="This agreement explains what happens when you submit creative work to Ghana Creative AI. It is written to be read, not to be hidden. Please read it before you submit."
      aside={
        <nav className="rounded-xl border border-slate-200 bg-white p-4" aria-label="On this page">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">On this page</p>
          <ul className="mt-2 space-y-1.5">
            {[
              ["#ownership", "1. You keep ownership"],
              ["#permissions", "2. What permissions mean"],
              ["#no-automatic-use", "3. No automatic use"],
              ["#cultural", "4. Community material"],
              ["#promises", "5. Your promises to us"],
              ["#our-promises", "6. Our promises to you"],
              ["#withdrawal", "7. Withdrawal"],
              ["#compensation", "8. Payment"],
              ["#law", "9. Governing law"],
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
      <h2 id="ownership">1. You keep ownership</h2>
      <p>
        Submitting work to Ghana Creative AI does not transfer your copyright, your moral rights or
        any other ownership interest. You (or the rights holder you represent) remain the owner of
        the work. We claim no ownership over your contribution.
      </p>
      <p>
        What you grant us is a limited permission — only for the specific purposes you tick on the
        submission form, and only for so long as that permission is in place.
      </p>

      <h2 id="permissions">2. What the permissions mean</h2>
      <p>
        The form offers five independent permissions. None of them is preselected. You may grant one,
        several, all or none.
      </p>
      <ul>
        <li>
          <strong>AI model training</strong> — your work may be included in datasets used to train
          the Ghana Creative AI model, after review and approval.
        </li>
        <li>
          <strong>AI research and evaluation</strong> — researchers may use your work to test and
          improve language technology for Ghanaian languages, including benchmarking outputs.
        </li>
        <li>
          <strong>Public display with attribution</strong> — your work, or an extract, may be shown
          publicly with credit to you as contributor.
        </li>
        <li>
          <strong>Creative demonstrations</strong> — your work may be used in demos and prototypes
          that show what the model can do.
        </li>
        <li>
          <strong>Commercial AI training and use</strong> — a separate, explicit permission allowing
          use of your work in commercial products or services. If you do not grant this, commercial
          use is not permitted.
        </li>
      </ul>
      <p>
        A permission applies only to the submission it was given for. It does not extend to other
        works you may submit later.
      </p>

      <h2 id="no-automatic-use">3. No automatic use, no guaranteed use</h2>
      <p>
        Every submission is reviewed for ownership, permissions, quality and cultural
        considerations. A submission is never automatically approved for training, and granting
        permission does not guarantee that your work will be used. We may decline to use a
        contribution, for example where rights are unclear, where quality is not suitable, or where
        cultural sensitivities require further authorisation.
      </p>
      <p>
        Material without verified permissions is kept outside training and research datasets. It may
        be retained privately for correspondence, rights administration and audit purposes, as
        described in the <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2 id="cultural">4. Traditional, community and third-party material</h2>
      <p>
        Traditional cultural expressions, oral histories and community knowledge are often held
        collectively rather than owned by an individual. Uploading such material does not make the
        uploader its owner, and we do not assume that an individual contributor holds all relevant
        rights.
      </p>
      <p>
        Where a contribution involves a community, we require information about the community’s
        authorisation and may ask for documented consent from elders, custodians or representative
        bodies. Where a contribution includes third-party text, lyrics, footage or recordings, we
        require the contributor to identify this and to provide written authorisation on request.
        Such submissions are routed to rights and cultural review before any use.
      </p>

      <h2 id="promises">5. Your promises to us</h2>
      <p>By submitting, you confirm that:</p>
      <ul>
        <li>
          you own the work, or you have the authority of the rights holder to submit it on these
          terms;
        </li>
        <li>the work is your original creation, or all third-party material has been identified;</li>
        <li>
          the contribution does not infringe anyone’s copyright, privacy, reputation or other
          rights;
        </li>
        <li>
          you have disclosed any community, publisher, label, studio or commissioning agreement that
          affects the work; and
        </li>
        <li>the information you provide in the form is accurate to the best of your knowledge.</li>
      </ul>

      <h2 id="our-promises">6. Our promises to you</h2>
      <ul>
        <li>We will use your work only for the permissions you selected.</li>
        <li>We will not sell your work as a standalone asset.</li>
        <li>
          We will credit you by name where your work is publicly displayed, unless you ask us not to.
        </li>
        <li>
          We will store consent records with the agreement version, timestamp and the exact
          permission choices you made.
        </li>
        <li>We will keep your submission private by default.</li>
        <li>We will tell you if we cannot verify your rights or need more information.</li>
        <li>We will act on a withdrawal request as set out below.</li>
      </ul>

      <h2 id="withdrawal">7. Withdrawal and changes</h2>
      <p>
        You may withdraw a contribution, or reduce the permissions you granted, at any time by using
        the <Link href="/withdraw">withdrawal form</Link> or by emailing {contact}. We verify the
        request against the submission record, then:
      </p>
      <ul>
        <li>stop all use permitted only by the withdrawn permission;</li>
        <li>remove the work from future dataset versions, exports and public displays;</li>
        <li>
          document the change in our records, and exclude the work from future training runs and
          evaluations.
        </li>
      </ul>
      <p>
        Withdrawal cannot undo learning that has already occurred in a model trained before the
        request, and cannot recall copies already published with your earlier permission. Where a
        model has already been trained, we will record the change, exclude the work going forward,
        and consider retraining at the next scheduled release. Full detail is in the{" "}
        <Link href="/privacy#withdrawal">Privacy Policy</Link>.
      </p>

      <h2 id="compensation">8. Payment and benefits</h2>
      <p>
        This is currently a voluntary contribution programme. We do not pay contributors, and we do
        not offer royalties, revenue shares or other benefits for submissions made under this
        agreement. We will not promise benefits that do not exist.
      </p>
      <p>
        If a funded or commissioned programme is introduced in future, it will be announced
        separately, with its own written terms and payment arrangements agreed before any work is
        submitted under it. Nothing in this agreement creates an expectation of payment.
      </p>

      <h2 id="law">9. Liability, changes and governing law</h2>
      <p>
        You are responsible for the accuracy of the rights information you provide. If a third party
        makes a claim because material you submitted was not yours to submit, you agree to cooperate
        with us in resolving it.
      </p>
      <p>
        We may update this agreement as the project develops. Material changes will be versioned, and
        the version that applied when you submitted will remain attached to your consent record.
        Continued use of a new permission would require your fresh consent.
      </p>
      <p>
        This agreement is governed by the laws of the Republic of Ghana, and disputes are subject to
        the jurisdiction of the courts of Ghana.
      </p>

      <p className="mt-8 text-[12px] text-slate-500">
        Questions about this agreement: <a href={`mailto:${contact}`}>{contact}</a>. See also the{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
      <LegalNotice />
    </LegalShell>
  );
}
