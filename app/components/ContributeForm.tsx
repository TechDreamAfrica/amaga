"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, ShieldCheck, X } from "lucide-react";
import { CONTENT_TYPES, LANGUAGES, GHANA_REGIONS, MAX_FILE_SIZE_MB, AGREEMENT_VERSION } from "../lib/types";
import { validateFile, isSensitiveContentType } from "../lib/validation";
import { formatBytes, uid } from "../lib/utils";
import { db, storage, isFirebaseConfigured } from "../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";

type FileState = { id: string; file: File; progress: number; status: "queued" | "uploading" | "done" | "error"; url?: string; error?: string };

const initial = {
  full_name: "", email: "", phone: "", country: "Ghana", region: "", creative_role: "",
  content_type: "Short story", title: "", description: "", language: "English", region_context: "", genre: "",
  text_content: "",
  ownership: false, authorize_use: false,
  ai_training: false, research: false, public_display: false, creative_demo: false, commercial: false,
  includes_third_party: false, includes_coauthors: false, is_community: false,
  third_party_status: "", community_status: "",
};

export default function ContributeForm() {
  const [form, setForm] = useState(initial);
  const [files, setFiles] = useState<FileState[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sensitive = isSensitiveContentType(form.content_type);
  const needsExtraRights = sensitive || form.includes_third_party || form.includes_coauthors || form.is_community;
  const wordCount = useMemo(() => (form.text_content.trim() ? form.text_content.trim().split(/\s+/).length : 0), [form.text_content]);

  function set<K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  function addFiles(list: FileList | File[]) {
    const next: FileState[] = [];
    for (const file of Array.from(list)) {
      const err = validateFile(file);
      next.push({ id: uid("file"), file, progress: 0, status: err ? "error" : "queued", error: err || undefined });
    }
    setFiles((f) => [...f, ...next]);
  }

  function removeFile(id: string) { setFiles((f) => f.filter((x) => x.id !== id)); }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.full_name.trim()) e.full_name = "Full name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "A valid email address is required.";
    if (!form.country.trim()) e.country = "Country is required.";
    if (!form.creative_role.trim()) e.creative_role = "Profession or creative role is required.";
    if (!form.title.trim()) e.title = "Title of the work is required.";
    if (!form.description.trim()) e.description = "A short description is required.";
    if (!form.text_content.trim() && files.filter((f) => f.status !== "error").length === 0) {
      e.text_content = "Paste your text or upload at least one file.";
    }
    if (!form.ownership) e.ownership = "You must confirm ownership or authority to submit this work.";
    if (needsExtraRights && !form.third_party_status.trim()) e.third_party_status = "Please explain the rights status for third-party / co-authored / community material.";
    if ((sensitive || form.is_community) && !form.community_status.trim()) e.community_status = "Please describe community authorization (who authorized this, and how).";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function uploadOne(fs: FileState, submissionId: string): Promise<string> {
    const fbStorage = storage;
    if (!fbStorage) return "";
    return new Promise((resolve, reject) => {
      const path = `submissions/${submissionId}/${fs.id}_${fs.file.name}`;
      const task = uploadBytesResumable(ref(fbStorage, path), fs.file);
      task.on("state_changed",
        (snap) => {
          const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
          setFiles((cur) => cur.map((x) => (x.id === fs.id ? { ...x, progress: pct, status: "uploading" } : x)));
        },
        (err) => { setFiles((cur) => cur.map((x) => (x.id === fs.id ? { ...x, status: "error", error: err.message } : x))); reject(err); },
        async () => {
          const url = await getDownloadURL(task.snapshot.ref);
          setFiles((cur) => cur.map((x) => (x.id === fs.id ? { ...x, progress: 100, status: "done", url } : x)));
          resolve(url);
        });
    });
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setSuccess(null);
    if (!validate()) { document.getElementById("form-errors")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    setSubmitting(true);
    try {
      const submissionId = uid("sub");
      const contributorId = uid("con");
      const permissionId = uid("perm");
      const consentTs = new Date().toISOString();
      const consentEvidence = `${form.email}|${AGREEMENT_VERSION}|${consentTs}|${submissionId}`;

      let uploadedUrls: string[] = [];
      if (isFirebaseConfigured && storage) {
        for (const fs of files.filter((f) => f.status !== "error")) {
          const url = await uploadOne(fs, submissionId);
          if (url) uploadedUrls.push(url);
        }
      } else {
        // Demo mode: simulate progress so the UI can be reviewed without Firebase.
        for (const fs of files.filter((f) => f.status !== "error")) {
          for (let p = 0; p <= 100; p += 25) {
            setFiles((cur) => cur.map((x) => (x.id === fs.id ? { ...x, progress: p, status: "uploading" } : x)));
            await new Promise((r) => setTimeout(r, 60));
          }
          setFiles((cur) => cur.map((x) => (x.id === fs.id ? { ...x, progress: 100, status: "done", url: `demo://uploads/${submissionId}/${fs.file.name}` } : x)));
          uploadedUrls.push(`demo://uploads/${submissionId}/${fs.file.name}`);
        }
      }

      const payload = {
        contributor: { contributor_id: contributorId, full_name: form.full_name.trim(), email: form.email.trim(), phone: form.phone.trim() || null, country: form.country.trim(), region: form.region || null, creative_role: form.creative_role.trim(), created_at: consentTs },
        submission: { submission_id: submissionId, contributor_id: contributorId, title: form.title.trim(), description: form.description.trim(), content_type: form.content_type, language: form.language, genre: form.genre.trim(), region_context: form.region_context.trim() || null, text_content: form.text_content.trim() || null, uploaded_file_urls: uploadedUrls, submission_status: "Received", submitted_at: consentTs },
        permissions: { permission_id: permissionId, submission_id: submissionId, ownership_declaration: form.ownership, authorize_use: form.authorize_use, ai_training_permission: form.ai_training, research_permission: form.research, public_display_permission: form.public_display, creative_demonstration_permission: form.creative_demo, commercial_use_permission: form.commercial, third_party_rights_status: form.third_party_status.trim() || "None declared", community_authorization_status: form.community_status.trim() || "Not applicable", agreement_version: AGREEMENT_VERSION, consent_timestamp: consentTs, consent_evidence: consentEvidence },
      };

      if (isFirebaseConfigured && db) {
        await addDoc(collection(db, "contributors"), payload.contributor);
        await addDoc(collection(db, "submissions"), payload.submission);
        await addDoc(collection(db, "permissions"), payload.permissions);
      } else {
        const res = await fetch("/api/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error("Submission failed. Please try again.");
      }

      setSuccess(submissionId);
      setForm(initial);
      setFiles([]);
    } catch (err) {
      setErrors({ _form: err instanceof Error ? err.message : "Something went wrong. Please try again." });
    } finally { setSubmitting(false); }
  }

  const inputCls = "w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-[15px]";
  const errCls = "mt-1 text-xs font-medium text-ghana-red";

  if (success) {
    return (
      <div className="rounded-lg border-2 border-ghana-green bg-green-50 p-6 sm:p-8" role="status">
        <CheckCircle2 className="h-10 w-10 text-ghana-green" aria-hidden="true" />
        <h3 className="mt-3 text-xl font-extrabold text-navy">Thank you for contributing to Ghanaian creativity.</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-slate-700">
          Your submission has been received and will be reviewed before any approved use in our AI development project.
        </p>
        <p className="mt-3 text-sm text-slate-600">Submission ID: <span className="font-mono font-bold text-navy">{success}</span></p>
        <p className="mt-1 text-sm text-slate-600">Keep this ID for any follow-up or withdrawal request. We may contact you at the email you provided.</p>
        <button onClick={() => setSuccess(null)} className="mt-5 rounded-md bg-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-700">Submit another contribution</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      {Object.keys(errors).length > 0 && (
        <div id="form-errors" className="flex gap-3 rounded-md border border-ghana-red/40 bg-red-50 p-4 text-sm text-ghana-red" role="alert">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div><p className="font-bold">Please fix the highlighted fields and try again.</p>{errors._form && <p className="mt-1">{errors._form}</p>}</div>
        </div>
      )}

      {/* 1. Your Details */}
      <fieldset className="rounded-lg border border-slate-200 p-5 sm:p-6">
        <legend className="px-2 text-base font-extrabold text-navy">1 · Your Details</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="full_name">Full name *</label><input id="full_name" className={inputCls} value={form.full_name} onChange={(e) => set("full_name", e.target.value)} autoComplete="name" />{errors.full_name && <p className={errCls}>{errors.full_name}</p>}</div>
          <div><label htmlFor="email">Email address *</label><input id="email" type="email" className={inputCls} value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />{errors.email && <p className={errCls}>{errors.email}</p>}</div>
          <div><label htmlFor="phone">Phone number <span className="font-normal text-slate-500">(optional)</span></label><input id="phone" type="tel" className={inputCls} value={form.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" /></div>
          <div><label htmlFor="country">Country *</label><input id="country" className={inputCls} value={form.country} onChange={(e) => set("country", e.target.value)} autoComplete="country-name" />{errors.country && <p className={errCls}>{errors.country}</p>}</div>
          <div><label htmlFor="region">Region in Ghana <span className="font-normal text-slate-500">(optional)</span></label>
            <select id="region" className={inputCls} value={form.region} onChange={(e) => set("region", e.target.value)}><option value="">Select region (optional)</option>{GHANA_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}</select></div>
          <div><label htmlFor="creative_role">Profession or creative role *</label><input id="creative_role" className={inputCls} placeholder="e.g. Writer, musician, filmmaker" value={form.creative_role} onChange={(e) => set("creative_role", e.target.value)} />{errors.creative_role && <p className={errCls}>{errors.creative_role}</p>}</div>
        </div>
      </fieldset>

      {/* 2. Type */}
      <fieldset className="rounded-lg border border-slate-200 p-5 sm:p-6">
        <legend className="px-2 text-base font-extrabold text-navy">2 · Type of Contribution</legend>
        <label htmlFor="content_type">What are you submitting? *</label>
        <select id="content_type" className={inputCls} value={form.content_type} onChange={(e) => set("content_type", e.target.value)}>
          {CONTENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {sensitive && <p className="mt-2 rounded-md bg-amber-50 p-3 text-sm text-amber-900">Traditional and community cultural expressions require special care. You will be asked for additional rights and authorization details below — we do not assume an individual uploader owns rights to community material.</p>}
      </fieldset>

      {/* 3. Content info */}
      <fieldset className="rounded-lg border border-slate-200 p-5 sm:p-6">
        <legend className="px-2 text-base font-extrabold text-navy">3 · Content Information</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label htmlFor="title">Title of the work *</label><input id="title" className={inputCls} value={form.title} onChange={(e) => set("title", e.target.value)} />{errors.title && <p className={errCls}>{errors.title}</p>}</div>
          <div className="sm:col-span-2"><label htmlFor="description">Short description *</label><textarea id="description" rows={3} className={inputCls} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What is this work about? Who is it for?" />{errors.description && <p className={errCls}>{errors.description}</p>}</div>
          <div><label htmlFor="language">Language of the work *</label>
            <select id="language" className={inputCls} value={form.language} onChange={(e) => set("language", e.target.value)}>{LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}</select>
            <p className="field-hint">We welcome Twi, Fante, Ewe, Ga, Dagbani, and all Ghanaian languages.</p></div>
          <div><label htmlFor="genre">Genre or creative category</label><input id="genre" className={inputCls} placeholder="e.g. Drama, Highlife, Proverb tale" value={form.genre} onChange={(e) => set("genre", e.target.value)} /></div>
          <div className="sm:col-span-2"><label htmlFor="region_context">Region or community associated with the work <span className="font-normal text-slate-500">(optional)</span></label><input id="region_context" className={inputCls} value={form.region_context} onChange={(e) => set("region_context", e.target.value)} placeholder="e.g. Ashanti Region, Ga community, Ewe-speaking community" /></div>
        </div>
      </fieldset>

      {/* 4. Content */}
      <fieldset className="rounded-lg border border-slate-200 p-5 sm:p-6">
        <legend className="px-2 text-base font-extrabold text-navy">4 · Submit Your Content</legend>
        <p className="text-sm text-slate-600">Paste your text below <strong>or</strong> upload files — or do both. Files upload directly to secure cloud storage (Firebase Storage) with a progress indicator; large files do not pass through the application server.</p>
        <div className="mt-4">
          <label htmlFor="text_content">Paste your text</label>
          <textarea id="text_content" rows={10} className={inputCls} value={form.text_content} onChange={(e) => set("text_content", e.target.value)} placeholder="Paste your story, script, poem, lyrics, or narrative here…" />
          <p className="field-hint">{wordCount.toLocaleString()} words · {form.text_content.length.toLocaleString()} characters</p>
          {errors.text_content && <p className={errCls}>{errors.text_content}</p>}
        </div>
        <div className="mt-5">
          <label>Upload files</label>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}
            className={`rounded-md border-2 border-dashed p-6 text-center ${dragOver ? "border-gold bg-gold/10" : "border-slate-300 bg-mist"}`}
          >
            <Upload className="mx-auto h-8 w-8 text-navy" aria-hidden="true" />
            <p className="mt-2 text-sm font-semibold text-navy">Drag files here, or</p>
            <button type="button" onClick={() => fileInputRef.current?.click()} className="mt-2 rounded-md bg-navy px-4 py-2 text-sm font-bold text-white hover:bg-navy-700">Choose files</button>
            <input ref={fileInputRef} type="file" multiple className="hidden" accept=".pdf,.docx,.txt,.mp3,.wav,.mp4,.mov,.fountain,.md,application/pdf,audio/mpeg,audio/wav,video/mp4,video/quicktime"
              onChange={(e) => { if (e.target.files?.length) addFiles(e.target.files); e.target.value = ""; }} />
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Accepted: PDF, DOCX, TXT, MP3, WAV, MP4/MOV video, screenplay/script (.fountain, .md).<br />
              Maximum {MAX_FILE_SIZE_MB} MB per file. Files are scanned and stored privately by default.
            </p>
          </div>
          {files.length > 0 && (
            <ul className="mt-4 space-y-3">
              {files.map((fs) => (
                <li key={fs.id} className="rounded-md border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-2">
                      <FileText className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />
                      <div className="min-w-0"><p className="truncate text-sm font-semibold text-navy">{fs.file.name}</p><p className="text-xs text-slate-500">{formatBytes(fs.file.size)} · {fs.status === "done" ? "Uploaded" : fs.status === "uploading" ? `Uploading… ${fs.progress}%` : fs.status === "error" ? "Error" : "Queued"}</p></div>
                    </div>
                    <button type="button" onClick={() => removeFile(fs.id)} className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-ghana-red" aria-label={`Remove ${fs.file.name}`}><X className="h-4 w-4" /></button>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={fs.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Upload progress for ${fs.file.name}`}>
                    <div className={`h-full ${fs.status === "error" ? "bg-ghana-red" : "bg-ghana-green"}`} style={{ width: `${fs.progress}%` }} />
                  </div>
                  {fs.error && <p className={errCls}>{fs.error}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </fieldset>

      {/* 5. Ownership & permissions */}
      <fieldset className="rounded-lg border border-slate-200 p-5 sm:p-6">
        <legend className="px-2 text-base font-extrabold text-navy">5 · Content Ownership &amp; Permissions</legend>
        <label className="flex cursor-pointer items-start gap-3 rounded-md bg-mist p-4">
          <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#0B1D3A]" checked={form.ownership} onChange={(e) => set("ownership", e.target.checked)} />
          <span className="text-sm leading-relaxed"><strong>I confirm that I own this work or have the authority to submit it.</strong> * <span className="text-slate-600">(Required)</span></span>
        </label>
        {errors.ownership && <p className={errCls}>{errors.ownership}</p>}

        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-md border border-slate-200 p-4">
          <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#0B1D3A]" checked={form.authorize_use} onChange={(e) => set("authorize_use", e.target.checked)} />
          <span className="text-sm leading-relaxed"><strong>I authorize Ghana Creative AI to use this contribution for the purposes I have selected below.</strong></span>
        </label>

        {form.authorize_use && (
          <div className="mt-4 rounded-md border border-gold/60 bg-amber-50/60 p-4">
            <p className="text-sm font-bold text-navy">Choose permissions — each is independent and optional. Nothing is preselected.</p>
            <div className="mt-3 space-y-2.5">
              {([
                ["ai_training", "Allow use for AI model training"],
                ["research", "Allow use for AI research and evaluation"],
                ["public_display", "Allow use for public display with attribution"],
                ["creative_demo", "Allow use for creative demonstrations"],
              ] as const).map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-start gap-3 text-sm">
                  <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#0B1D3A]" checked={form[key]} onChange={(e) => set(key, e.target.checked)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <label className="mt-4 flex cursor-pointer items-start gap-3 border-t border-gold/50 pt-4 text-sm">
              <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#CE1126]" checked={form.commercial} onChange={(e) => set("commercial", e.target.checked)} />
              <span><strong>I explicitly authorize commercial AI training and use of this work.</strong> <span className="text-slate-600">(Separate commercial-use permission — only tick if you mean it.)</span></span>
            </label>
          </div>
        )}

        <div className="mt-5 space-y-2.5">
          <p className="text-sm font-bold text-navy">Does this work involve anyone else?</p>
          {([
            ["includes_third_party", "It includes third-party material (someone else's text, music, images, or recordings)"],
            ["includes_coauthors", "It has co-authors or co-creators"],
            ["is_community", "It is a traditional, community-owned, or collective cultural expression"],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#0B1D3A]" checked={form[key]} onChange={(e) => set(key, e.target.checked)} />
              <span>{label}</span>
            </label>
          ))}
        </div>

        {needsExtraRights && (
          <div className="mt-4 space-y-4 rounded-md bg-red-50/70 p-4">
            <p className="flex items-start gap-2 text-sm font-semibold text-navy"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ghana-red" aria-hidden="true" /> Additional rights &amp; authorization checks are required for this type of material.</p>
            <div><label htmlFor="third_party_status">Rights status for third-party / co-authored material *</label>
              <textarea id="third_party_status" rows={3} className={inputCls} value={form.third_party_status} onChange={(e) => set("third_party_status", e.target.value)} placeholder="Who else contributed? Do you have their written permission? Attach or describe evidence." />
              {errors.third_party_status && <p className={errCls}>{errors.third_party_status}</p>}</div>
            {(sensitive || form.is_community) && (
              <div><label htmlFor="community_status">Community authorization *</label>
                <textarea id="community_status" rows={3} className={inputCls} value={form.community_status} onChange={(e) => set("community_status", e.target.value)} placeholder="Which community or custodians authorized this? How was authorization given? (Name, role, date, contact if appropriate.)" />
                {errors.community_status && <p className={errCls}>{errors.community_status}</p>}
                <p className="field-hint">We do not assume an individual uploader owns rights to traditional or community cultural expressions. Community-approved documentation is welcome.</p></div>
            )}
          </div>
        )}

        <p className="mt-4 text-sm text-slate-600">
          By submitting, you agree to the <Link href="/agreement" className="font-semibold text-navy underline hover:text-ghana-red">Contribution Agreement</Link> and <Link href="/privacy" className="font-semibold text-navy underline hover:text-ghana-red">Privacy Policy</Link> (version {AGREEMENT_VERSION}). Your consent, timestamp, and agreement version are recorded as evidence.
        </p>
      </fieldset>

      <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-md bg-gold px-6 py-4 text-base font-extrabold text-navy hover:bg-gold-dark hover:text-white disabled:cursor-not-allowed disabled:opacity-60">
        {submitting ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Submitting…</> : "Submit My Contribution"}
      </button>
      <p className="text-center text-xs text-slate-500">No account needed. We may email you to verify your address. Your work is never automatically approved for training — every submission is reviewed first.</p>
    </form>
  );
}
