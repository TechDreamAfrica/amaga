"use client";

import { useEffect, useMemo, useState } from "react";
import { Lock, Download, Search, ShieldAlert, CheckCircle2, XCircle, Clock } from "lucide-react";
import type { Submission } from "../lib/types";
import { SUBMISSION_STATUSES, CONTENT_TYPES, LANGUAGES } from "../lib/types";
import { db, isFirebaseConfigured } from "../lib/firebase";
import { collection, getDocs, query, orderBy, doc, updateDoc } from "firebase/firestore";

const DEMO: Submission[] = [
  { submission_id: "sub_demo_1", contributor_id: "con_demo_1", contributor_name: "Ama Serwaa", contributor_email: "ama@example.com", title: "The Weaver of Kente", description: "A short story about a young weaver in Bonwire.", content_type: "Short story", language: "English", genre: "Fiction", uploaded_file_urls: [], submission_status: "Awaiting Review", submitted_at: new Date().toISOString(), permissions: { permission_id: "perm_demo_1", submission_id: "sub_demo_1", ownership_declaration: true, authorize_use: true, ai_training_permission: true, research_permission: true, public_display_permission: false, creative_demonstration_permission: false, commercial_use_permission: false, third_party_rights_status: "None declared", community_authorization_status: "Not applicable", agreement_version: "v1.0-2026-12-07", consent_timestamp: new Date().toISOString(), consent_evidence: "demo" } },
  { submission_id: "sub_demo_2", contributor_id: "con_demo_2", contributor_name: "Kwame Mensah", contributor_email: "kwame@example.com", title: "Anansi and the Talking Drum", description: "Folktale with community authorization from Kumasi custodians.", content_type: "Folktale or traditional narrative", language: "Twi (Akan)", genre: "Folktale", uploaded_file_urls: [], submission_status: "Rights Verification", submitted_at: new Date().toISOString(), review_flags: { legal: true, cultural: true }, permissions: { permission_id: "perm_demo_2", submission_id: "sub_demo_2", ownership_declaration: true, authorize_use: true, ai_training_permission: false, research_permission: true, public_display_permission: true, creative_demonstration_permission: false, commercial_use_permission: false, third_party_rights_status: "Co-authored — written consent attached", community_authorization_status: "Authorized by Kumasi traditional council, 2026-11-20", agreement_version: "v1.0-2026-12-07", consent_timestamp: new Date().toISOString(), consent_evidence: "demo" } },
  { submission_id: "sub_demo_3", contributor_id: "con_demo_3", contributor_name: "Esi Arthur", contributor_email: "esi@example.com", title: "Accra Nights (screenplay excerpt)", description: "Opening scenes of a feature screenplay.", content_type: "Movie screenplay", language: "English", genre: "Drama", uploaded_file_urls: [], submission_status: "Approved", submitted_at: new Date().toISOString(), permissions: { permission_id: "perm_demo_3", submission_id: "sub_demo_3", ownership_declaration: true, authorize_use: true, ai_training_permission: true, research_permission: true, public_display_permission: false, creative_demonstration_permission: true, commercial_use_permission: false, third_party_rights_status: "None declared", community_authorization_status: "Not applicable", agreement_version: "v1.0-2026-12-07", consent_timestamp: new Date().toISOString(), consent_evidence: "demo" } },
];

