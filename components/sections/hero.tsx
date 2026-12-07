import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, Mic, PenLine } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-white">
      <div className="container-page grid items-center gap-12 py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
        <div className="reveal">
          <span className="eyebrow">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-ghana-red" />
            An open call for Ghanaian creatives
          </span>

          <h1 className="mt-5 text-[34px] font-semibold leading-[1.08] tracking-tight text-navy sm:text-5xl lg:text-[3.3rem]">
            Help Build the Future of
            <span className="relative mt-1.5 block w-fit">
              <span className="relative z-10">Ghanaian Storytelling.</span>
              <span className="absolute inset-x-0 bottom-1 z-0 h-3 bg-gold/30 sm:h-4" aria-hidden />
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-7 text-slate-600 sm:text-[16.5px]">
            Your stories. Your creativity. Our culture. Help us build an AI that understands
            Ghanaian stories, languages, music, films and creative expressions. Share your original
            work and contribute to the future of African creativity.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="#contribute"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-navy px-6 text-[15px] font-semibold text-white transition-colors hover:bg-navy-light"
            >
              Contribute Your Work
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="#building"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-navy/25 bg-white px-6 text-[15px] font-semibold text-navy transition-colors hover:border-navy hover:bg-cream"
            >
              Learn About the Project
            </Link>
          </div>

          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5">
            {["Free to contribute", "You keep ownership", "Reviewed before any use"].map((item) => (
              <li key={item} className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-600">
                <Check className="h-4 w-4 text-ghana-green" strokeWidth={2.5} aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative reveal">
          <div className="absolute -right-3 -top-3 hidden h-24 w-24 border-r-2 border-t-2 border-gold sm:block" aria-hidden />
          <div className="absolute -bottom-3 -left-3 hidden h-24 w-24 border-b-2 border-l-2 border-ghana-green sm:block" aria-hidden />
          <figure className="relative overflow-hidden rounded-2xl border border-slate-200 bg-cream">
            <Image
              src="/images/hero-creatives.jpg"
              alt="Ghanaian writers, filmmakers, musicians and poets collaborating around a table in an Accra studio"
              width={1600}
              height={1067}
              priority
              sizes="(max-width: 1024px) 100vw, 46vw"
              className="h-[300px] w-full object-cover sm:h-[380px] lg:h-[430px]"
            />
            <figcaption className="absolute inset-x-3 bottom-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
              <p className="text-[12.5px] font-semibold text-navy">
                Storytellers, screenwriters, musicians, poets and cultural researchers
              </p>
              <p className="mt-0.5 text-[11.5px] text-slate-500">
                Contributing from all 16 regions of Ghana and the diaspora
              </p>
            </figcaption>
          </figure>
        </div>
      </div>

      <div className="border-t border-slate-200 bg-cream/60">
        <div className="container-page grid grid-cols-2 gap-x-6 gap-y-4 py-5 sm:grid-cols-4">
          {[
            { icon: PenLine, label: "Stories, scripts, poetry", sub: "Written work" },
            { icon: Mic, label: "Songs, oral histories", sub: "Audio and transcript" },
            { icon: BookOpen, label: "Ghanaian languages", sub: "Twi, Fante, Ewe, Ga +" },
            { icon: Check, label: "Rights you control", sub: "Independent permissions" },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-gold-dark" aria-hidden />
              <div>
                <p className="text-[13px] font-semibold text-navy">{label}</p>
                <p className="text-[11.5px] text-slate-500">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
