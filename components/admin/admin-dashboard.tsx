"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Filter,
  Info,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { SUBMISSION_STATUSES, type SubmissionStatus } from "@/lib/constants";
import {
  buildExport,
  computeStats,
  listSubmissions,
  storeMode,
  toCsv,
} from "@/lib/data-store";
import type { Submission } from "@/lib/types";
import { cn, formatDate, formatDateTime } from "@/lib/utils";
import { ReviewDrawer } from "./review-drawer";

const SESSION_KEY = "gcai.admin.session";

type Tab = "overview" | "submissions" | "exports";

export function AdminDashboard() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [rows, setRows] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.sessionStorage.getItem(SESSION_KEY) === "1") setAuthed(true);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await listSubmissions();
      setRows(data);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : "Could not load submissions. Check your Firebase configuration and security rules.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) void refresh();
  }, [authed, refresh]);

  const onChange = useCallback(() => {
    void refresh();
  }, [refresh]);

  const signIn = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "change-me-admin-password";
    if (password === expected) {
      window.sessionStorage.setItem(SESSION_KEY, "1");
      setAuthed(true);
      setAuthError(null);
      setPassword("");
    } else {
      setAuthError("Incorrect password. Ask a project administrator for access.");
    }
  };

  if (!authed) {
    return (
      <div className="flex min-h-screen flex-col bg-cream">
        <div className="container-page flex h-16 items-center">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-16">
          <form onSubmit={signIn} className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-navy">
              <Lock className="h-5 w-5 text-gold" aria-hidden />
            </span>
            <h1 className="mt-4 text-xl font-semibold text-navy">Reviewer sign in</h1>
            <p className="mt-1.5 text-[13px] leading-6 text-slate-600">
              This area is restricted to authorised Ghana Creative AI reviewers. Submissions and
              contributor details are private.
            </p>
            <label htmlFor="admin-password" className="label mt-5">
              Access password
            </label>
            <Input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your access password"
            />
            {authError && (
              <p role="alert" className="mt-2 text-xs font-medium text-ghana-red">
                {authError}
              </p>
            )}
            <Button type="submit" className="mt-4 w-full">
              Sign in
            </Button>
            <p className="mt-4 rounded-lg bg-cream px-3 py-2.5 text-[11px] leading-5 text-slate-500">
              {storeMode === "demo"
                ? "Preview mode: the dashboard uses sample data stored in this browser. Default password: change-me-admin-password (set NEXT_PUBLIC_ADMIN_PASSWORD to change it)."
                : "In production, protect this route with Firebase Authentication custom claims and restrictive Firestore rules, not a shared password."}
            </p>
            <Link href="/" className="mt-4 block text-center text-[12px] font-medium text-slate-500 hover:text-navy">
              Return to the public site
            </Link>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-slate-200 bg-white">
        <div className="flex h-[3px] w-full" aria-hidden>
          <span className="h-full flex-1 bg-ghana-red" />
          <span className="h-full flex-1 bg-ghana-gold" />
          <span className="h-full flex-1 bg-ghana-green" />
        </div>
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="hidden rounded-full border border-slate-200 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 sm:inline">
              Reviewer dashboard
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-[12.5px] font-medium text-slate-600 hover:border-navy hover:text-navy"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} aria-hidden />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                window.sessionStorage.removeItem(SESSION_KEY);
                setAuthed(false);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-medium text-slate-500 hover:text-navy"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="container-page py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-navy">Submissions</h1>
            <p className="mt-1 text-[13px] text-slate-600">
              Review contributions, verify rights and manage dataset eligibility.
            </p>
          </div>
          <nav className="flex rounded-lg border border-slate-200 bg-white p-1" aria-label="Dashboard sections">
            {(
              [
                { id: "overview", label: "Overview", icon: BarChart3 },
                { id: "submissions", label: "Submissions", icon: Users },
                { id: "exports", label: "Datasets & exports", icon: Download },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                  tab === id ? "bg-navy text-white" : "text-slate-600 hover:text-navy",
                )}
                aria-current={tab === id ? "page" : undefined}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {label}
              </button>
            ))}
          </nav>
        </div>

        {storeMode === "demo" && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-gold/40 bg-gold-pale px-4 py-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden />
            <p className="text-[12px] leading-5 text-navy">
              <strong className="font-semibold">Preview data.</strong> These records live in this
              browser only. Configure Firebase to review real submissions — the schema, statuses and
              export rules are identical.
            </p>
          </div>
        )}

        {loadError && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-ghana-red/30 bg-red-50 px-4 py-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-ghana-red" aria-hidden />
            <p className="text-[12px] leading-5 text-red-800">{loadError}</p>
          </div>
        )}

        {tab === "overview" && <Overview rows={rows} loading={loading} onOpen={(id) => setSelectedId(id)} />}

        {tab === "submissions" && (
          <SubmissionsTable
            rows={rows}
            loading={loading}
            search={search}
            setSearch={setSearch}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            typeFilter={typeFilter}
            setTypeFilter={setTypeFilter}
            languageFilter={languageFilter}
            setLanguageFilter={setLanguageFilter}
            onOpen={(id) => setSelectedId(id)}
          />
        )}

        {tab === "exports" && <Exports rows={rows} />}
      </div>

      {selectedId && (
        <ReviewDrawer
          submission={rows.find((r) => r.submission_id === selectedId) ?? null}
          onClose={() => setSelectedId(null)}
          onChanged={onChange}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

function Overview({
  rows,
  loading,
  onOpen,
}: {
  rows: Submission[];
  loading: boolean;
  onOpen: (id: string) => void;
}) {
  const stats = useMemo(() => computeStats(rows), [rows]);
  const pending = rows.filter(
    (r) => !["Approved", "Rejected", "Withdrawn"].includes(r.submission_status),
  );
  const flagged = rows.filter((r) => r.flags?.legal_review || r.flags?.cultural_review);
  const needsInfo = rows.filter((r) => r.submission_status === "Requires Additional Information");

  const topLanguages = Object.entries(stats.byLanguage)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const topTypes = Object.entries(stats.byType)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxLanguage = Math.max(1, ...topLanguages.map(([, n]) => n));

  return (
    <div className="mt-6 space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total submissions" value={stats.total} hint="All time" />
        <StatCard label="Awaiting action" value={pending.length} hint="Not yet approved, rejected or withdrawn" tone="amber" />
        <StatCard label="Approved for training" value={stats.trainingApproved} hint="Verified rights + explicit training permission" tone="green" />
        <StatCard label="Flagged for review" value={flagged.length} hint={`${needsInfo.length} awaiting contributor information`} tone="red" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="text-[14px] font-semibold text-navy">Needs review</h2>
            <span className="text-[11.5px] text-slate-500">{pending.length} submissions</span>
          </div>
          {loading ? (
            <p className="px-5 py-8 text-center text-[12.5px] text-slate-500">Loading submissions…</p>
          ) : pending.length === 0 ? (
            <p className="px-5 py-8 text-center text-[12.5px] text-slate-500">Everything is up to date.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {pending.slice(0, 6).map((r) => (
                <li key={r.submission_id}>
                  <button
                    type="button"
                    onClick={() => onOpen(r.submission_id)}
                    className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-cream"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-navy">{r.title}</p>
                      <p className="mt-0.5 truncate text-[11.5px] text-slate-500">
                        {r.contributor.full_name} · {r.content_type} · {formatDate(r.submitted_at)}
                      </p>
                    </div>
                    <StatusBadge status={r.submission_status} />
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-[14px] font-semibold text-navy">Languages represented</h2>
          {topLanguages.length === 0 ? (
            <p className="mt-4 text-[12.5px] text-slate-500">No language data yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {topLanguages.map(([lang, count]) => (
                <li key={lang}>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-slate-700">{lang}</span>
                    <span className="tabular-nums text-slate-500">{count}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-navy"
                      style={{ width: `${(count / maxLanguage) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 border-t border-slate-200 pt-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Contribution types
            </h3>
            <ul className="mt-2.5 space-y-1.5">
              {topTypes.map(([type, count]) => (
                <li key={type} className="flex items-center justify-between text-[12px] text-slate-600">
                  <span className="truncate pr-3">{type}</span>
                  <span className="tabular-nums">{count}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  tone = "navy",
}: {
  label: string;
  value: number;
  hint: string;
  tone?: "navy" | "green" | "amber" | "red";
}) {
  const tones = {
    navy: "text-navy",
    green: "text-ghana-green",
    amber: "text-gold-dark",
    red: "text-ghana-red",
  } as const;
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">{label}</p>
      <p className={cn("mt-2 text-2xl font-semibold tabular-nums", tones[tone])}>{value}</p>
      <p className="mt-1 text-[11px] leading-4 text-slate-500">{hint}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Submissions table                                                   */
/* ------------------------------------------------------------------ */

function SubmissionsTable({
  rows,
  loading,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  languageFilter,
  setLanguageFilter,
  onOpen,
}: {
  rows: Submission[];
  loading: boolean;
  search: string;
  setSearch: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  typeFilter: string;
  setTypeFilter: (v: string) => void;
  languageFilter: string;
  setLanguageFilter: (v: string) => void;
  onOpen: (id: string) => void;
}) {
  const types = Array.from(new Set(rows.map((r) => r.content_type))).sort();
  const languages = Array.from(new Set(rows.map((r) => r.language))).sort();

  const filtered = rows.filter((r) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      [r.title, r.contributor.full_name, r.contributor.email, r.reference, r.description]
        .join(" ")
        .toLowerCase()
        .includes(q);
    const matchesStatus = statusFilter === "all" || r.submission_status === statusFilter;
    const matchesType = typeFilter === "all" || r.content_type === typeFilter;
    const matchesLanguage = languageFilter === "all" || r.language === languageFilter;
    return matchesSearch && matchesStatus && matchesType && matchesLanguage;
  });

  return (
    <div className="mt-6">
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by contributor, email, title or reference"
              className="pl-9"
              aria-label="Search submissions"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11.5px] text-slate-500">
              <Filter className="h-3.5 w-3.5" aria-hidden />
              Filters
            </span>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="h-10 w-auto py-1.5 text-[12.5px]"
            >
              <option value="all">All statuses</option>
              {SUBMISSION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by content type"
              className="h-10 w-auto py-1.5 text-[12.5px]"
            >
              <option value="all">All types</option>
              {types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
            <Select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              aria-label="Filter by language"
              className="h-10 w-auto py-1.5 text-[12.5px]"
            >
              <option value="all">All languages</option>
              {languages.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {loading ? (
          <p className="px-5 py-12 text-center text-[12.5px] text-slate-500">Loading submissions…</p>
        ) : filtered.length === 0 ? (
          <p className="px-5 py-12 text-center text-[12.5px] text-slate-500">
            No submissions match these filters.
          </p>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-cream/60 text-[10.5px] uppercase tracking-[0.1em] text-slate-500">
                    <th className="px-4 py-2.5 font-semibold">Work</th>
                    <th className="px-4 py-2.5 font-semibold">Contributor</th>
                    <th className="px-4 py-2.5 font-semibold">Type / language</th>
                    <th className="px-4 py-2.5 font-semibold">Permissions</th>
                    <th className="px-4 py-2.5 font-semibold">Status</th>
                    <th className="px-4 py-2.5 font-semibold">Submitted</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((r) => (
                    <tr key={r.submission_id} className="group hover:bg-cream/60">
                      <td className="max-w-[220px] px-4 py-3">
                        <p className="truncate text-[13px] font-medium text-navy">{r.title}</p>
                        <p className="mt-0.5 font-mono text-[10.5px] text-slate-400">{r.reference}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[12.5px] text-slate-700">{r.contributor.full_name}</p>
                        <p className="truncate text-[11px] text-slate-400">{r.contributor.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[12px] text-slate-700">{r.content_type}</p>
                        <p className="text-[11px] text-slate-400">{r.language}</p>
                      </td>
                      <td className="px-4 py-3">
                        <PermissionSummary submission={r} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={r.submission_status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[11.5px] text-slate-500">
                        {formatDate(r.submitted_at)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onOpen(r.submission_id)}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-[11.5px] font-medium text-navy hover:border-navy"
                        >
                          Review
                          <ChevronRight className="h-3 w-3" aria-hidden />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-slate-100 lg:hidden">
              {filtered.map((r) => (
                <li key={r.submission_id}>
                  <button
                    type="button"
                    onClick={() => onOpen(r.submission_id)}
                    className="w-full px-4 py-4 text-left hover:bg-cream"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[13px] font-semibold text-navy">{r.title}</p>
                      <StatusBadge status={r.submission_status} />
                    </div>
                    <p className="mt-1 text-[11.5px] text-slate-500">
                      {r.contributor.full_name} · {r.content_type}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <PermissionSummary submission={r} />
                      <span className="text-[10.5px] text-slate-400">{formatDate(r.submitted_at)}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2.5 text-[11px] text-slate-500">
          <span>
            {filtered.length} of {rows.length} submissions
          </span>
          <span>Reference-only and training-approved records are handled separately in exports.</span>
        </div>
      </div>
    </div>
  );
}

function PermissionSummary({ submission }: { submission: Submission }) {
  const p = submission.permissions;
  const items = [
    p.ai_training_permission && { key: "train", label: "Training" },
    p.research_permission && { key: "research", label: "Research" },
    p.public_display_permission && { key: "display", label: "Display" },
    p.demonstration_permission && { key: "demo", label: "Demos" },
    p.commercial_use_permission && { key: "commercial", label: "Commercial" },
  ].filter(Boolean) as { key: string; label: string }[];

  if (items.length === 0)
    return <span className="text-[11px] italic text-slate-400">None granted</span>;

  return (
    <span className="flex flex-wrap gap-1">
      {items.map((i) => (
        <span
          key={i.key}
          className={cn(
            "rounded border px-1.5 py-0.5 text-[10px] font-medium",
            i.key === "commercial"
              ? "border-gold/50 bg-gold-pale text-gold-dark"
              : "border-slate-200 bg-white text-slate-600",
          )}
        >
          {i.label}
        </span>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Exports                                                             */
/* ------------------------------------------------------------------ */

function Exports({ rows }: { rows: Submission[] }) {
  const training = useMemo(() => buildExport(rows, "training_approved"), [rows]);
  const reference = useMemo(() => buildExport(rows, "reference_only"), [rows]);

  const download = (data: unknown[], filename: string, format: "json" | "csv") => {
    const blob =
      format === "json"
        ? new Blob([JSON.stringify({ exported_at: new Date().toISOString(), records: data }, null, 2)], {
            type: "application/json",
          })
        : new Blob([toCsv(data as Record<string, unknown>[])], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <div className="mt-6 space-y-4">
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-ghana-red" aria-hidden />
        <div>
          <p className="text-[13px] font-semibold text-navy">Export rules</p>
          <p className="mt-1 text-[12px] leading-6 text-slate-600">
            Only records whose rights and permissions have been verified for the intended use may be
            exported. Training-approved and reference-only datasets are kept separate and must never
            be merged. Withdrawn and rejected records are excluded automatically.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ExportCard
          title="Training-approved dataset"
          description="Approved submissions with explicit AI training permission, a signed ownership declaration, original material and no unresolved community restrictions."
          count={training.length}
          excluded={rows.length - training.length}
          tone="green"
          actions={
            <>
              <Button
                size="sm"
                onClick={() => download(training, `gcai-training-approved-${stamp}.json`, "json")}
                disabled={training.length === 0}
              >
                <Download className="h-3.5 w-3.5" aria-hidden />
                Export JSON
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => download(training, `gcai-training-approved-${stamp}.csv`, "csv")}
                disabled={training.length === 0}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden />
                Export CSV
              </Button>
            </>
          }
          preview={training.slice(0, 3).map((r) => r.title)}
        />

        <ExportCard
          title="Reference-only dataset"
          description="Submissions that may be reviewed or used for research without training authorisation. Includes pending, research-only and rights-verification records — never used for model training."
          count={reference.length}
          excluded={rows.length - reference.length}
          tone="navy"
          actions={
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => download(reference, `gcai-reference-only-${stamp}.json`, "json")}
                disabled={reference.length === 0}
              >
                <Download className="h-3.5 w-3.5" aria-hidden />
                Export JSON
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => download(reference, `gcai-reference-only-${stamp}.csv`, "csv")}
                disabled={reference.length === 0}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden />
                Export CSV
              </Button>
            </>
          }
          preview={reference.slice(0, 3).map((r) => r.title)}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-[14px] font-semibold text-navy">Export manifest</h2>
        <p className="mt-1 text-[12px] leading-5 text-slate-500">
          Every export includes the agreement version, consent timestamp, permission flags and rights
          status for each record so that dataset provenance can be audited.
        </p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Agreement version", value: "1.0" },
            { label: "Consent evidence", value: "Timestamp + text hash" },
            { label: "Storage", value: storeMode === "firebase" ? "Firebase Storage (private)" : "Browser preview" },
          ].map((d) => (
            <div key={d.label} className="rounded-lg bg-cream px-3 py-2.5">
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                {d.label}
              </dt>
              <dd className="mt-0.5 text-[12px] font-medium text-navy">{d.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function ExportCard({
  title,
  description,
  count,
  excluded,
  tone,
  actions,
  preview,
}: {
  title: string;
  description: string;
  count: number;
  excluded: number;
  tone: "green" | "navy";
  actions: React.ReactNode;
  preview: string[];
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-semibold text-navy">{title}</h2>
          <p className="mt-1.5 max-w-sm text-[12px] leading-5 text-slate-600">{description}</p>
        </div>
        <span
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-lg",
            tone === "green" ? "bg-ghana-green/10" : "bg-cream",
          )}
        >
          {tone === "green" ? (
            <ShieldCheck className="h-4 w-4 text-ghana-green" aria-hidden />
          ) : (
            <FileSpreadsheet className="h-4 w-4 text-navy" aria-hidden />
          )}
        </span>
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-2xl font-semibold tabular-nums text-navy">{count}</span>
        <span className="text-[12px] text-slate-500">eligible records</span>
        <span className="ml-auto text-[11px] text-slate-400">{excluded} excluded</span>
      </div>
      {preview.length > 0 && (
        <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2.5">
          {preview.map((t) => (
            <li key={t} className="truncate text-[11.5px] text-slate-500">
              · {t}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap gap-2">{actions}</div>
    </div>
  );
}
