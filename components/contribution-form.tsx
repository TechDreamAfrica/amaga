"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  FileAudio,
  FileText,
  FileVideo,
  Info,
  Loader2,
  Lock,
  Paperclip,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  ACCEPTED_EXTENSIONS,
  ACCEPTED_TYPES_LABEL,
  COMMUNITY_AUTH_OPTIONS,
  CONTENT_TYPES,
  COUNTRIES,
  CREATIVE_ROLES,
  GENRES,
  GHANAIAN_LANGUAGES,
  MAX_FILES,
  MAX_FILE_BYTES,
  MAX_TEXT_CHARS,
  REGIONS,
  THIRD_PARTY_OPTIONS,
} from "@/lib/constants";
import {
  createSubmission,
  storeMode,
  type UploadProgress,
} from "@/lib/data-store";
import type { Submission, SubmissionDraftInput } from "@/lib/types";
import { isCommunitySensitive, validateFile, validateSubmission, type FieldErrors } from "@/lib/validation";
import { cn, formatBytes } from "@/lib/utils";

const DRAFT_KEY = "gcai.draft.v1";

type FormState = {
  full_name: string;
  email: string;
  phone: string;
  country: string;
  region: string;
  creative_role: string;
  content_type: string;
  title: string;
  description: string;
  language: string;
  genre: string;
  region_context: string;
  text_content: string;
  ownership_declaration: boolean;
  consent: boolean;
  ai_training_permission: boolean;
  research_permission: boolean;
  public_display_permission: boolean;
  demonstration_permission: boolean;
  commercial_use_permission: boolean;
  permission_opt_out: boolean;
  third_party_rights_status: string;
  third_party_details: string;
  community_authorization_status: string;
  agreement_accepted: boolean;
};

const EMPTY: FormState = {
  full_name: "",
  email: "",
  phone: "",
  country: "Ghana",
  region: "",
  creative_role: "",
  content_type: "",
  title: "",
  description: "",
  language: "",
  genre: "",
  region_context: "",
  text_content: "",
  ownership_declaration: false,
  consent: false,
  ai_training_permission: false,
  research_permission: false,
  public_display_permission: false,
  demonstration_permission: false,
  commercial_use_permission: false,
  permission_opt_out: false,
  third_party_rights_status: "",
  third_party_details: "",
  community_authorization_status: "",
  agreement_accepted: false,
};

const PERMISSION_FIELDS = [
  {
    key: "ai_training_permission",
    label: "Allow use for AI model training.",
    description:
      "Your work may be included in datasets used to train the Ghana Creative AI model, subject to review and approval.",
  },
  {
    key: "research_permission",
    label: "Allow use for AI research and evaluation.",
    description:
      "Researchers may use the work to evaluate and improve language technology for Ghanaian languages.",
  },
  {
    key: "public_display_permission",
    label: "Allow use for public display with attribution.",
    description:
      "The work may be shown publicly, for example in a showcase or dataset card, credited to you.",
  },
  {
    key: "demonstration_permission",
    label: "Allow use for creative demonstrations.",
    description:
      "The work may be used in demos and prototypes that show what the model can do.",
  },
] as const;

const sectionTitle = "text-[15px] font-semibold text-navy";

