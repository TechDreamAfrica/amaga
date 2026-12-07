import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Clock, FileX2, MessageSquare, RefreshCw } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WithdrawForm } from "@/components/withdraw-form";

export const metadata: Metadata = {
  title: "Withdraw a contribution",
  description:
    "Request withdrawal of a creative contribution, or reduce the permissions you granted, at any time.",
};

const steps = [
  {
    icon: MessageSquare,
    title: "You tell us",
    body: "Use the form or email us with your submission reference. No reason is required.",
  },
  {
    icon: Clock,
    title: "We verify within 5 days",
    body: "We confirm the request came from the contributor or an authorised party, and acknowledge it in writing.",
  },
  {
    icon: FileX2,
    title: "We stop the use within 30 days",
    body: "Files are removed, the work is excluded from future datasets and exports, and public displays are taken down.",
  },
  {
    icon: RefreshCw,
    title: "We are honest about limits",
    body: "A model trained before your request cannot unlearn your work. We document the change and exclude it from all future training.",
  },
];

export default function WithdrawPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="border-b border-slate-200 bg-cream">
          <div className="container-page py-10">
            <Link href="/" className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-500 hover:text-navy">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Back to the project
            </Link>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-navy sm:text-4xl">
              Withdraw a contribution
            </h1>
            <p className="mt-3 max-w-2xl text-[14.5px] leading-7 text-slate-600">
              Granting permission is not permanent. You can withdraw a contribution, or reduce the
              permissions you gave, at any time — including if you have changed your mind about AI
              training.
            </p>
          </div>
        </div>

        <div className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
          <div>
            <h2 className="text-[15px] font-semibold text-navy">The process, step by step</h2>
            <ol className="mt-4 space-y-3">
              {steps.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-3 rounded-xl border border-slate-200 p-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-cream">
                    <Icon className="h-4 w-4 text-navy" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-navy">{title}</p>
                    <p className="mt-0.5 text-[12px] leading-5 text-slate-600">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-[12px] leading-6 text-slate-500">
              Full details, including retention periods and what cannot be undone, are in the{" "}
              <Link href="/privacy#withdrawal" className="font-semibold text-navy underline decoration-gold decoration-2 underline-offset-2">
                privacy policy
              </Link>{" "}
              and the{" "}
              <Link href="/agreement#withdrawal" className="font-semibold text-navy underline decoration-gold decoration-2 underline-offset-2">
                contributor agreement
              </Link>
              .
            </p>
          </div>

          <WithdrawForm />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
