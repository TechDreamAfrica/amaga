import { ContributionForm } from "@/components/contribution-form";

export function ContributeSection() {
  return (
    <section id="contribute" className="section-y scroll-mt-20 border-b border-slate-200 bg-cream">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow">Contribution form</span>
          <h2 className="h2 mt-3">Share Your Creative Work</h2>
          <p className="lede mx-auto mt-4 max-w-2xl">
            Have a story, script, poem, song, documentary concept or cultural narrative? We would
            love to hear from you.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-ghana-red" /> Takes about 5–8 minutes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-ghana-gold" /> No account required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-ghana-green" /> Works on mobile data
            </span>
          </div>
        </div>

        <div className="mt-10">
          <ContributionForm />
        </div>
      </div>
    </section>
  );
}
