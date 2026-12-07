import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
  tone = "navy",
  label,
}: {
  value: number;
  className?: string;
  tone?: "navy" | "gold";
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-slate-200", className)}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? "Upload progress"}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-200", tone === "gold" ? "bg-gold" : "bg-navy")}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
