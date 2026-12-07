import Link from "next/link";
export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3" aria-label="Ghana Creative AI home">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-navy text-sm font-black text-gold" aria-hidden="true">G</span>
          <span className="leading-tight">
            <span className="block text-[15px] font-extrabold tracking-tight text-navy">Ghana Creative AI</span>
            <span className="block text-[11px] font-medium uppercase tracking-widest text-slate-500">Built by Ghanaian creativity</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-semibold text-navy md:flex" aria-label="Primary">
          <Link href="/#building" className="hover:text-ghana-red">What we build</Link>
          <Link href="/#why" className="hover:text-ghana-red">Why it matters</Link>
          <Link href="/#how" className="hover:text-ghana-red">How it works</Link>
          <Link href="/#faq" className="hover:text-ghana-red">FAQ</Link>
          <Link href="/admin" className="hover:text-ghana-red">Admin</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/agreement" className="hidden text-sm font-semibold text-navy hover:text-ghana-red sm:block">Agreement</Link>
          <Link href="/#contribute" className="rounded-md bg-gold px-4 py-2.5 text-sm font-bold text-navy hover:bg-gold-dark hover:text-white">Contribute Your Work</Link>
        </div>
      </div>
      <div className="flex h-1" aria-hidden="true">
        <span className="flex-1 bg-ghana-red" /><span className="flex-1 bg-gold" /><span className="flex-1 bg-ghana-green" />
      </div>
    </header>
  );
}
