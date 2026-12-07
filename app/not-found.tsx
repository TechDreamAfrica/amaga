import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />
      <main id="main" className="flex flex-1 items-center justify-center px-5 py-24">
        <div className="max-w-md text-center">
          <p className="eyebrow justify-center">Page not found</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-navy">
            This page has wandered off.
          </h1>
          <p className="mt-3 text-[14.5px] leading-7 text-slate-600">
            The page you were looking for does not exist. Your stories are still welcome — start from
            the homepage or go straight to the contribution form.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-light"
            >
              Back to the project
            </Link>
            <Link
              href="/contribute"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-navy/25 px-5 text-sm font-semibold text-navy hover:border-navy hover:bg-cream"
            >
              Contribute your work
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
