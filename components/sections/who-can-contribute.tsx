import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { MapPin } from "lucide-react";

const roles = [
  "Storytellers",
  "Authors and writers",
  "Musicians and songwriters",
  "Screenwriters",
  "Film producers",
  "Actors and theatre practitioners",
  "Documentary filmmakers",
  "Poets",
  "Cultural researchers",
  "Historians",
  "Language researchers",
  "Students",
  "Traditional knowledge custodians",
  "Creative organisations",
];

export function WhoCanContribute() {
  return (
    <section id="who" className="section-y scroll-mt-20 border-b border-slate-200 bg-cream">
      <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <span className="eyebrow">Who can contribute</span>
          <h2 className="h2 mt-3">This Project Is for Every Ghanaian Creative.</h2>
          <p className="lede mt-4">
            You do not need a publisher, a studio or a professional profile. If you have created
            something of your own — or are authorised to share cultural material — there is a place
            for you here.
          </p>
          <p className="mt-3 text-[13.5px] leading-6 text-slate-600">
            We especially encourage contributions from all regions of Ghana and from every Ghanaian
            language community, including smaller language groups that are rarely represented in
            technology.
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ghana-red" aria-hidden />
            <p className="text-[12.5px] leading-6 text-slate-600">
              Greater Accra, Ashanti, Central, Western, Western North, Eastern, Volta, Oti, Northern,
              Savannah, North East, Upper East, Upper West, Bono, Bono East and Ahafo — plus the
              diaspora.
            </p>
          </div>

          <Link
            href="#contribute"
            className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-navy underline decoration-gold decoration-2 underline-offset-4"
          >
            Start your contribution
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <div>
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-2">
            {roles.map((role, i) => (
              <li
                key={role}
                className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-3"
              >
                <span
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cream text-[10.5px] font-semibold tabular-nums text-slate-500"
                  aria-hidden
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[12.5px] font-medium leading-5 text-navy">{role}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12px] leading-5 text-slate-500">
            Not listed? That is fine. Choose “Other” on the form and tell us what you do.
          </p>
        </div>
      </div>
    </section>
  );
}
