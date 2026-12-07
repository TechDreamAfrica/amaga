import type { Metadata } from "next";
import ContributeForm from "../components/ContributeForm";
export const metadata: Metadata = { title: "Contribute Your Work — Ghana Creative AI" };
export default function ContributePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-black text-navy">Share Your Creative Work</h1>
      <p className="mt-3 text-lg text-slate-700">Have a story, script, poem, song, documentary concept, or cultural narrative? We would love to hear from you.</p>
      <div className="mt-8"><ContributeForm /></div>
    </div>
  );
}