function statusBadge(s: string) {
  const map: Record<string, string> = { Approved: "bg-green-100 text-green-800", Rejected: "bg-red-100 text-red-800", Withdrawn: "bg-slate-200 text-slate-700", "Rights Verification": "bg-amber-100 text-amber-900", "Awaiting Review": "bg-blue-100 text-blue-800", Received: "bg-slate-100 text-slate-700", "Requires Additional Information": "bg-purple-100 text-purple-800" };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${map[s] || "bg-slate-100 text-slate-700"}`}>{s}</span>;
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [rows, setRows] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [langFilter, setLangFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dataset, setDataset] = useState<"all" | "training" | "reference">("all");

  async function load() {
    if (!isFirebaseConfigured || !db) { setRows(DEMO); return; }
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, "submissions"), orderBy("submitted_at", "desc")));
      const permsSnap = await getDocs(collection(db, "permissions"));
      const perms = new Map(permsSnap.docs.map((d) => [d.data().submission_id, d.data()]));
      setRows(snap.docs.map((d) => ({ ...(d.data() as Submission), permissions: perms.get(d.id) as Submission["permissions"] })));
    } catch { setRows(DEMO); } finally { setLoading(false); }
  }

  useEffect(() => { if (authed) load(); }, [authed]);

  function login(e: React.FormEvent) {
    e.preventDefault();
    const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "admin@ghana-creative-ai.org";
    const adminPass = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "admin123";
    if (email === adminEmail && password === adminPass) { setAuthed(true); setLoginError(""); }
    else setLoginError("Invalid admin credentials. (Demo gate — set ADMIN_EMAIL / ADMIN_PASSWORD in production and use Firebase Auth custom claims.)");
  }

  async function setStatus(id: string, status: Submission["submission_status"]) {
    if (isFirebaseConfigured && db) { try { await updateDoc(doc(db, "submissions", id), { submission_status: status }); } catch { /* demo */ } }
    setRows((r) => r.map((x) => (x.submission_id === id ? { ...x, submission_status: status } : x)));
  }

  const filtered = useMemo(() => rows.filter((r) => {
    if (search && !`${r.title} ${r.contributor_name || ""} ${r.contributor_email || ""}`.toLowerCase().includes(search.toLowerCase())) return false;
    if (typeFilter && r.content_type !== typeFilter) return false;
    if (langFilter && r.language !== langFilter) return false;
    if (statusFilter && r.submission_status !== statusFilter) return false;
    if (dataset === "training" && !(r.submission_status === "Approved" && r.permissions?.ai_training_permission)) return false;
    if (dataset === "reference" && r.submission_status === "Approved" && r.permissions?.ai_training_permission) return false;
    return true;
  }), [rows, search, typeFilter, langFilter, statusFilter, dataset]);

  const stats = useMemo(() => ({
    total: rows.length,
    approved: rows.filter((r) => r.submission_status === "Approved").length,
    trainingApproved: rows.filter((r) => r.submission_status === "Approved" && r.permissions?.ai_training_permission).length,
    pending: rows.filter((r) => ["Received", "Awaiting Review", "Rights Verification"].includes(r.submission_status)).length,
  }), [rows]);

  function exportCsv() {
    const exportable = filtered.filter((r) => r.submission_status === "Approved");
    const header = ["submission_id", "title", "content_type", "language", "genre", "status", "ai_training", "research", "public_display", "commercial", "submitted_at"];
    const lines = exportable.map((r) => [r.submission_id, `"${(r.title || "").replace(/"/g, '""')}"`, r.content_type, r.language, r.genre || "", r.submission_status, r.permissions?.ai_training_permission ? "yes" : "no", r.permissions?.research_permission ? "yes" : "no", r.permissions?.public_display_permission ? "yes" : "no", r.permissions?.commercial_use_permission ? "yes" : "no", r.submitted_at].join(","));
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `ghana-creative-ai-${dataset}-export.csv`; a.click(); URL.revokeObjectURL(url);
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="rounded-lg border border-slate-200 p-6">
          <Lock className="h-8 w-8 text-navy" aria-hidden="true" />
          <h1 className="mt-3 text-2xl font-black text-navy">Administrator sign in</h1>
          <p className="mt-1 text-sm text-slate-600">Restricted area. In production this is gated by Firebase Authentication custom claims and Firestore security rules.</p>
          <form onSubmit={login} className="mt-5 space-y-4">
            <div><label htmlFor="admin-email">Admin email</label><input id="admin-email" type="email" className="w-full rounded-md border border-slate-300 px-3 py-2.5" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div><label htmlFor="admin-pass">Password</label><input id="admin-pass" type="password" className="w-full rounded-md border border-slate-300 px-3 py-2.5" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            {loginError && <p className="text-sm text-ghana-red">{loginError}</p>}
            <button className="w-full rounded-md bg-navy py-3 font-bold text-white hover:bg-navy-700">Sign in</button>
            <p className="text-xs text-slate-500">Demo credentials: admin@ghana-creative-ai.org / admin123 (override via NEXT_PUBLIC_ADMIN_EMAIL / NEXT_PUBLIC_ADMIN_PASSWORD).</p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-3xl font-black text-navy">Submission Review Dashboard</h1><p className="mt-1 text-sm text-slate-600">{isFirebaseConfigured ? "Live Firestore data." : "Demo data — configure Firebase to see live submissions."} Only export records whose rights and permissions are verified for the intended use.</p></div>
        <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2.5 text-sm font-bold text-navy hover:bg-gold-dark hover:text-white"><Download className="h-4 w-4" aria-hidden="true" /> Export approved CSV</button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Total submissions", stats.total], ["Pending review", stats.pending], ["Approved", stats.approved], ["Training-approved", stats.trainingApproved]].map(([label, value]) => (
          <div key={label as string} className="rounded-lg border border-slate-200 bg-white p-4"><p className="text-2xl font-black text-navy">{value}</p><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p></div>
        ))}
      </div>

      <div className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden="true" /><input aria-label="Search by contributor or title" placeholder="Search contributor or title…" className="w-full rounded-md border border-slate-300 py-2.5 pl-9 pr-3 text-sm" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <select aria-label="Filter by content type" className="rounded-md border border-slate-300 px-3 py-2.5 text-sm" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}><option value="">All types</option>{CONTENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        <select aria-label="Filter by language" className="rounded-md border border-slate-300 px-3 py-2.5 text-sm" value={langFilter} onChange={(e) => setLangFilter(e.target.value)}><option value="">All languages</option>{LANGUAGES.map((t) => <option key={t}>{t}</option>)}</select>
        <select aria-label="Filter by status" className="rounded-md border border-slate-300 px-3 py-2.5 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="">All statuses</option>{SUBMISSION_STATUSES.map((t) => <option key={t}>{t}</option>)}</select>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Dataset view">
        {([["all", "All submissions"], ["training", "Training-approved only"], ["reference", "Reference-only (not training)"]] as const).map(([key, label]) => (
          <button key={key} onClick={() => setDataset(key)} className={`rounded-full px-4 py-2 text-sm font-bold ${dataset === key ? "bg-navy text-white" : "border border-slate-300 bg-white text-navy"}`}>{label}</button>
        ))}
      </div>

      {loading ? <p className="mt-8 text-sm text-slate-600">Loading submissions…</p> : filtered.length === 0 ? <p className="mt-8 rounded-lg bg-mist p-6 text-sm text-slate-600">No submissions match these filters.</p> : (
        <div className="mt-6 space-y-4">
          {filtered.map((r) => (
            <article key={r.submission_id} className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-navy">{r.title}</h2>
                  <p className="text-sm text-slate-600">{r.contributor_name || r.contributor_id} · {r.contributor_email || ""} · {r.content_type} · {r.language}{r.genre ? ` · ${r.genre}` : ""}</p>
                  <p className="mt-1 text-xs text-slate-500">{r.submission_id} · {new Date(r.submitted_at).toLocaleString()}</p>
                </div>
                <div className="flex flex-col items-end gap-1">{statusBadge(r.submission_status)}{r.review_flags?.legal && <span className="inline-flex items-center gap-1 text-xs font-bold text-ghana-red"><ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" /> Legal review</span>}{r.review_flags?.cultural && <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700"><ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" /> Cultural review</span>}</div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{r.description}</p>
              {r.permissions && (
                <dl className="mt-4 grid gap-2 rounded-md bg-mist p-4 text-sm sm:grid-cols-2">
                  <div><dt className="font-bold text-navy">Ownership declared</dt><dd>{r.permissions.ownership_declaration ? "Yes" : "No"}</dd></div>
                  <div><dt className="font-bold text-navy">AI training</dt><dd>{r.permissions.ai_training_permission ? "Allowed" : "Not allowed"}</dd></div>
                  <div><dt className="font-bold text-navy">Research / evaluation</dt><dd>{r.permissions.research_permission ? "Allowed" : "Not allowed"}</dd></div>
                  <div><dt className="font-bold text-navy">Public display</dt><dd>{r.permissions.public_display_permission ? "Allowed (with attribution)" : "Not allowed"}</dd></div>
                  <div><dt className="font-bold text-navy">Creative demonstrations</dt><dd>{r.permissions.creative_demonstration_permission ? "Allowed" : "Not allowed"}</dd></div>
                  <div><dt className="font-bold text-navy">Commercial use</dt><dd>{r.permissions.commercial_use_permission ? "Explicitly allowed" : "Not allowed"}</dd></div>
                  <div><dt className="font-bold text-navy">Third-party rights</dt><dd>{r.permissions.third_party_rights_status}</dd></div>
                  <div><dt className="font-bold text-navy">Community authorization</dt><dd>{r.permissions.community_authorization_status}</dd></div>
                  <div><dt className="font-bold text-navy">Agreement</dt><dd>{r.permissions.agreement_version} · {new Date(r.permissions.consent_timestamp).toLocaleString()}</dd></div>
                </dl>
              )}
              {r.uploaded_file_urls?.length > 0 && <p className="mt-3 text-sm"><span className="font-bold text-navy">Files:</span> {r.uploaded_file_urls.map((u, i) => <a key={i} href={u} target="_blank" rel="noreferrer" className="mr-3 text-navy underline">File {i + 1}</a>)}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => setStatus(r.submission_id, "Approved")} className="inline-flex items-center gap-1.5 rounded-md bg-ghana-green px-3 py-2 text-sm font-bold text-white hover:opacity-90"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Approve</button>
                <button onClick={() => setStatus(r.submission_id, "Rejected")} className="inline-flex items-center gap-1.5 rounded-md bg-ghana-red px-3 py-2 text-sm font-bold text-white hover:opacity-90"><XCircle className="h-4 w-4" aria-hidden="true" /> Reject</button>
                <button onClick={() => setStatus(r.submission_id, "Requires Additional Information")} className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-sm font-bold text-navy hover:bg-slate-50"><Clock className="h-4 w-4" aria-hidden="true" /> Request info</button>
                <button onClick={() => setStatus(r.submission_id, "Rights Verification")} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-bold text-navy hover:bg-slate-50">Rights verification</button>
                <button onClick={() => setStatus(r.submission_id, "Withdrawn")} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-bold text-navy hover:bg-slate-50">Mark withdrawn</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
