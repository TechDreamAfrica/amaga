import Link from "next/link";
export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-mist">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-base font-extrabold text-navy">Ghana Creative AI</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Simple to contribute. Transparent about rights. Built around Ghanaian creativity.
          </p>
          <p className="mt-3 text-xs text-slate-500">An African-focused Creative AI project. Working name — Ghana Creative AI.</p>
        </div>
        <nav aria-label="Footer" className="text-sm">
          <p className="font-bold text-navy">Project</p>
          <ul className="mt-2 space-y-1.5 text-slate-600">
            <li><Link className="hover:text-navy hover:underline" href="/#building">What we are building</Link></li>
            <li><Link className="hover:text-navy hover:underline" href="/#how">How it works</Link></li>
            <li><Link className="hover:text-navy hover:underline" href="/#faq">Frequently asked questions</Link></li>
            <li><Link className="hover:text-navy hover:underline" href="/admin">Administrator dashboard</Link></li>
          </ul>
        </nav>
        <nav aria-label="Legal" className="text-sm">
          <p className="font-bold text-navy">Rights &amp; privacy</p>
          <ul className="mt-2 space-y-1.5 text-slate-600">
            <li><Link className="hover:text-navy hover:underline" href="/agreement">Contribution agreement</Link></li>
            <li><Link className="hover:text-navy hover:underline" href="/privacy">Privacy policy</Link></li>
            <li><Link className="hover:text-navy hover:underline" href="/privacy#withdrawal">Withdraw a contribution</Link></li>
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Submitting work does not transfer ownership. Permissions are always explicit, separate, and optional — except the ownership declaration, which is required.
          </p>
        </nav>
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">© {new Date().getFullYear()} Ghana Creative AI · Accra, Ghana</div>
    </footer>
  );
}
