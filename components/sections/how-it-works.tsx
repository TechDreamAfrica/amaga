import { Megaphone, ShieldCheck, Sparkles } from "lucide-react";

const steps = [
  {
    icon: Megaphone,
    step: "Step 1",
    title: "Share Your Work",
    body: "Submit an original story, screenplay, poem, song, interview or other creative contribution.",
  },
  {
    icon: ShieldCheck,
    step: "Step 2",
    title: "We Review It",
    body: "Our team checks the submission, ownership information, permissions, content quality and cultural considerations.",
  },
  {
    icon: Sparkles,
    step: "Step 3",
    title: "Help Shape Ghana's Creative AI",
    body: "Only content with the necessary permissions and approvals is included in the relevant research or training datasets.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="section-y scroll-mt-20 border-b border-slate-200 bg-white">
      <div className="container-page">
        <div className="max-w-2xl">
          <span className="eyebrow">How it works</span>
          <h2 className="h2 mt-3">Three steps, from your notebook to responsible AI.</h2>
          <p className="lede mt-4">
            Transparency is part of the process. Here is exactly what happens to a contribution
            after you press submit.
          </p>
        </div>

        <ol className="mt-10 grid gap-4 lg:grid-cols-3">
          {steps.map(({ icon: Icon, step, title, body }, i) => (
            <li key={step} className="relative rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-navy">
                  <Icon className="h-5 w-5 text-gold" aria-hidden />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  {step}
                </span>
              </div>
              <h3 className="mt-5 text-[16px] font-semibold text-navy">{title}</h3>
              <p className="mt-2 text-[13.5px] leading-6 text-slate-600">{body}</p>
              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className="absolute -right-2.5 top-1/2 hidden h-px w-5 -translate-y-1/2 bg-slate-300 lg:block"
                />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