export function ContributionForm() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<Submission | null>(null);
  const [dragging, setDragging] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const startedAt = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);

  /* ---------------- draft persistence (text only) ---------------- */
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as Partial<FormState>;
      setForm((f) => ({ ...f, ...parsed, consent: false, ownership_declaration: false, agreement_accepted: false }));
    } catch {
      /* ignore malformed drafts */
    }
  }, []);

  useEffect(() => {
    if (result) return;
    const t = setTimeout(() => {
      try {
        const { consent, ownership_declaration, agreement_accepted, ...rest } = form;
        void consent;
        void ownership_declaration;
        void agreement_accepted;
        window.localStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
        setDraftSaved(true);
        setTimeout(() => setDraftSaved(false), 1600);
      } catch {
        /* storage may be unavailable */
      }
    }, 900);
    return () => clearTimeout(t);
  }, [form, result]);

  const set = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key as string]) return e;
      const next = { ...e };
      delete next[key as string];
      return next;
    });
  }, []);

  const communityRelevant = useMemo(
    () => isCommunitySensitive(form.content_type),
    [form.content_type],
  );

  const totalSize = useMemo(() => files.reduce((s, f) => s + f.size, 0), [files]);

  /* ---------------- files ---------------- */
  const addFiles = (incoming: FileList | File[]) => {
    setFileError(null);
    const list = Array.from(incoming);
    const next: File[] = [...files];
    for (const file of list) {
      if (next.length >= MAX_FILES) {
        setFileError(`You can attach up to ${MAX_FILES} files.`);
        break;
      }
      const problem = validateFile(file);
      if (problem) {
        setFileError(problem);
        continue;
      }
      if (next.some((f) => f.name === file.name && f.size === file.size)) continue;
      next.push(file);
    }
    setFiles(next);
    setErrors((e) => ({ ...e, content: "" }));
  };

  const removeFile = (index: number) => {
    setFiles((f) => f.filter((_, i) => i !== index));
    setFileError(null);
  };

  /* ---------------- submit ---------------- */
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setShowErrors(true);

    if (honeypotRef.current?.value) {
      // Silently ignore bot submissions.
      setResult({
        ...({} as Submission),
        reference: "GCA-RECEIVED",
        submission_status: "Received",
        permissions: {} as Submission["permissions"],
      });
      return;
    }

    const payload: SubmissionDraftInput = {
      ...form,
      files,
    };

    const validationErrors = validateSubmission(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${firstKey}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus?.();
      return;
    }

    setErrors({});
    setSubmitting(true);
    setProgress(null);

    try {
      const submission = await createSubmission(payload, (p) => setProgress(p));
      setResult(submission);
      window.localStorage.removeItem(DRAFT_KEY);
      setForm(EMPTY);
      setFiles([]);
      setProgress(null);
      // Move focus to the confirmation for screen readers.
      requestAnimationFrame(() => {
        document.getElementById("submission-confirmation")?.focus();
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Something went wrong while submitting. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return <SuccessPanel submission={result} onReset={() => setResult(null)} />;
  }

  const errorCount = Object.keys(errors).length;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
      <div className="space-y-8">
        {/* Error summary */}
        {showErrors && errorCount > 0 && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-ghana-red/30 bg-red-50 p-4"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-ghana-red" aria-hidden />
            <div>
              <p className="text-[13.5px] font-semibold text-red-800">
                {errorCount === 1
                  ? "One field needs your attention"
                  : `${errorCount} fields need your attention`}
              </p>
              <ul className="mt-1.5 space-y-1">
                {Object.entries(errors).map(([key, message]) => (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => {
                        const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${key}"]`);
                        el?.scrollIntoView({ behavior: "smooth", block: "center" });
                        el?.querySelector<HTMLElement>("input, select, textarea, button")?.focus();
                      }}
                      className="text-left text-[12.5px] text-red-700 underline decoration-red-300 underline-offset-2 hover:text-red-900"
                    >
                      {message}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* 1. Details */}
        <section aria-labelledby="step-details" className="card p-5 sm:p-6">
          <SectionHeading number="1" title="Your details" id="step-details" subtitle="So we can reach you about your contribution and record who submitted it." />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="full_name" required error={errors.full_name}>
              <Input
                id="full_name"
                data-field="full_name"
                autoComplete="name"
                placeholder="e.g. Ama Serwaa Mensah"
                value={form.full_name}
                onChange={(e) => set("full_name", e.target.value)}
                aria-invalid={Boolean(errors.full_name)}
              />
            </Field>

            <Field label="Email address" htmlFor="email" required error={errors.email} hint="We use this to acknowledge your submission.">
              <Input
                id="email"
                data-field="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                aria-invalid={Boolean(errors.email)}
              />
            </Field>

            <Field label="Phone number" htmlFor="phone" optional error={errors.phone} hint="Include your country code if outside Ghana.">
              <Input
                id="phone"
                data-field="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+233 20 000 0000"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                aria-invalid={Boolean(errors.phone)}
              />
            </Field>

            <Field label="Country" htmlFor="country" required error={errors.country}>
              <Select
                id="country"
                data-field="country"
                value={form.country}
                onChange={(e) => set("country", e.target.value)}
              >
                <option value="">Select country</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Region in Ghana" htmlFor="region" optional>
              <Select
                id="region"
                data-field="region"
                value={form.region}
                onChange={(e) => set("region", e.target.value)}
              >
                <option value="">Select region</option>
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Profession or creative role" htmlFor="creative_role" required error={errors.creative_role}>
              <Select
                id="creative_role"
                data-field="creative_role"
                value={form.creative_role}
                onChange={(e) => set("creative_role", e.target.value)}
              >
                <option value="">Select your role</option>
                {CREATIVE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <p className="mt-4 inline-flex items-start gap-2 rounded-lg bg-cream px-3 py-2 text-[11.5px] leading-5 text-slate-600">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy" aria-hidden />
            Your contact details are never published. They are stored privately and used only for
            submission correspondence and rights administration.
          </p>
        </section>

        {/* 2. Contribution type */}
        <section aria-labelledby="step-type" className="card p-5 sm:p-6">
          <SectionHeading number="2" title="Type of contribution" id="step-type" subtitle="Choose the category that best describes your work. You can submit more than one piece separately." />
          <div className="mt-5">
            <Field label="What are you contributing?" htmlFor="content_type" required error={errors.content_type}>
              <Select
                id="content_type"
                data-field="content_type"
                value={form.content_type}
                onChange={(e) => set("content_type", e.target.value)}
              >
                <option value="">Select a contribution type</option>
                {CONTENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </section>

        {/* 3. Content information */}
        <section aria-labelledby="step-content-info" className="card p-5 sm:p-6">
          <SectionHeading number="3" title="Content information" id="step-content-info" subtitle="This helps reviewers understand and catalogue your work correctly." />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Title of the work" htmlFor="title" required error={errors.title} className="sm:col-span-2">
              <Input
                id="title"
                data-field="title"
                placeholder="e.g. The Rainmaker's Granddaughter"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                maxLength={160}
                aria-invalid={Boolean(errors.title)}
              />
            </Field>

            <Field
              label="Short description"
              htmlFor="description"
              required
              error={errors.description}
              hint="A few sentences on what the work is about, its form and why you wrote it."
              className="sm:col-span-2"
            >
              <Textarea
                id="description"
                data-field="description"
                rows={3}
                placeholder="Describe your work in a few sentences…"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                aria-invalid={Boolean(errors.description)}
              />
            </Field>

            <Field label="Language of the work" htmlFor="language" required error={errors.language}>
              <Select
                id="language"
                data-field="language"
                value={form.language}
                onChange={(e) => set("language", e.target.value)}
              >
                <option value="">Select language</option>
                {GHANAIAN_LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Genre or creative category" htmlFor="genre" required error={errors.genre}>
              <Select
                id="genre"
                data-field="genre"
                value={form.genre}
                onChange={(e) => set("genre", e.target.value)}
              >
                <option value="">Select genre</option>
                {GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label="Region or community associated with the work"
              htmlFor="region_context"
              optional
              hint="For example: Anloga, Volta Region, or Ga Mashie, Accra."
              className="sm:col-span-2"
            >
              <Input
                id="region_context"
                data-field="region_context"
                placeholder="e.g. Cape Coast, Central Region"
                value={form.region_context}
                onChange={(e) => set("region_context", e.target.value)}
              />
            </Field>
          </div>
        </section>

        {/* 4. Content */}
        <section aria-labelledby="step-submit-content" className="card p-5 sm:p-6">
          <SectionHeading
            number="4"
            title="Submit your content"
            id="step-submit-content"
            subtitle="Paste your text, attach files, or do both. Files are uploaded directly to encrypted cloud storage."
          />

          <div className="mt-5" data-field="content">
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor="text_content" className="label">
                Paste your text
              </label>
              <span
                className={cn(
                  "text-[11px] tabular-nums",
                  form.text_content.length > MAX_TEXT_CHARS ? "font-semibold text-ghana-red" : "text-slate-400",
                )}
              >
                {form.text_content.length.toLocaleString()} / {MAX_TEXT_CHARS.toLocaleString()}
              </span>
            </div>
            <Textarea
              id="text_content"
              rows={9}
              placeholder={"Paste your story, poem, lyrics, script or transcript here…\n\nFormatting is preserved as plain text."}
              value={form.text_content}
              onChange={(e) => {
                set("text_content", e.target.value);
                if (errors.content === "Please paste your content or attach at least one file.") {
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.content;
                    return next;
                  });
                }
              }}
              className="min-h-[200px] leading-7"
              aria-invalid={Boolean(errors.content)}
            />
            <p className="hint">
              Prefer plain text. For long screenplays or documents, upload a file instead.
            </p>

            {/* Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
              }}
              className={cn(
                "mt-4 rounded-xl border-2 border-dashed p-5 text-center transition-colors",
                dragging ? "border-navy bg-cream" : "border-slate-300 bg-white",
              )}
            >
              <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-gold-pale">
                <Upload className="h-5 w-5 text-navy" aria-hidden />
              </div>
              <p className="mt-3 text-[13.5px] font-medium text-navy">
                Drag files here, or{" "}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="font-semibold underline decoration-gold decoration-2 underline-offset-2 hover:text-navy-light"
                >
                  browse your device
                </button>
              </p>
              <p className="mt-1 text-[11.5px] leading-5 text-slate-500">
                {ACCEPTED_TYPES_LABEL}
                <br />
                Up to {MAX_FILES} files · maximum {formatBytes(MAX_FILE_BYTES)} per file
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={ACCEPTED_EXTENSIONS.join(",")}
                onChange={(e) => {
                  if (e.target.files) addFiles(e.target.files);
                  e.target.value = "";
                }}
                className="sr-only"
                aria-label="Attach files"
              />
            </div>

            {(fileError || errors.content) && (
              <p role="alert" className="mt-2 text-xs font-medium text-ghana-red">
                {fileError || errors.content}
              </p>
            )}

            {/* File list */}
            {files.length > 0 && (
              <ul className="mt-4 space-y-2">
                {files.map((file, i) => {
                  const done = progress ? progress.index > i || progress.overall >= 100 : false;
                  const active = progress?.index === i && progress.state === "uploading";
                  return (
                    <li key={`${file.name}-${file.size}`} className="rounded-lg border border-slate-200 bg-white p-3">
                      <div className="flex items-center gap-3">
                        <FileIcon type={file.type} name={file.name} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-medium text-navy">{file.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {formatBytes(file.size)}
                            {active ? " · uploading…" : done ? " · uploaded" : ""}
                          </p>
                        </div>
                        {!submitting && (
                          <button
                            type="button"
                            onClick={() => removeFile(i)}
                            className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-navy"
                            aria-label={`Remove ${file.name}`}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      {(active || done) && (
                        <Progress
                          value={active ? progress?.percent ?? 0 : 100}
                          className="mt-2.5"
                          label={`Upload progress for ${file.name}`}
                        />
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            {files.length > 0 && (
              <p className="mt-2 text-[11px] text-slate-500">
                {files.length} of {MAX_FILES} files · {formatBytes(totalSize)} total
              </p>
            )}

            {progress && (
              <div className="mt-3 rounded-lg border border-slate-200 bg-cream p-3" aria-live="polite">
                <div className="flex items-center justify-between text-[11.5px] font-medium text-navy">
                  <span className="inline-flex items-center gap-1.5">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                    Uploading {progress.file}
                  </span>
                  <span className="tabular-nums">{progress.overall}%</span>
                </div>
                <Progress value={progress.overall} className="mt-2" tone="gold" />
              </div>
            )}
          </div>
        </section>

        {/* 5. Ownership and permissions */}
        <section aria-labelledby="step-rights" className="card p-5 sm:p-6">
          <SectionHeading
            number="5"
            title="Content ownership and permissions"
            id="step-rights"
            subtitle="You keep ownership of your work. Nothing here transfers your copyright."
          />

          <div className="mt-5 space-y-3">
            <div data-field="ownership">
              <Checkbox
                id="ownership_declaration"
                checked={form.ownership_declaration}
                onChange={(v) => set("ownership_declaration", v)}
                error={errors.ownership}
                label={
                  <>
                    I confirm that I own this work or have the authority to submit it.
                    <span className="ml-1 text-ghana-red">*</span>
                  </>
                }
              />
            </div>

            <div data-field="third_party">
              <fieldset>
                <legend className="label">
                  Who owns or contributed to this material? <span className="text-ghana-red">*</span>
                </legend>
                <div className="space-y-2">
                  {THIRD_PARTY_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors",
                        form.third_party_rights_status === opt.value
                          ? "border-navy bg-cream"
                          : "border-slate-200 hover:border-slate-300",
                      )}
                    >
                      <input
                        type="radio"
                        name="third_party_rights_status"
                        value={opt.value}
                        checked={form.third_party_rights_status === opt.value}
                        onChange={() => set("third_party_rights_status", opt.value)}
                        className="mt-1 h-4 w-4 accent-navy"
                      />
                      <span className="text-[13px] leading-5 text-navy">
                        <span className="font-medium">{opt.label}</span>
                        <span className="mt-0.5 block text-[11.5px] text-slate-500">{opt.description}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {errors.third_party && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-ghana-red">
                    {errors.third_party}
                  </p>
                )}
              </fieldset>

              {form.third_party_rights_status && form.third_party_rights_status !== "original" && (
                <div
                  className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-4"
                  data-field="third_party_details"
                >
                  <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-amber-900">
                    <Info className="h-3.5 w-3.5" aria-hidden />
                    Additional rights information required
                  </p>
                  <p className="mt-1 text-[11.5px] leading-5 text-amber-900/80">
                    Your submission will be flagged for rights verification. Please describe who else
                    is involved, or who must authorise use.
                  </p>
                  <Textarea
                    rows={3}
                    className="mt-2.5"
                    placeholder="e.g. Co-written with Kofi Mensah, who will provide written consent. A recording is licensed from XYZ Records until 2027."
                    value={form.third_party_details}
                    onChange={(e) => set("third_party_details", e.target.value)}
                  />
                  {errors.third_party_details && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-ghana-red">
                      {errors.third_party_details}
                    </p>
                  )}
                </div>
              )}
            </div>

            {communityRelevant && (
              <div className="rounded-lg border border-slate-200 bg-cream p-4" data-field="community">
                <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-navy">
                  <ShieldCheck className="h-3.5 w-3.5 text-ghana-green" aria-hidden />
                  Community and cultural authorisation
                </p>
                <p className="mt-1 text-[11.5px] leading-5 text-slate-600">
                  Traditional and community-held knowledge is not automatically owned by an
                  individual uploader. Please tell us where you stand with the community involved.
                </p>
                <div className="mt-2.5 space-y-2">
                  {COMMUNITY_AUTH_OPTIONS.map((opt) => (
                    <label key={opt.value} className="flex items-start gap-2.5 text-[12.5px] text-navy">
                      <input
                        type="radio"
                        name="community_authorization_status"
                        value={opt.value}
                        checked={form.community_authorization_status === opt.value}
                        onChange={() => set("community_authorization_status", opt.value)}
                        className="mt-1 h-4 w-4 accent-navy"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
                {errors.community && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-ghana-red">
                    {errors.community}
                  </p>
                )}
              </div>
            )}

            <div data-field="consent" className="pt-2">
              <Checkbox
                id="consent"
                checked={form.consent}
                onChange={(v) => set("consent", v)}
                error={errors.consent}
                tone="strong"
                label={
                  <>
                    I authorize Ghana Creative AI to use this contribution for the purposes I have
                    selected below.
                    <span className="ml-1 text-ghana-red">*</span>
                  </>
                }
              />
            </div>

            {form.consent && (
              <div className="rounded-lg border border-gold/40 bg-gold-pale p-4">
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-navy">
                  Choose your permissions
                </p>
                <p className="mt-1 text-[11.5px] leading-5 text-slate-600">
                  Each permission is independent and optional. You may select some, all or none. You
                  can change or withdraw them later. No option is preselected.
                </p>
                <div className="mt-3 space-y-2" data-field="permissions">
                  {PERMISSION_FIELDS.map((p) => (
                    <Checkbox
                      key={p.key}
                      id={p.key}
                      checked={form[p.key]}
                      onChange={(v) => set(p.key, v)}
                      disabled={form.permission_opt_out}
                      label={p.label}
                      description={p.description}
                    />
                  ))}
                  <Checkbox
                    id="commercial_use_permission"
                    checked={form.commercial_use_permission}
                    onChange={(v) => set("commercial_use_permission", v)}
                    disabled={form.permission_opt_out}
                    label={
                      <>
                        I explicitly authorize commercial AI training and use of this work.
                        <span className="ml-1 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                          Separate permission
                        </span>
                      </>
                    }
                    description="This allows the work to be used in commercial AI products or services. Leaving it unchecked means commercial use is not permitted."
                  />
                </div>
                <div className="mt-3 border-t border-gold/40 pt-3">
                  <Checkbox
                    id="permission_opt_out"
                    checked={form.permission_opt_out}
                    onChange={(v) => {
                      set("permission_opt_out", v);
                      if (v) {
                        setForm((f) => ({
                          ...f,
                          permission_opt_out: true,
                          ai_training_permission: false,
                          research_permission: false,
                          public_display_permission: false,
                          demonstration_permission: false,
                          commercial_use_permission: false,
                        }));
                      }
                    }}
                    label="I do not grant any permissions at this time."
                    description="Your submission will be stored privately for review and correspondence only, and will not be used for research, display, training or commercial purposes."
                  />
                </div>
                {errors.permissions && (
                  <p role="alert" className="mt-2 text-xs font-medium text-ghana-red">
                    {errors.permissions}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 6. Agreement & submit */}
        <section aria-labelledby="step-submit" className="card p-5 sm:p-6">
          <SectionHeading
            number="6"
            title="Confirm and submit"
            id="step-submit"
            subtitle="Please review the agreement before submitting."
          />
          <div className="mt-5 space-y-3">
            <div data-field="agreement">
              <Checkbox
                id="agreement_accepted"
                checked={form.agreement_accepted}
                onChange={(v) => set("agreement_accepted", v)}
                error={errors.agreement}
                label={
                  <>
                    I have read and agree to the{" "}
                    <Link href="/agreement" className="font-semibold text-navy underline decoration-gold decoration-2 underline-offset-2">
                      Contribution Agreement
                    </Link>{" "}
                    (version 1.0) and the{" "}
                    <Link href="/privacy" className="font-semibold text-navy underline decoration-gold decoration-2 underline-offset-2">
                      Privacy Policy
                    </Link>
                    .
                    <span className="ml-1 text-ghana-red">*</span>
                  </>
                }
              />
            </div>

            {/* Honeypot — hidden from humans and assistive tech */}
            <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
              <label htmlFor="company_website">Leave this field empty</label>
              <input ref={honeypotRef} id="company_website" name="company_website" tabIndex={-1} autoComplete="off" />
            </div>

            {submitError && (
              <div role="alert" className="rounded-lg border border-ghana-red/30 bg-red-50 p-3.5">
                <p className="text-[13px] font-semibold text-red-800">We could not submit your work.</p>
                <p className="mt-1 text-[12px] leading-5 text-red-700">{submitError}</p>
              </div>
            )}

            <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  {progress ? `Uploading ${progress.overall}%` : "Submitting…"}
                </>
              ) : (
                <>
                  Submit My Contribution
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </>
              )}
            </Button>

            <p className="text-[11.5px] leading-5 text-slate-500">
              Submitting does not transfer ownership and does not automatically make your work
              training data. Every contribution is reviewed before any approved use.
            </p>
          </div>
        </section>
      </div>

      {/* Sidebar */}
      <aside className="space-y-4 lg:sticky lg:top-24">
        <div className="card p-5">
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            <ShieldCheck className="h-4 w-4 text-ghana-green" aria-hidden />
            Your rights, in plain words
          </p>
          <ul className="mt-3 space-y-2.5">
            {[
              "You keep ownership of your work.",
              "Permissions are separate and optional.",
              "No preselected consent boxes.",
              "You can withdraw a contribution.",
              "Nothing is published by default.",
            ].map((text) => (
              <li key={text} className="flex items-start gap-2 text-[12.5px] leading-5 text-slate-600">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ghana-green" strokeWidth={3} aria-hidden />
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-slate-200 pt-3">
            <Link href="/agreement" className="text-[11.5px] font-semibold text-navy underline decoration-gold decoration-2 underline-offset-2">
              Contribution agreement
            </Link>
            <Link href="/privacy" className="text-[11.5px] font-semibold text-navy underline decoration-gold decoration-2 underline-offset-2">
              Privacy policy
            </Link>
          </div>
        </div>

        <div className="card p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Before you submit</p>
          <ul className="mt-3 space-y-2 text-[12.5px] leading-5 text-slate-600">
            <li className="flex gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" />
              Have the full text or file ready (up to {formatBytes(MAX_FILE_BYTES)} per file).
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" />
              Know the language and region your work comes from.
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" />
              Be able to confirm you own the work or are authorised to submit it.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-navy p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">What happens next</p>
          <ol className="mt-3 space-y-2.5">
            {[
              "We acknowledge receipt by email.",
              "Reviewers check ownership, permissions, quality and cultural context.",
              "Only approved material with the right permissions enters a dataset.",
            ].map((step, i) => (
              <li key={step} className="flex gap-2.5 text-[12.5px] leading-5 text-white/80">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-white/25 text-[10px] font-semibold text-gold">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        {storeMode === "demo" && (
          <p className="rounded-lg border border-dashed border-slate-300 bg-cream px-3 py-2.5 text-[11px] leading-5 text-slate-500">
            <strong className="font-semibold text-navy">Preview mode.</strong> Firebase is not
            configured, so submissions are stored in this browser only. Add your Firebase keys in
            <code className="mx-1 rounded bg-white px-1 py-0.5 text-[10px]">.env.local</code>
            to store them in Firestore and Cloud Storage.
          </p>
        )}

        {draftSaved && !submitting && (
          <p className="text-center text-[10.5px] text-slate-400" aria-live="polite">
            Draft saved on this device
          </p>
        )}
      </aside>
    </form>
  );
}

function SectionHeading({
  number,
  title,
  subtitle,
  id,
}: {
  number: string;
  title: string;
  subtitle: string;
  id: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy text-[11px] font-semibold text-white">
        {number}
      </span>
      <div>
        <h3 id={id} className={sectionTitle}>
          {title}
        </h3>
        <p className="mt-1 text-[12px] leading-5 text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

function FileIcon({ type, name }: { type: string; name: string }) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (type.startsWith("audio") || ["mp3", "wav", "m4a"].includes(ext))
    return (
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gold-pale">
        <FileAudio className="h-4 w-4 text-navy" aria-hidden />
      </span>
    );
  if (type.startsWith("video") || ["mp4", "mov"].includes(ext))
    return (
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-cream">
        <FileVideo className="h-4 w-4 text-navy" aria-hidden />
      </span>
    );
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-cream">
      <FileText className="h-4 w-4 text-navy" aria-hidden />
    </span>
  );
}

function SuccessPanel({ submission, onReset }: { submission: Submission; onReset: () => void }) {
  const granted = [
    submission.permissions?.ai_training_permission && "AI model training",
    submission.permissions?.research_permission && "Research and evaluation",
    submission.permissions?.public_display_permission && "Public display with attribution",
    submission.permissions?.demonstration_permission && "Creative demonstrations",
    submission.permissions?.commercial_use_permission && "Commercial AI training and use",
  ].filter(Boolean) as string[];

  return (
    <div
      id="submission-confirmation"
      tabIndex={-1}
      role="status"
      className="mx-auto max-w-2xl outline-none"
    >
      <div className="card overflow-hidden">
        <div className="border-b border-slate-200 bg-cream px-6 py-7 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ghana-green/10">
            <CheckCircle2 className="h-8 w-8 text-ghana-green" aria-hidden />
          </span>
          <h3 className="mt-4 text-xl font-semibold text-navy">Thank you for contributing.</h3>
          <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-6 text-slate-600">
            Thank you for contributing to Ghanaian creativity. Your submission has been received and
            will be reviewed before any approved use in our AI development project.
          </p>
        </div>

        <div className="px-6 py-5">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Reference
              </dt>
              <dd className="mt-1 font-mono text-[13px] font-semibold text-navy">
                {submission.reference ?? submission.submission_id}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Status
              </dt>
              <dd className="mt-1 text-[13px] font-semibold text-navy">
                {submission.submission_status}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Permissions you granted
              </dt>
              <dd className="mt-1.5">
                {granted.length ? (
                  <ul className="flex flex-wrap gap-1.5">
                    {granted.map((g) => (
                      <li
                        key={g}
                        className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11.5px] font-medium text-slate-700"
                      >
                        {g}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[12.5px] leading-5 text-slate-600">
                    No permissions granted. Your work is stored privately for review and
                    correspondence only.
                  </p>
                )}
              </dd>
            </div>
          </dl>

          <div className="mt-5 rounded-lg border border-slate-200 bg-cream p-4">
            <p className="text-[12px] font-semibold text-navy">What happens next</p>
            <ul className="mt-2 space-y-1.5 text-[12px] leading-5 text-slate-600">
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" />
                Our team reviews ownership, permissions, quality and cultural considerations.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" />
                We may contact you for clarification or additional authorisation.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" />
                Only material with verified rights enters a research or training dataset.
              </li>
            </ul>
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Button type="button" variant="outline" onClick={onReset} className="sm:flex-1">
              <Paperclip className="h-4 w-4" aria-hidden />
              Submit another contribution
            </Button>
            <Link
              href="/withdraw"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 px-5 text-sm font-semibold text-slate-600 hover:border-navy hover:text-navy sm:flex-1"
            >
              Withdraw or update permissions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
