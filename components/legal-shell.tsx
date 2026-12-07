import Link from "next/link";
import { ArrowLeft, FileText, ShieldCheck } from "lucide-react";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

export function LegalShell({
  title,
  intro,
  updated,
  version,
  children,
  aside,
}: {
  title: string;
  intro: string;
  updated: string;
  version: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="border-b border-slate-200 bg-cream">
          <div className="container-page py-10 sm:py-14">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-500 hover:text-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Back to the project
            </Link>
            <div className="mt-4 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                <FileText className="h-3 w-3" aria-hidden />
                Version {version}
              </span>
              <span className="text-[11.5px] text-slate-500">Last updated {updated}</span>
            </div>
            <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight text-navy sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 max-w-2xl text-[14.5px] leading-7 text-slate-600">{intro}</p>
          </div>
        </div>

        <div className="container-page grid gap-10 py-10 lg:grid-cols-[1fr_280px] lg:gap-14">
          <article className="prose-legal max-w-3xl">{children}</article>
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            {aside}
            <div className="rounded-xl border border-slate-200 bg-cream p-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy">
                <ShieldCheck className="h-3.5 w-3.5 text-ghana-green" aria-hidden />
                Questions about rights?
              </p>
              <p className="mt-1.5 text-[12px] leading-5 text-slate-600">
                Contact the project team before submitting anything you are unsure about.
              </p>
              <a
                href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@ghanacreativeai.example"}`}
                className="mt-2 inline-block text-[12px] font-semibold text-navy underline decoration-gold decoration-2 underline-offset-2"
              >
                Email the team
              </a>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function LegalNotice() {
  return (
    <p className="mt-6 rounded-lg border border-slate-200 bg-cream px-4 py-3 text-[12px] leading-6 text-slate-600">
      <strong className="font-semibold text-navy">Document status:</strong> this is version 1.0 of a
      working document written for transparency with contributors. It should be reviewed by
      qualified Ghanaian legal counsel before the project begins large-scale dataset collection.
    </p>
  );
}
