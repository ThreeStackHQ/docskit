"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { marked } from "marked";

interface Site {
  id: string;
  name: string;
  slug: string;
}

interface Page {
  id: string;
  siteId: string;
  parentId: string | null;
  title: string;
  slug: string;
  content: string;
  isPublished: boolean;
  order: number;
  children?: Page[];
}

interface Version {
  id: string;
  pageId: string;
  content: string;
  changeNote: string | null;
  createdAt: string;
}

interface EditorClientProps {
  site: Site;
}

export function EditorClient({ site }: EditorClientProps) {
  const [pages, setPages] = useState<Page[]>([]);
  const [selectedPage, setSelectedPage] = useState<Page | null>(null);
  const [content, setContent] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [showVersions, setShowVersions] = useState(false);
  const [versions, setVersions] = useState<Version[]>([]);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [showNewPageModal, setShowNewPageModal] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState("");
  const [newPageSlug, setNewPageSlug] = useState("");
  const [creating, setCreating] = useState(false);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirtyRef = useRef(false);

  // Load pages
  useEffect(() => {
    void loadPages();
  }, [site.id]);

  const loadPages = async () => {
    try {
      const res = await fetch(`/api/sites/${site.id}/pages`);
      if (res.ok) {
        const data = await res.json() as Page[];
        setPages(data);
        // Select first page automatically
        const flat = flattenPages(data);
        if (flat.length > 0 && !selectedPage) {
          selectPage(flat[0]!);
        }
      }
    } catch {
      // ignore
    }
  };

  const flattenPages = (nodes: Page[]): Page[] => {
    const result: Page[] = [];
    const walk = (items: Page[]) => {
      for (const item of items) {
        result.push(item);
        if (item.children) walk(item.children);
      }
    };
    walk(nodes);
    return result;
  };

  const selectPage = (page: Page) => {
    setSelectedPage(page);
    setContent(page.content);
    setIsPublished(page.isPublished);
    dirtyRef.current = false;
    setLastSaved(null);
  };

  // Auto-save debounce
  const scheduleAutoSave = useCallback(() => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      if (dirtyRef.current) void savePage(false);
    }, 30000);
  }, []);

  const handleContentChange = (val: string) => {
    setContent(val);
    dirtyRef.current = true;
    scheduleAutoSave();
  };

  const savePage = async (manual = true) => {
    if (!selectedPage) return;
    setSaving(true);
    try {
      await fetch(`/api/pages/${selectedPage.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, isPublished }),
      });
      setLastSaved(new Date());
      dirtyRef.current = false;
      if (manual) {
        setPages((prev) => updatePageInTree(prev, selectedPage.id, { content, isPublished }));
      }
    } finally {
      setSaving(false);
    }
  };

  const updatePageInTree = (pages: Page[], id: string, updates: Partial<Page>): Page[] => {
    return pages.map((p) => {
      if (p.id === id) return { ...p, ...updates };
      if (p.children) return { ...p, children: updatePageInTree(p.children, id, updates) };
      return p;
    });
  };

  const togglePublish = async () => {
    const next = !isPublished;
    setIsPublished(next);
    if (selectedPage) {
      try {
        await fetch(`/api/pages/${selectedPage.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isPublished: next }),
        });
        setPages((prev) => updatePageInTree(prev, selectedPage.id, { isPublished: next }));
      } catch {
        setIsPublished(!next); // revert
      }
    }
  };

  const loadVersions = async () => {
    if (!selectedPage) return;
    setVersionsLoading(true);
    try {
      const res = await fetch(`/api/pages/${selectedPage.id}/versions`);
      if (res.ok) setVersions(await res.json() as Version[]);
    } finally {
      setVersionsLoading(false);
    }
  };

  const restoreVersion = async (versionId: string) => {
    if (!selectedPage) return;
    const res = await fetch(`/api/pages/${selectedPage.id}/versions/${versionId}/restore`, { method: "POST" });
    if (res.ok) {
      const restored = await res.json() as { content: string };
      setContent(restored.content);
      dirtyRef.current = true;
      setShowVersions(false);
    }
  };

  const createPage = async () => {
    if (!newPageTitle || !newPageSlug) return;
    setCreating(true);
    try {
      const res = await fetch(`/api/sites/${site.id}/pages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newPageTitle, slug: newPageSlug }),
      });
      if (res.ok) {
        await loadPages();
        setShowNewPageModal(false);
        setNewPageTitle("");
        setNewPageSlug("");
      }
    } finally {
      setCreating(false);
    }
  };

  // Render preview HTML
  const previewHtml = content
    ? (marked.parse(content) as string)
    : "<p class='text-slate-500 italic'>Start typing to see a live preview...</p>";

  const PageTreeItem = ({ page, depth = 0 }: { page: Page; depth?: number }) => {
    const isSelected = selectedPage?.id === page.id;
    return (
      <div>
        <button
          onClick={() => selectPage(page)}
          className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors flex items-center gap-2 ${
            isSelected
              ? "bg-cyan-500/10 text-cyan-400"
              : "text-slate-400 hover:text-white hover:bg-slate-700/50"
          }`}
          style={{ paddingLeft: `${12 + depth * 16}px` }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className={`w-3 h-3 flex-shrink-0 ${isSelected ? "text-cyan-400" : "text-slate-500"}`}>
            <path d="M5 3.5h6A1.5 1.5 0 0 1 12.5 5v5.5a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 10.5V5A1.5 1.5 0 0 1 5 3.5z" />
          </svg>
          <span className="truncate flex-1">{page.title}</span>
          {!page.isPublished && (
            <span className="text-xs text-slate-600 bg-slate-800 px-1.5 py-0.5 rounded">draft</span>
          )}
        </button>
        {page.children?.map((child) => (
          <PageTreeItem key={child.id} page={child} depth={depth + 1} />
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full -m-4 lg:-m-6">
      {/* Top toolbar */}
      <div className="flex items-center gap-3 px-4 py-2.5 bg-slate-900 border-b border-slate-700/50 flex-shrink-0">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-sm text-slate-400">
          <span className="text-slate-300 font-medium">{site.name}</span>
          {selectedPage && (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3">
                <path fillRule="evenodd" d="M6.22 4.22a.75.75 0 011.06 0l3.25 3.25a.75.75 0 010 1.06l-3.25 3.25a.75.75 0 01-1.06-1.06L8.94 8 6.22 5.28a.75.75 0 010-1.06z" clipRule="evenodd" />
              </svg>
              <span className="text-slate-400">{selectedPage.title}</span>
            </>
          )}
        </div>

        <div className="flex-1" />

        {/* Last saved */}
        {lastSaved && (
          <span className="text-xs text-slate-500">
            Saved {lastSaved.toLocaleTimeString()}
          </span>
        )}
        {saving && <span className="text-xs text-slate-500">Saving…</span>}

        {/* Version history */}
        {selectedPage && (
          <button
            onClick={() => { setShowVersions(true); void loadVersions(); }}
            className="text-xs text-slate-400 hover:text-white px-3 py-1.5 bg-slate-700/50 hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
              <path d="M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1zm.75 7.75V4.5a.75.75 0 0 0-1.5 0v4.75l-2.1 2.1a.75.75 0 1 0 1.06 1.06l2.54-2.54V8.75z" />
            </svg>
            History
          </button>
        )}

        {/* Publish toggle */}
        {selectedPage && (
          <button
            onClick={togglePublish}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 ${
              isPublished
                ? "bg-green-500/10 text-green-400 hover:bg-red-500/10 hover:text-red-400"
                : "bg-slate-700/50 text-slate-400 hover:bg-cyan-500/10 hover:text-cyan-400"
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isPublished ? "bg-green-400" : "bg-slate-500"}`} />
            {isPublished ? "Published" : "Draft"}
          </button>
        )}

        {/* Save button */}
        <button
          onClick={() => void savePage(true)}
          disabled={!selectedPage || saving}
          className="text-xs px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
        >
          Save
        </button>
      </div>

      {/* Three-pane layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Page tree */}
        <aside className="w-56 flex-shrink-0 bg-slate-900 border-r border-slate-700/50 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700/50">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Pages</span>
            <button
              onClick={() => setShowNewPageModal(true)}
              className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:bg-slate-700 rounded transition-colors"
              title="New page"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" fill="currentColor" className="w-3 h-3">
                <path d="M6.75 2.75a.75.75 0 00-1.5 0v2.5h-2.5a.75.75 0 000 1.5h2.5v2.5a.75.75 0 001.5 0v-2.5h2.5a.75.75 0 000-1.5h-2.5v-2.5z" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto py-1 px-1">
            {pages.length === 0 ? (
              <div className="text-xs text-slate-600 text-center py-8 px-3">
                No pages yet.
                <br />
                <button
                  onClick={() => setShowNewPageModal(true)}
                  className="mt-2 text-cyan-500 hover:text-cyan-400"
                >
                  Create one
                </button>
              </div>
            ) : (
              pages.map((page) => <PageTreeItem key={page.id} page={page} />)
            )}
          </div>
        </aside>

        {/* Editor pane */}
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-950 min-w-0">
          {selectedPage ? (
            <textarea
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              className="flex-1 w-full bg-slate-950 text-slate-200 font-mono text-sm p-4 resize-none focus:outline-none leading-relaxed"
              placeholder={`# ${selectedPage.title}\n\nStart writing your documentation in Markdown/MDX...\n\n## Introduction\n\nYour content here.`}
              spellCheck={false}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-slate-700 mx-auto mb-3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
                <p className="text-slate-500 text-sm">Select a page to start editing</p>
              </div>
            </div>
          )}
        </div>

        {/* Preview pane */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-slate-900 border-l border-slate-700/50 min-w-0">
          <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-700/50 bg-slate-50 dark:bg-slate-900/80">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Preview</span>
          </div>
          <div
            className="flex-1 overflow-y-auto p-6 docs-content text-gray-900 dark:text-gray-100"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        </div>
      </div>

      {/* Version History Modal */}
      {showVersions && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-slate-700">
              <h3 className="font-semibold text-white">Version History</h3>
              <button
                onClick={() => setShowVersions(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            </div>
            <div className="p-2 max-h-80 overflow-y-auto">
              {versionsLoading ? (
                <div className="text-center py-8 text-slate-400 text-sm">Loading…</div>
              ) : versions.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-sm">No versions yet</div>
              ) : (
                versions.map((v) => (
                  <div key={v.id} className="flex items-center justify-between p-3 hover:bg-slate-700/50 rounded-lg">
                    <div>
                      <p className="text-sm text-white">
                        {new Date(v.createdAt).toLocaleString()}
                      </p>
                      {v.changeNote && (
                        <p className="text-xs text-slate-400 mt-0.5">{v.changeNote}</p>
                      )}
                    </div>
                    <button
                      onClick={() => void restoreVersion(v.id)}
                      className="text-xs text-cyan-400 hover:text-cyan-300 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 rounded-lg transition-colors"
                    >
                      Restore
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Page Modal */}
      {showNewPageModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-sm shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-slate-700">
              <h3 className="font-semibold text-white">New Page</h3>
              <button
                onClick={() => setShowNewPageModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="text-sm text-slate-300 block mb-1.5">Title</label>
                <input
                  type="text"
                  value={newPageTitle}
                  onChange={(e) => {
                    setNewPageTitle(e.target.value);
                    setNewPageSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
                  }}
                  placeholder="Getting Started"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-sm text-slate-300 block mb-1.5">Slug</label>
                <input
                  type="text"
                  value={newPageSlug}
                  onChange={(e) => setNewPageSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-/]/g, ""))}
                  placeholder="getting-started"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => { setShowNewPageModal(false); setNewPageTitle(""); setNewPageSlug(""); }}
                  className="flex-1 py-2 text-sm font-medium bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={() => void createPage()}
                  disabled={creating || !newPageTitle || !newPageSlug}
                  className="flex-1 py-2 text-sm font-medium bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-white rounded-lg"
                >
                  {creating ? "Creating…" : "Create"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
