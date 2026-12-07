import { cn } from "@/lib/utils";
import type { SubmissionStatus } from "@/lib/constants";

const statusStyles: Record<SubmissionStatus, string> = {
  Received: "bg-slate-100 text-slate-700 border-slate-200",
  "Awaiting Review": "bg-amber-50 text-amber-800 border-amber-200",
  "Rights Verification": "bg-purple-50 text-purple-800 border-purple-200",
  Approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Rejected: "bg-red-50 text-red-700 border-red-200",
  "Requires Additional Information": "bg-sky-50 text-sky-800 border-sky-200",
  Withdrawn: "bg-slate-100 text-slate-500 border-slate-200",
};

export function StatusBadge({ status, className }: { status: SubmissionStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        statusStyles[status] ?? statusStyles.Received,
        className,
      )}
    >
      {status}
    </span>
  );
}
