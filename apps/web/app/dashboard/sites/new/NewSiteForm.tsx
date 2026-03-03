"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function NewSiteForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(
      val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .substring(0, 60)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug }),
      });
      if (!res.ok) {
        const data = await res.json() as { error?: string };
        setError(data.error ?? "Failed to create site");
        return;
      }
      const site = await res.json() as { id: string };
      router.push(`/dashboard/sites/${site.id}/editor`);
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-300 block mb-1.5">
            Site Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="My Product Docs"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500"
            required
          />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-300 block mb-1.5">
            Slug <span className="text-red-400">*</span>
          </label>
          <div className="flex items-center bg-slate-900 border border-slate-700 rounded-lg focus-within:ring-1 focus-within:ring-cyan-500 focus-within:border-cyan-500 overflow-hidden">
            <span className="px-3 py-2.5 text-sm text-slate-500 border-r border-slate-700 bg-slate-800/50 whitespace-nowrap">
              /docs/
            </span>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              placeholder="my-product-docs"
              className="flex-1 bg-transparent px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none"
              required
            />
          </div>
          <p className="text-xs text-slate-500 mt-1">Lowercase letters, numbers, and hyphens only</p>
        </div>

        {error && (
          <div className="bg-red-950/30 border border-red-800/50 rounded-lg px-3 py-2 text-sm text-red-400">
            {error}
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 py-2.5 text-sm font-medium bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || !name || !slug}
          className="flex-1 py-2.5 text-sm font-medium bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
        >
          {loading ? "Creating…" : "Create Site"}
        </button>
      </div>
    </form>
  );
}
