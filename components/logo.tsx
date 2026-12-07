import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="Ghana Creative AI — home"
    >
      <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-lg bg-navy">
        <span className="absolute inset-x-0 top-0 h-[3px] bg-ghana-red" />
        <span className="absolute inset-x-0 bottom-0 h-[3px] bg-ghana-green" />
        <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" aria-hidden>
          <path
            d="M12 4.2 14 9.6l5.6.3-4.4 3.6 1.5 5.4L12 15.7l-4.7 3.2 1.5-5.4L4.4 9.9 10 9.6Z"
            fill="none"
            stroke="#C99A2B"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="leading-tight">
        <span className={cn("block text-[15px] font-semibold tracking-tight", light ? "text-white" : "text-navy")}>
          Ghana Creative AI
        </span>
        <span className={cn("block text-[10px] font-medium uppercase tracking-[0.16em]", light ? "text-white/60" : "text-slate-500")}>
          Creative Contribution
        </span>
      </span>
    </Link>
  );
}
