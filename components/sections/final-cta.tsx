import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";

const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@ghanacreativeai.example";

export function FinalCta() {
  return (
    <section className="bg-navy">
      <div className="container-page py-16 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-gold">
            <span className="flex gap-1" aria-hidden>
              <span className="h-1.5 w-1.5 rounded-full bg-ghana-red" />
              <span className="h-1.5 w-1.5 rounded-full bg-ghana-gold" />
              <span className="h-1.5 w-1.5 rounded-full bg-ghana-green" />
            </span>
            Open call
          </span>
          <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
            Let&apos;s Build the Future of Ghanaian Creativity Together.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-7 text-white/70">
            Every story matters. Every language matters. Every creative voice matters. Share your
            work and help shape an AI that represents Ghanaian creativity.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="#contribute"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-gold px-6 text-[15px] font-semibold text-navy transition-colors hover:bg-white sm:w-auto"
            >
              Contribute Your Work Today
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <a
              href={`mailto:${contactEmail}`}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-white/25 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
            >
              <Mail className="h-4 w-4" aria-hidden />
              Talk to the team first
            </a>
          </div>
          <p className="mt-5 text-[11.5px] text-white/50">
            No account needed · You keep ownership · Reviewed before any use
          </p>
        </div>
      </div>
    </section>
  );
}
