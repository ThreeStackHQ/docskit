import type { Metadata } from "next";
import { NewSiteForm } from "./NewSiteForm";

export const metadata: Metadata = { title: "New Site" };

export default function NewSitePage() {
  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Create New Site</h1>
        <p className="text-slate-400 text-sm mt-1">Set up a new documentation site</p>
      </div>
      <NewSiteForm />
    </div>
  );
}
