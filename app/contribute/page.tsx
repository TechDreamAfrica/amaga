import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ContributeSection } from "@/components/sections/contribute-section";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Share Your Creative Work",
  description:
    "Submit original Ghanaian stories, scripts, poetry, music, documentary material or cultural knowledge, and choose exactly which permissions you grant.",
};

export default function ContributePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="border-b border-slate-200 bg-cream">
          <div className="container-page py-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-500 hover:text-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Back to the project overview
            </Link>
          </div>
        </div>
        <ContributeSection />
      </main>
      <SiteFooter />
    </div>
  );
}
