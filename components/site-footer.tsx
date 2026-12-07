import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import { Logo } from "./logo";

const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@ghanacreativeai.example";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-[13.5px] leading-6 text-slate-600">
              A Ghana-focused creative AI project building an ethically sourced dataset of
              stories, scripts, songs, poetry and cultural knowledge — with contributors in control
              of their rights.
            </p>
            <a
              href={`mailto:${contactEmail}`}
              className="mt-4 inline-flex items-center gap-2 text-[13px] font-medium text-navy underline decoration-gold decoration-2 underline-offset-4"
            >
              <Mail className="h-4 w-4" aria-hidden />
              {contactEmail}
            </a>
          </div>

          <FooterColumn
            title="Project"
            links={[
              { href: "/#building", label: "What we are building" },
              { href: "/#why", label: "Why it matters" },
              { href: "/#how-it-works", label: "How it works" },
              { href: "/#who", label: "Who can contribute" },
            ]}
          />
          <FooterColumn
            title="Contribute"
            links={[
              { href: "/#contribute", label: "Submit your work" },
              { href: "/#faq", label: "Frequently asked questions" },
              { href: "/withdraw", label: "Withdraw a contribution" },
              { href: "/admin", label: "Reviewer dashboard" },
            ]}
          />
          <FooterColumn
            title="Legal"
            links={[
              { href: "/agreement", label: "Contribution agreement" },
              { href: "/privacy", label: "Privacy policy" },
              { href: "/privacy#retention", label: "Data retention" },
              { href: "/privacy#withdrawal", label: "Withdrawal process" },
            ]}
          />
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Ghana Creative AI. A research and creative infrastructure
            project. All contributed works remain the property of their rights holders.
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-ghana-green" aria-hidden />
            Private by default · Consent recorded with version and timestamp
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">{title}</h3>
      <ul className="mt-3 space-y-2.5">
        {links.map((l) => (
          <li key={l.href + l.label}>
            <Link href={l.href} className="text-[13.5px] text-slate-600 hover:text-navy hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
