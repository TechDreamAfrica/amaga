import Link from "next/link";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "What type of content can I submit?",
    a: "Original stories, scripts, poems, songs, interviews, documentary materials, language resources and other creative content. You can paste text, upload documents, audio or video, or combine formats. If your work does not fit a category neatly, choose “Other” and describe it.",
  },
  {
    q: "Can I submit content in Twi, Fante, Ewe, Ga or other Ghanaian languages?",
    a: "Yes. We welcome contributions in Ghanaian languages. Please identify the language when submitting, and include a short English summary or translation where possible so that reviewers from other language backgrounds can assess the work. Transliterations are welcome but please indicate the writing system used.",
  },
  {
    q: "Do I have to be a professional creative?",
    a: "No. Anyone with original work and the necessary rights or authorisation can contribute. Students, first-time writers, family storytellers and community archivists are as welcome as established professionals.",
  },
  {
    q: "Will I lose ownership of my work?",
    a: "No. Submitting your work does not automatically transfer ownership. Your copyright stays with you or your rights holder. Any permissions you grant must be clearly explained in the contribution agreement, and they are limited to the purposes you select.",
  },
  {
    q: "Will my work automatically be used to train AI?",
    a: "No. Every submission is reviewed. Only material with the necessary rights and permissions may be used for the purposes authorised by the contributor. A submission is never automatically marked as approved for training, and training permission is a separate, optional choice.",
  },
  {
    q: "Can I submit traditional Ghanaian folktales?",
    a: "Traditional cultural expressions require special care. We welcome properly authorised cultural documentation and community-approved contributions. Folktales, oral histories and community-owned expressions are flagged for cultural review, and additional permissions may be required from the community that holds them. Please do not upload material you cannot authorise.",
  },
  {
    q: "Can I withdraw my contribution?",
    a: "Yes. You can request withdrawal at any time using the withdrawal form or by emailing us with your submission reference. We remove the contribution from future dataset versions and exports, and stop any use permitted only by the withdrawn permission. If a model version has already been trained, we cannot retroactively remove what the model learned, but we will document the change, exclude the work from future training runs, and follow our retention policy. Full details are in the privacy policy.",
    links: [
      { href: "/withdraw", label: "Withdrawal process" },
      { href: "/privacy#withdrawal", label: "Privacy policy" },
    ],
  },
  {
    q: "Will I be paid for my contribution?",
    a: "This is currently a voluntary contribution programme and we do not offer payment, royalties or other compensation for submissions. We will not promise benefits that do not exist. If a funded or commissioned programme is introduced, it will be announced separately with a written agreement and clear terms before any work is submitted under it.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="section-y scroll-mt-20 border-b border-slate-200 bg-white">
      <div className="container-page grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
        <div>
          <span className="eyebrow">Frequently asked questions</span>
          <h2 className="h2 mt-3">Questions contributors ask us.</h2>
          <p className="lede mt-4">
            Straight answers about rights, review and what we do with your work. If something is
            still unclear, ask us before you submit.
          </p>
          <Link
            href="/privacy"
            className="mt-4 inline-block text-[13px] font-semibold text-navy underline decoration-gold decoration-2 underline-offset-4"
          >
            Read the full privacy policy
          </Link>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map((item, i) => (
            <details key={item.q} className="group" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-navy/30 [&::-webkit-details-marker]:hidden">
                <span className="text-[14px] font-semibold leading-6 text-navy sm:text-[15px]">
                  {item.q}
                </span>
                <ChevronDown
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <div className="pb-5 pr-8">
                <p className="text-[13.5px] leading-7 text-slate-600">{item.a}</p>
                {item.links && (
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    {item.links.map((l) => (
                      <Link
                        key={l.href}
                        href={l.href}
                        className="text-[12.5px] font-semibold text-navy underline decoration-gold decoration-2 underline-offset-2"
                      >
                        {l.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
