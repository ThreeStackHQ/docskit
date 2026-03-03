import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@docskit/db";
import { docSites, docPages, workspaces } from "@docskit/db";
import { eq, count } from "drizzle-orm";

export const metadata: Metadata = { title: "Sites" };
export const dynamic = "force-dynamic";

interface SiteWithCount {
  id: string;
  name: string;
  slug: string;
  customDomain: string | null;
  customDomainVerified: boolean;
  createdAt: Date;
  pageCount: number;
}

export default async function SitesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, session.user.id))
    .limit(1);

  if (!ws) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-400">Setting up your workspace…</p>
      </div>
    );
  }

  const sites = await db
    .select()
    .from(docSites)
    .where(eq(docSites.workspaceId, ws.id));

  // Get page counts
  const sitesWithCount: SiteWithCount[] = await Promise.all(
    sites.map(async (site) => {
      const result = await db
        .select({ value: count() })
        .from(docPages)
        .where(eq(docPages.siteId, site.id));
      return { ...site, pageCount: result[0]?.value ?? 0 };
    })
  );

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Your Sites</h1>
          <p className="text-slate-400 text-sm mt-1">
            {sitesWithCount.length === 0
              ? "Create your first documentation site"
              : `${sitesWithCount.length} site${sitesWithCount.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <CreateSiteButton />
      </div>

      {sitesWithCount.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sitesWithCount.map((site) => (
            <SiteCard key={site.id} site={site} />
          ))}
        </div>
      )}
    </div>
  );
}

function CreateSiteButton() {
  return (
    <Link
      href="/dashboard/sites/new"
      className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-white text-sm font-medium rounded-lg transition-colors"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
        <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
      </svg>
      New Site
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-cyan-400">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-white mb-2">Create your first site</h2>
      <p className="text-slate-400 text-sm max-w-sm mb-6">
        Set up a documentation site for your product in minutes. Add pages, connect a custom domain, and ship.
      </p>
      <Link
        href="/dashboard/sites/new"
        className="flex items-center gap-2 px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-white text-sm font-medium rounded-lg transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
          <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
        </svg>
        Create Site
      </Link>
    </div>
  );
}

function SiteCard({ site }: { site: SiteWithCount }) {
  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 hover:border-cyan-500/40 hover:bg-slate-800 transition-all group">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
          {site.name.charAt(0).toUpperCase()}
        </div>
        <span className="text-xs text-slate-500 bg-slate-700/50 px-2 py-1 rounded-full">
          {site.pageCount} page{site.pageCount !== 1 ? "s" : ""}
        </span>
      </div>

      <h3 className="text-white font-semibold text-sm mb-1 truncate">{site.name}</h3>
      <p className="text-slate-500 text-xs mb-3 truncate">
        docskit.threestack.io/docs/{site.slug}
      </p>

      {site.customDomain && (
        <div className="flex items-center gap-1.5 mb-3">
          <span className={`w-1.5 h-1.5 rounded-full ${site.customDomainVerified ? "bg-green-400" : "bg-amber-400"}`} />
          <span className="text-xs text-slate-400 truncate">{site.customDomain}</span>
        </div>
      )}

      <div className="flex gap-2 pt-3 border-t border-slate-700/50">
        <Link
          href={`/dashboard/sites/${site.id}/editor`}
          className="flex-1 text-center py-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 rounded-md transition-colors"
        >
          Edit
        </Link>
        <Link
          href={`/docs/${site.slug}`}
          className="flex-1 text-center py-1.5 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-md transition-colors"
          target="_blank"
        >
          View
        </Link>
      </div>
    </div>
  );
}
