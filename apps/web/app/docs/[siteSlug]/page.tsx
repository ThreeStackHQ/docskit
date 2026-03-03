import { notFound } from "next/navigation";
import { db } from "@docskit/db";
import { docSites, docPages } from "@docskit/db";
import { eq, and, asc } from "drizzle-orm";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ siteSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { siteSlug } = await params;
  const [site] = await db
    .select({ name: docSites.name })
    .from(docSites)
    .where(eq(docSites.slug, siteSlug))
    .limit(1);

  return {
    title: site?.name ?? "Documentation",
  };
}

/**
 * Public documentation site index page.
 * Accessible at: https://docskit.threestack.io/docs/[siteSlug]
 * FLOW-001: signup → create workspace → create doc site → add page → publish → view here
 */
export default async function PublicSitePage({ params }: Props) {
  const { siteSlug } = await params;

  const [site] = await db
    .select()
    .from(docSites)
    .where(eq(docSites.slug, siteSlug))
    .limit(1);

  if (!site) {
    notFound();
  }

  const pages = await db
    .select({
      id: docPages.id,
      title: docPages.title,
      slug: docPages.slug,
      parentId: docPages.parentId,
      order: docPages.order,
      content: docPages.content,
    })
    .from(docPages)
    .where(and(eq(docPages.siteId, site.id), eq(docPages.isPublished, true)))
    .orderBy(asc(docPages.order));

  if (pages.length === 0) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">{site.name}</h1>
        <p className="text-gray-500">No published pages yet.</p>
      </div>
    );
  }

  // Show first page content by default
  const firstPage = pages[0]!;

  return (
    <div className="flex min-h-screen">
      {/* Sidebar navigation */}
      <aside className="w-64 border-r bg-gray-50 p-4 flex-shrink-0">
        <h2 className="font-semibold text-lg mb-4">{site.name}</h2>
        <nav className="space-y-1">
          {pages.map((page) => (
            <a
              key={page.id}
              href={`/docs/${siteSlug}/${page.slug}`}
              className="block px-3 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-100"
            >
              {page.title}
            </a>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 max-w-3xl">
        <h1 className="text-3xl font-bold mb-6">{firstPage.title}</h1>
        {/* MDX content rendered as pre-formatted for now — Sprint 2 will add full MDX rendering */}
        <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans leading-relaxed">
          {firstPage.content}
        </pre>
      </main>
    </div>
  );
}
