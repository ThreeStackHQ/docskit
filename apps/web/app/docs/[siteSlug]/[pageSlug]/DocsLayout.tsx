"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { marked } from "marked";

interface NavPage {
  id: string;
  title: string;
  slug: string;
  parentId: string | null;
  order: number;
  isPublished: boolean;
  children: NavPage[];
}

interface Site {
  id: string;
  name: string;
  slug: string;
}

interface DocsLayoutProps {
  site: Site;
  navTree: NavPage[];
  currentSlug: string;
  page: { id: string; title: string; content: string };
  prevPage: { title: string; slug: string } | null;
  nextPage: { title: string; slug: string } | null;
  siteSlug: string;
}

interface SearchResult {
  pageId: string;
  title: string;
  slug: string;
  snippet: string;
}

export function DocsLayout({
  site,
  navTree,
  currentSlug,
  page,
  prevPage,
  nextPage,
  siteSlug,
}: DocsLayoutProps) {
  const [isDark, setIsDark] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    const stored = localStorage.getItem("docskit-theme");
    const dark = stored ? stored === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem("docskit-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setSearchResults([]); return; }
    setSearching(true);
    try {
      const res = await fetch(`/api/search?siteId=${site.id}&q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json() as SearchResult[];
        setSearchResults(data);
      }
    } finally {
      setSearching(false);
    }
  }, [site.id]);

  useEffect(() => {
    const timer = setTimeout(() => { void doSearch(searchQuery); }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery, doSearch]);

  const contentHtml = marked.parse(page.content) as string;

  // Enhanced marked: add copy buttons to code blocks
  const enhancedHtml = contentHtml.replace(
    /<pre><code([^>]*)>([\s\S]*?)<\/code><\/pre>/g,
    (_, attrs: string, code: string) => {
      const id = Math.random().toString(36).slice(2);
      const plain = code.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
      return `<div class="code-block-wrapper relative"><pre><code${attrs}>${code}</code></pre><button onclick="(function(){navigator.clipboard.writeText(\`${plain.replace(/`/g, "\\`")}\`);var b=document.getElementById('cb-${id}');b.textContent='Copied!';setTimeout(function(){b.textContent='Copy'},2000)})()" id="cb-${id}" class="copy-btn">Copy</button></div>`;
    }
  );

  const NavItem = ({ page: navPage, depth = 0 }: { page: NavPage; depth?: number }) => {
    const isActive = navPage.slug === currentSlug;
    const [collapsed, setCollapsed] = useState(false);
    const hasChildren = navPage.children && navPage.children.length > 0;

    return (
      <li>
        <div
          className="flex items-center group"
          style={{ paddingLeft: `${depth * 12}px` }}
        >
          {hasChildren && (
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="w-4 h-4 mr-1 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 flex-shrink-0"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 12 12"
                fill="currentColor"
                className={`w-3 h-3 transition-transform ${collapsed ? "" : "rotate-90"}`}
              >
                <path d="M4.5 2.5L7.5 6l-3 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          <Link
            href={`/docs/${siteSlug}/${navPage.slug}`}
            className={`flex-1 py-1.5 px-2 text-sm rounded-md transition-colors ${
              isActive
                ? "bg-cyan-50 dark:bg-cyan-900/20 text-cyan-600 dark:text-cyan-400 font-medium"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-slate-800"
            }`}
            onClick={() => setMobileNavOpen(false)}
          >
            {navPage.title}
          </Link>
        </div>
        {!collapsed && hasChildren && (
          <ul className="mt-0.5 space-y-0.5">
            {navPage.children.map((child) => (
              <NavItem key={child.id} page={child} depth={depth + 1} />
            ))}
          </ul>
        )}
      </li>
    );
  };

  const Sidebar = () => (
    <nav className="py-6 px-4">
      <div className="mb-6">
        <Link href={`/docs/${siteSlug}`} className="flex items-center gap-2 group">
          <div className="w-6 h-6 bg-cyan-500 rounded flex items-center justify-center text-white flex-shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
              <path d="M7.5 2.25A2.25 2.25 0 015.25 4.5v.75H4.5A2.25 2.25 0 002.25 7.5v4.5A2.25 2.25 0 004.5 14.25h7a2.25 2.25 0 002.25-2.25V7.5a2.25 2.25 0 00-2.25-2.25h-.75V4.5A2.25 2.25 0 008.5 2.25h-1z" />
            </svg>
          </div>
          <span className="font-bold text-gray-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
            {site.name}
          </span>
        </Link>
      </div>

      {/* Search */}
      <div className="mb-5 relative">
        <div className="relative">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-4 h-4 absolute left-2.5 top-2.5 text-gray-400"
          >
            <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
            placeholder="Search docs…"
            className="w-full pl-8 pr-3 py-2 text-sm bg-gray-100 dark:bg-slate-800 border border-transparent focus:border-cyan-500 dark:focus:border-cyan-500 text-gray-700 dark:text-gray-300 placeholder-gray-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-colors"
          />
          {searching && (
            <div className="absolute right-2.5 top-2.5 w-4 h-4 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          )}
        </div>

        {searchOpen && searchResults.length > 0 && (
          <div className="absolute top-full mt-1 left-0 right-0 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg z-10 overflow-hidden max-h-60 overflow-y-auto">
            {searchResults.map((r) => (
              <Link
                key={r.pageId}
                href={`/docs/${siteSlug}/${r.slug}`}
                className="block px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
              >
                <p className="text-sm font-medium text-gray-900 dark:text-white">{r.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{r.snippet}</p>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Nav tree */}
      <ul className="space-y-0.5">
        {navTree.map((p) => (
          <NavItem key={p.id} page={p} />
        ))}
      </ul>
    </nav>
  );

  return (
    <div className={`min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100`}>
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-gray-950/95 backdrop-blur border-b border-gray-200 dark:border-slate-800">
        <div className="max-w-screen-xl mx-auto px-4 h-14 flex items-center gap-3">
          {/* Mobile menu */}
          <button
            onClick={() => setMobileNavOpen(true)}
            className="lg:hidden p-1.5 rounded-md text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>

          <Link href={`/docs/${siteSlug}`} className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
            <div className="w-5 h-5 bg-cyan-500 rounded flex-shrink-0" />
            {site.name}
          </Link>

          <div className="flex-1" />

          {/* Back to dashboard */}
          <Link
            href="/dashboard"
            className="hidden sm:flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
              <path d="M6.194 1.307a.75.75 0 00-.815 1.248l4.247 2.774L5.37 8.104a.75.75 0 00.815 1.248l5.25-3.44a.75.75 0 000-1.248L6.194 1.307z" />
            </svg>
            Dashboard
          </Link>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-md text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isDark ? (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zM10 15a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 15zM10 7a3 3 0 100 6 3 3 0 000-6zM15.657 5.404a.75.75 0 10-1.06-1.06l-1.061 1.06a.75.75 0 001.06 1.06l1.06-1.06zM6.464 14.596a.75.75 0 10-1.06-1.06l-1.06 1.06a.75.75 0 001.06 1.06l1.06-1.06zM18 10a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 0118 10zM5 10a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 015 10zM14.596 15.657a.75.75 0 001.06-1.06l-1.06-1.061a.75.75 0 10-1.06 1.06l1.06 1.06zM5.404 6.464a.75.75 0 001.06-1.06l-1.06-1.06a.75.75 0 10-1.06 1.06l1.06 1.06z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M7.455 2.004a.75.75 0 01.26.77 7 7 0 009.958 7.967.75.75 0 011.067.853A8.5 8.5 0 116.647 1.921a.75.75 0 01.808.083z" clipRule="evenodd" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Mobile nav overlay */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <div
        className={`fixed inset-y-0 left-0 w-72 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 z-50 overflow-y-auto transform transition-transform duration-200 lg:hidden ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar />
      </div>

      <div className="max-w-screen-xl mx-auto flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block w-64 xl:w-72 flex-shrink-0 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto border-r border-gray-200 dark:border-slate-800">
          <Sidebar />
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 py-8 px-6 lg:px-8 xl:px-12">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-1.5 text-sm text-gray-500 mb-6">
            <Link href={`/docs/${siteSlug}`} className="hover:text-gray-900 dark:hover:text-white transition-colors">
              {site.name}
            </Link>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" fill="currentColor" className="w-3 h-3">
              <path d="M4.5 2.5L7.5 6l-3 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-gray-900 dark:text-white font-medium">{page.title}</span>
          </nav>

          {/* Page title */}
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">{page.title}</h1>

          {/* Content */}
          <div
            className="docs-content"
            dangerouslySetInnerHTML={{ __html: enhancedHtml }}
          />

          {/* Prev/Next */}
          {(prevPage || nextPage) && (
            <div className="mt-12 pt-8 border-t border-gray-200 dark:border-slate-800 grid grid-cols-2 gap-4">
              {prevPage ? (
                <Link
                  href={`/docs/${siteSlug}/${prevPage.slug}`}
                  className="flex flex-col items-start p-4 bg-gray-50 dark:bg-slate-800/50 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-colors group"
                >
                  <span className="text-xs text-gray-400 dark:text-gray-500 mb-1 flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3 rotate-180">
                      <path fillRule="evenodd" d="M6.22 4.22a.75.75 0 011.06 0l3.25 3.25a.75.75 0 010 1.06l-3.25 3.25a.75.75 0 01-1.06-1.06L8.94 8 6.22 5.28a.75.75 0 010-1.06z" clipRule="evenodd" />
                    </svg>
                    Previous
                  </span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                    {prevPage.title}
                  </span>
                </Link>
              ) : <div />}

              {nextPage ? (
                <Link
                  href={`/docs/${siteSlug}/${nextPage.slug}`}
                  className="flex flex-col items-end p-4 bg-gray-50 dark:bg-slate-800/50 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-colors group text-right"
                >
                  <span className="text-xs text-gray-400 dark:text-gray-500 mb-1 flex items-center gap-1">
                    Next
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3">
                      <path fillRule="evenodd" d="M6.22 4.22a.75.75 0 011.06 0l3.25 3.25a.75.75 0 010 1.06l-3.25 3.25a.75.75 0 01-1.06-1.06L8.94 8 6.22 5.28a.75.75 0 010-1.06z" clipRule="evenodd" />
                    </svg>
                  </span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                    {nextPage.title}
                  </span>
                </Link>
              ) : <div />}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
