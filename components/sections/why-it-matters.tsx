import { ArrowRight, Landmark, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";

const benefits = [
  {
    title: "Preserve Ghanaian stories and creative knowledge",
    body: "Move work out of scattered notebooks, hard drives and family archives into a carefully documented, rights-aware collection.",
  },
  {
    title: "Improve AI understanding of Ghanaian languages",
    body: "Give Twi, Fante, Ewe, Ga, Dagbani and other languages the depth that only native creative writing can provide.",
  },
  {
    title: "Support emerging storytellers and filmmakers",
    body: "Create shared infrastructure that Ghanaian creators can build on, rather than relying only on tools designed elsewhere.",
  },
  {
    title: "Encourage new creative opportunities",
    body: "Better tools for drafting, translation and adaptation help creators work faster and reach further.",
  },
  {
    title: "Develop AI tools for Ghanaian creatives",
    body: "Research and evaluation sets that reflect our idioms, humour, proverbs and narrative rhythms.",
  },
  {
    title: "Strengthen African representation in AI",
    body: "Contribute Ghanaian voices to a global conversation where African creativity is too often missing.",
  },
];

export function WhyItMatters() {
  return (
    <section id="why" className="section-y scroll-mt-20 border-b border-slate-200 bg-white">
      <div className="container-page grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div>
          <span className="eyebrow">Why your contribution matters</span>
          <h2 className="h2 mt-3">Help Preserve and Grow Ghanaian Creativity.</h2>
          <div className="mt-4 space-y-4 text-[15px] leading-7 text-slate-600">
            <p>
              Ghana has a rich creative heritage. Yet much of its creative knowledge and language
              content is scattered across communities, personal collections, archives and individual
              creators — often undocumented, hard to find and easy to lose.
            </p>
            <p>
              A creative AI is only as good as what it learns from. Without deliberate,
              permission-based contributions from Ghanaian people, these systems will keep
              misrepresenting our stories, our names and our languages.
            </p>
          </div>

          <div className="mt-7 rounded-xl border border-slate-200 bg-cream p-5">
            <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-navy">
              <ShieldCheck className="h-4 w-4 text-ghana-green" aria-hidden />
              Clear about what happens next
            </p>
            <p className="mt-2 text-[13.5px] leading-6 text-slate-600">
              Submitting does not automatically make your work training data. Every contribution is
              reviewed for ownership, permissions, quality and cultural considerations before any
              approved use.
            </p>
            <Link
              href="#how-it-works"
              className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy underline decoration-gold decoration-2 underline-offset-4"
            >
              See the review process
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>

        <div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {benefits.map((b, i) => (
              <li key={b.title} className="rounded-xl border border-slate-200 bg-white p-4">
                <span className="text-[11px] font-semibold tabular-nums text-gold-dark">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-1.5 text-[14px] font-semibold leading-6 text-navy">{b.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-6 text-slate-600">{b.body}</p>
              </li>
            ))}
          </ul>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-ghana-red" aria-hidden />
              <p className="text-[12.5px] leading-6 text-slate-600">
                <strong className="block font-semibold text-navy">All 16 regions</strong>
                Contributions welcome from every region and the diaspora.
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-ghana-green" aria-hidden />
              <p className="text-[12.5px] leading-6 text-slate-600">
                <strong className="block font-semibold text-navy">Cultural care</strong>
                Community-owned knowledge needs community authorisation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
