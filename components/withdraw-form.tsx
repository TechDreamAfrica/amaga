"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, ShieldQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { createWithdrawalRequest } from "@/lib/data-store";

const SCOPES = [
  { value: "all", label: "Withdraw the contribution completely" },
  { value: "training_only", label: "Remove AI training permission only" },
  { value: "display_only", label: "Remove public display permission only" },
  { value: "commercial_only", label: "Remove commercial use permission only" },
] as const;

export function WithdrawForm() {
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [scope, setScope] = useState<string>("all");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!reference.trim() || reference.trim().length < 4) {
      setError("Please enter the submission reference from your confirmation (for example GCA-XXXXX).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Please enter the email address you used when you submitted.");
      return;
    }
    setSubmitting(true);
    try {
      const { request_id } = await createWithdrawalRequest({
        reference: reference.trim().toUpperCase(),
        email: email.trim().toLowerCase(),
        reason: reason.trim(),
        scope: scope as "all" | "training_only" | "display_only" | "commercial_only",
      });
      setRequestId(request_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not record your request. Please email us instead.");
    } finally {
      setSubmitting(false);
    }
  };

  if (requestId) {
    return (
      <div role="status" className="rounded-xl border border-slate-200 bg-white p-6">
        <CheckCircle2 className="h-8 w-8 text-ghana-green" aria-hidden />
        <h2 className="mt-3 text-lg font-semibold text-navy">Withdrawal request received.</h2>
        <p className="mt-2 text-[13.5px] leading-6 text-slate-600">
          Your request reference is <strong className="font-mono text-navy">{requestId}</strong>. We
          will verify it against your submission and respond to {email} within 5 working days.
        </p>
        <div className="mt-4 rounded-lg bg-cream p-4 text-[12px] leading-6 text-slate-600">
          <p className="font-semibold text-navy">What happens next</p>
          <ul className="mt-1.5 space-y-1">
            <li>· We confirm the request came from the original contributor or an authorised party.</li>
            <li>· Within 30 days we stop the affected use and remove the work from future datasets and exports.</li>
            <li>· We confirm in writing what has changed, and what cannot be undone.</li>
          </ul>
        </div>
        <Button variant="outline" className="mt-4" onClick={() => setRequestId(null)}>
          Send another request
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-cream">
          <ShieldQuestion className="h-4 w-4 text-navy" aria-hidden />
        </span>
        <div>
          <h2 className="text-[15px] font-semibold text-navy">Request a withdrawal or change</h2>
          <p className="mt-1 text-[12px] leading-5 text-slate-500">
            You do not need to give a reason. We will never ask you to justify withdrawing your own
            work.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Submission reference" htmlFor="withdraw-reference" required hint="Found on your confirmation screen or acknowledgement email.">
          <Input
            id="withdraw-reference"
            placeholder="GCA-XXXXX"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            autoComplete="off"
          />
        </Field>
        <Field label="Email used when submitting" htmlFor="withdraw-email" required>
          <Input
            id="withdraw-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="What would you like to withdraw?" htmlFor="withdraw-scope" className="sm:col-span-2">
          <Select id="withdraw-scope" value={scope} onChange={(e) => setScope(e.target.value)}>
            {SCOPES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Anything we should know?" htmlFor="withdraw-reason" optional className="sm:col-span-2">
          <Textarea
            id="withdraw-reason"
            rows={3}
            placeholder="Optional. For example: the work was published elsewhere and I need to remove it from the dataset."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-xs font-medium text-ghana-red">
          {error}
        </p>
      )}

      <Button type="submit" className="mt-4" disabled={submitting}>
        {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Send withdrawal request
      </Button>
      <p className="mt-3 text-[11px] leading-5 text-slate-500">
        We verify every request against the original submission record to protect contributors from
        unauthorised removal attempts.
      </p>
    </form>
  );
}
