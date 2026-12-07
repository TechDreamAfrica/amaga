"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  Download,
  FileText,
  Flag,
  Info,
  Landmark,
  Loader2,
  Mail,
  ShieldCheck,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { THIRD_PARTY_OPTIONS, COMMUNITY_AUTH_OPTIONS, type SubmissionStatus } from "@/lib/constants";
import {
  addReview,
  getPrivateFileUrl,
  recordReviewerAction,
  updateSubmissionStatus,
  withdrawSubmission,
} from "@/lib/data-store";
import type { ReviewRecord, Submission } from "@/lib/types";
import { cn, formatBytes, formatDateTime } from "@/lib/utils";

type ReviewDraft = {
  rights: ReviewRecord["rights_review"];
  quality: ReviewRecord["quality_review"];
  cultural: ReviewRecord["cultural_review"];
  notes: string;
};

const DEFAULT_DRAFT: ReviewDraft = {
  rights: "pending",
  quality: "pending",
  cultural: "pending",
  notes: "",
};

export function ReviewDrawer({
  submission,
  onClose,
  onChanged,
}: {
  submission: Submission | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [draft, setDraft] = useState<ReviewDraft>(DEFAULT_DRAFT);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showFullText, setShowFullText] = useState(false);

  useEffect(() => {
    setDraft(DEFAULT_DRAFT);
    setNotice(null);
    setError(null);
    setShowFullText(false);
  }, [submission?.submission_id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!submission) return null;
  const s = submission;
  const p = s.permissions;

  const risks: string[] = [];
  if (!p.ownership_declaration) risks.push("Ownership declaration not confirmed.");
  if (p.third_party_rights_status !== "original")
    risks.push("Rights involve third parties, communities or licences.");
  if (p.community_authorization_status === "pending" || p.community_authorization_status === "unavailable")
    risks.push("Community authorisation not yet confirmed.");
  if (p.permission_opt_out) risks.push("Contributor granted no permissions.");
  if (!p.consent_timestamp) risks.push("No consent timestamp recorded.");

  const run = async (
    id: string,
    status: SubmissionStatus,
    action: string,
    flags?: Partial<Submission["flags"]>,
  ) => {
    setBusy(id);
    setError(null);
    setNotice(null);
    try {
      if (action === "status") {
        await updateSubmissionStatus(s.submission_id, status, flags);
      } else {
        await addReview(s.submission_id, {
          reviewer_id: "reviewer",
          review_status: status,
          rights_review: draft.rights,
          quality_review: draft.quality,
          cultural_review: draft.cultural,
          review_notes: draft.notes,
        });
      }
      await recordReviewerAction(s.submission_id, action);
      setNotice(`Submission updated to “${status}”.`);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update this submission.");
    } finally {
      setBusy(null);
    }
  };

  const openFile = async (path: string | undefined, name: string) => {
    if (!path) return;
    setError(null);
    const url = await getPrivateFileUrl(path);
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      setError(`“${name}” is stored privately and requires an authenticated reviewer session to open.`);
    }
  };

  const thirdPartyLabel =
    THIRD_PARTY_OPTIONS.find((o) => o.value === p.third_party_rights_status)?.label ??
    "Not provided";
  const communityLabel =
    COMMUNITY_AUTH_OPTIONS.find((o) => o.value === p.community_authorization_status)?.label ??
    "Not provided";

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-labelledby="review-title">
      <button
        type="button"
        aria-label="Close review panel"
        onClick={onClose}
        className="hidden flex-1 bg-navy/40 sm:block"
      />
      <div className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <p className="font-mono text-[10.5px] uppercase tracking-wider text-slate-400">
              {s.reference}
            </p>
            <h2 id="review-title" className="mt-1 truncate text-[17px] font-semibold text-navy">
              {s.title}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={s.submission_status} />
              <span className="text-[11px] text-slate-500">{s.content_type}</span>
              <span className="text-[11px] text-slate-400">· {s.language}</span>
              <span className="text-[11px] text-slate-400">· {formatDateTime(s.submitted_at)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-navy"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {risks.length > 0 && (
            <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-3.5">
              <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
                Rights checks before approval
              </p>
              <ul className="mt-1.5 space-y-1">
                {risks.map((r) => (
                  <li key={r} className="text-[11.5px] leading-5 text-amber-900/80">
                    · {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Section title="Contributor">
            <dl className="grid gap-3 sm:grid-cols-2">
              <Detail label="Full name" value={s.contributor.full_name} />
              <Detail label="Email">
                <a href={`mailto:${s.contributor.email}`} className="text-navy underline decoration-gold decoration-2 underline-offset-2">
                  {s.contributor.email}
                </a>
              </Detail>
              <Detail label="Phone" value={s.contributor.phone || "Not provided"} />
              <Detail label="Country / region" value={[s.contributor.country, s.contributor.region].filter(Boolean).join(" · ") || "—"} />
              <Detail label="Creative role" value={s.contributor.creative_role} />
              <Detail label="Contributor ID" value={s.contributor.contributor_id} mono />
            </dl>
          </Section>

          <Section title="Work information">
            <dl className="grid gap-3 sm:grid-cols-2">
              <Detail label="Type" value={s.content_type} />
              <Detail label="Language" value={s.language} />
              <Detail label="Genre" value={s.genre} />
              <Detail label="Region / community" value={s.region_context || "—"} />
            </dl>
            <div className="mt-3">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                Description
              </p>
              <p className="mt-1 text-[12.5px] leading-6 text-slate-600">{s.description}</p>
            </div>
          </Section>

          <Section title="Content">
            {s.text_content ? (
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                    Pasted text · {s.text_content.length.toLocaleString()} characters
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowFullText((v) => !v)}
                    className="text-[11px] font-medium text-navy underline decoration-gold decoration-2 underline-offset-2"
                  >
                    {showFullText ? "Collapse" : "Expand"}
                  </button>
                </div>
                <pre
                  className={cn(
                    "mt-1.5 whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-cream p-3 font-sans text-[12px] leading-6 text-slate-700",
                    !showFullText && "max-h-40 overflow-hidden",
                  )}
                >
                  {s.text_content}
                </pre>
              </div>
            ) : (
              <p className="text-[12px] text-slate-500">No pasted text — content supplied as files.</p>
            )}

            {s.uploaded_files.length > 0 && (
              <ul className="mt-3 space-y-2">
                {s.uploaded_files.map((f) => (
                  <li
                    key={f.path ?? f.name}
                    className="flex items-center gap-3 rounded-lg border border-slate-200 p-2.5"
                  >
                    <span className="grid h-8 w-8 place-items-center rounded bg-cream">
                      <FileText className="h-4 w-4 text-navy" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-medium text-navy">{f.name}</p>
                      <p className="text-[10.5px] text-slate-400">
                        {formatBytes(f.size)} · {f.type || "unknown type"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void openFile(f.path, f.name)}
                      className="inline-flex h-7 items-center gap-1 rounded border border-slate-200 px-2 text-[10.5px] font-medium text-navy hover:border-navy"
                    >
                      <Download className="h-3 w-3" aria-hidden />
                      Open
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Permissions granted">
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                ["AI model training", p.ai_training_permission],
                ["Research and evaluation", p.research_permission],
                ["Public display with attribution", p.public_display_permission],
                ["Creative demonstrations", p.demonstration_permission],
                ["Commercial AI training and use", p.commercial_use_permission],
              ].map(([label, granted]) => (
                <div
                  key={String(label)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[11.5px]",
                    granted ? "border-ghana-green/30 bg-ghana-green/5 text-navy" : "border-slate-200 text-slate-400",
                  )}
                >
                  {granted ? (
                    <Check className="h-3.5 w-3.5 text-ghana-green" strokeWidth={3} aria-hidden />
                  ) : (
                    <X className="h-3.5 w-3.5" aria-hidden />
                  )}
                  {label}
                </div>
              ))}
            </div>

            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <Detail label="Ownership declaration">
                {p.ownership_declaration ? "Confirmed" : "Not confirmed"}
              </Detail>
              <Detail label="Third-party rights status" value={thirdPartyLabel} />
              <Detail label="Community authorisation" value={communityLabel} />
              <Detail label="Agreement version" value={p.agreement_version} mono />
              <Detail label="Consent timestamp" value={formatDateTime(p.consent_timestamp ?? undefined)} />
              <Detail label="Consent evidence">
                <span className="break-all font-mono text-[10.5px] text-slate-500">
                  {p.consent_evidence ? "Recorded (hash + version)" : "Missing"}
                </span>
              </Detail>
            </dl>

            {p.third_party_details && (
              <div className="mt-3 rounded-lg bg-cream p-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                  Contributor notes on rights
                </p>
                <p className="mt-1 text-[11.5px] leading-5 text-slate-600">{p.third_party_details}</p>
              </div>
            )}
          </Section>

          <Section title="Review record">
            <div className="grid gap-3 sm:grid-cols-3">
              <LabelledSelect
                label="Rights review"
                value={draft.rights}
                onChange={(v) => setDraft((d) => ({ ...d, rights: v as ReviewDraft["rights"] }))}
                options={[
                  ["pending", "Pending"],
                  ["clear", "Clear"],
                  ["flagged", "Flagged"],
                  ["failed", "Failed"],
                ]}
              />
              <LabelledSelect
                label="Quality review"
                value={draft.quality}
                onChange={(v) => setDraft((d) => ({ ...d, quality: v as ReviewDraft["quality"] }))}
                options={[
                  ["pending", "Pending"],
                  ["accepted", "Accepted"],
                  ["needs_work", "Needs work"],
                  ["declined", "Declined"],
                ]}
              />
              <LabelledSelect
                label="Cultural review"
                value={draft.cultural}
                onChange={(v) => setDraft((d) => ({ ...d, cultural: v as ReviewDraft["cultural"] }))}
                options={[
                  ["pending", "Pending"],
                  ["clear", "Clear"],
                  ["flagged", "Flagged"],
                  ["needs_community_input", "Needs community input"],
                ]}
              />
            </div>
            <div className="mt-3">
              <label htmlFor="review-notes" className="label">
                Reviewer notes
              </label>
              <Textarea
                id="review-notes"
                rows={3}
                placeholder="Record what you verified, what you requested, and why the decision was made."
                value={draft.notes}
                onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
              />
              <p className="hint">
                Notes are stored with your reviewer ID and timestamp. They are never shown publicly.
              </p>
            </div>

            {s.reviews.length > 0 && (
              <ul className="mt-4 space-y-2">
                {s.reviews.map((r) => (
                  <li key={r.review_id} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={r.review_status} />
                      <span className="text-[10.5px] text-slate-400">
                        {r.reviewer_id} · {formatDateTime(r.reviewed_at)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11.5px] leading-5 text-slate-600">{r.review_notes}</p>
                    <p className="mt-1 text-[10.5px] text-slate-400">
                      Rights: {r.rights_review} · Quality: {r.quality_review} · Cultural: {r.cultural_review}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>

        {/* Footer actions */}
        <div className="border-t border-slate-200 bg-white px-5 py-4">
          {notice && (
            <p className="mb-2 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-ghana-green">
              <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
              {notice}
            </p>
          )}
          {error && (
            <p role="alert" className="mb-2 text-[11.5px] font-medium text-ghana-red">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="success"
              disabled={busy !== null}
              onClick={() => void run("approve", "Approved", "approve")}
            >
              {busy === "approve" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={busy !== null}
              onClick={() => void run("info", "Requires Additional Information", "request-info", { information_requested: true })}
            >
              {busy === "info" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
              Request information
            </Button>
            <Button
              size="sm"
              variant="danger"
              disabled={busy !== null}
              onClick={() => void run("reject", "Rejected", "reject")}
            >
              {busy === "reject" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
              Reject
            </Button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
            <SmallAction
              icon={<Flag className="h-3 w-3" />}
              label="Mark for legal review"
              active={s.flags.legal_review}
              onClick={() => void run("legal", "Rights Verification", "flag-legal", { legal_review: true })}
            />
            <SmallAction
              icon={<Landmark className="h-3 w-3" />}
              label="Mark for cultural review"
              active={s.flags.cultural_review}
              onClick={() => void run("cultural", "Rights Verification", "flag-cultural", { cultural_review: true })}
            />
            <SmallAction
              icon={<ShieldCheck className="h-3 w-3" />}
              label="Set to awaiting review"
              onClick={() => void run("awaiting", "Awaiting Review", "status")}
            />
            <SmallAction
              icon={<Info className="h-3 w-3" />}
              label="Withdraw on contributor request"
              onClick={() => {
                if (window.confirm("Mark this submission as withdrawn? It will be excluded from all future exports.")) {
                  setBusy("withdraw");
                  void withdrawSubmission(s.submission_id)
                    .then(() => {
                      setNotice("Submission marked as withdrawn.");
                      onChanged();
                    })
                    .catch((err: unknown) =>
                      setError(err instanceof Error ? err.message : "Could not withdraw submission."),
                    )
                    .finally(() => setBusy(null));
                }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6 border-b border-slate-100 pb-5 last:border-0 last:pb-0">
      <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Detail({
  label,
  value,
  children,
  mono,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-slate-400">{label}</dt>
      <dd className={cn("mt-0.5 break-words text-[12px] text-slate-700", mono && "font-mono text-[11px]")}>
        {children ?? value ?? "—"}
      </dd>
    </div>
  );
}

function LabelledSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <div>
      <label className="label text-[11.5px]">{label}</label>
      <Select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="py-2 text-[12px]"
        aria-label={label}
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </Select>
    </div>
  );
}

function SmallAction({
  icon,
  label,
  onClick,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-[10.5px] font-medium transition-colors",
        active
          ? "border-ghana-red/40 bg-red-50 text-ghana-red"
          : "border-slate-200 text-slate-500 hover:border-navy hover:text-navy",
      )}
    >
      {icon}
      {label}
      {active && <span className="ml-0.5 rounded bg-white px-1 text-[9px] uppercase">flagged</span>}
    </button>
  );
}
