"use client";

import { useState } from "react";

interface Workspace {
  id: string;
  name: string;
  slug: string;
  plan: string;
}

export function SettingsClient({ workspace }: { workspace: Workspace }) {
  const [name, setName] = useState(workspace.name);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");

  const saveName = async () => {
    setSaving(true);
    try {
      await fetch("/api/auth/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const openBillingPortal = async () => {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      if (res.ok) {
        const { url } = await res.json() as { url: string };
        window.location.href = url;
      }
    } finally {
      setPortalLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace name */}
      <section className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
        <h2 className="text-base font-semibold text-white mb-4">Workspace</h2>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-slate-300 block mb-1.5">Name</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500"
              />
              <button
                onClick={saveName}
                disabled={saving || name === workspace.name}
                className="px-4 py-2 text-sm font-medium bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                {saving ? "Saving…" : saved ? "Saved ✓" : "Save"}
              </button>
            </div>
          </div>

          <div>
            <label className="text-sm text-slate-300 block mb-1.5">Slug</label>
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2">
              <span className="text-slate-500 text-sm">docskit.threestack.io/</span>
              <span className="text-sm text-slate-300">{workspace.slug}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Slug cannot be changed after creation</p>
          </div>

          <div>
            <label className="text-sm text-slate-300 block mb-1.5">Plan</label>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${
                  workspace.plan === "free"
                    ? "bg-slate-700 text-slate-300"
                    : "bg-cyan-500/20 text-cyan-400"
                }`}
              >
                {workspace.plan}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Billing */}
      <section className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
        <h2 className="text-base font-semibold text-white mb-1">Billing</h2>
        <p className="text-sm text-slate-400 mb-4">Manage your subscription and invoices</p>
        <button
          onClick={openBillingPortal}
          disabled={portalLoading}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white rounded-lg transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M4.25 2A2.25 2.25 0 002 4.25v11.5A2.25 2.25 0 004.25 18h11.5A2.25 2.25 0 0018 15.75V4.25A2.25 2.25 0 0015.75 2H4.25zM15 5.75a.75.75 0 00-1.5 0v8.5a.75.75 0 001.5 0v-8.5zm-8.5 6a.75.75 0 00-1.5 0v2.5a.75.75 0 001.5 0v-2.5zM8.584 9a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 018.584 9zm3.58-1.25a.75.75 0 00-1.5 0v6a.75.75 0 001.5 0v-6z" clipRule="evenodd" />
          </svg>
          {portalLoading ? "Loading…" : "Manage Billing"}
        </button>
      </section>

      {/* Danger zone */}
      <section className="bg-red-950/20 border border-red-900/30 rounded-xl p-5">
        <h2 className="text-base font-semibold text-red-400 mb-1">Danger Zone</h2>
        <p className="text-sm text-slate-400 mb-4">
          Permanently delete your workspace and all its data. This action cannot be undone.
        </p>

        {!showDeleteConfirm ? (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="px-4 py-2 text-sm font-medium bg-red-900/30 hover:bg-red-900/50 border border-red-700/50 text-red-400 rounded-lg transition-colors"
          >
            Delete Workspace
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-slate-300">
              Type <span className="font-mono text-red-400 bg-red-950/30 px-1 rounded">{workspace.slug}</span> to confirm:
            </p>
            <input
              type="text"
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              placeholder={workspace.slug}
              className="w-full bg-slate-900 border border-red-700/50 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500"
            />
            <div className="flex gap-2">
              <button
                disabled={deleteInput !== workspace.slug}
                className="px-4 py-2 text-sm font-medium bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                I understand, delete workspace
              </button>
              <button
                onClick={() => { setShowDeleteConfirm(false); setDeleteInput(""); }}
                className="px-4 py-2 text-sm font-medium bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
