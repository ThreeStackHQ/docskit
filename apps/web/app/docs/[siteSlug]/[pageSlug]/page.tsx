import { notFound } from "next/navigation";
import { db } from "@docskit/db";
import { docSites, docPages } from "@docskit/db";
import { eq, and, asc } from "drizzle-orm";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ siteSlug: string; pageSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { siteSlug, pageSlug } = await params;

  const [site] = await db
    .select({ name: docSites.name })
    .from(docSites)
    .where(eq(docSites.slug, siteSlug))
    .limit(1);

  if (!site) return {};

  const [page] = await db
    .select({ title: docPages.title })
    .from(docPages)
    .innerJoin(docSites, eq(docPages.siteId, docSites.id))
    .where(
      and(eq(docSites.slug, siteSlug), eq(docPages.slug, pageSlug))
    )
    .limit(1);

  return {
    title: page ? `${page.title} — ${site.name}` : site.name,
  };
}

/**
 * Public documentation page viewer.
 * Accessible at: https://docskit.threestack.io/docs/[siteSlug]/[pageSlug]
 */
export default async function PublicPageView({ params }: Props) {
  const { siteSlug, pageSlug } = await params;

  const [site] = await db
    .select()
    .from(docSites)
    .where(eq(docSites.slug, siteSlug))
    .limit(1);

  if (!site) notFound();

  const [page] = await db
    .select()
    .from(docPages)
    .where(
      and(
        eq(docPages.siteId, site!.id),
        eq(docPages.slug, pageSlug),
        eq(docPages.isPublished, true)
      )
    )
    .limit(1);

  if (!page) notFound();

  const allPages = await db
    .select({
      id: docPages.id,
      title: docPages.title,
      slug: docPages.slug,
      order: docPages.order,
    })
    .from(docPages)
    .where(and(eq(docPages.siteId, site!.id), eq(docPages.isPublished, true)))
    .orderBy(asc(docPages.order));

  return (
    <div className="flex min-h-screen">
      {/* Sidebar navigation */}
      <aside className="w-64 border-r bg-gray-50 p-4 flex-shrink-0">
        <h2 className="font-semibold text-lg mb-4">
          <a href={`/docs/${siteSlug}`} className="hover:underline">
            {site!.name}
          </a>
        </h2>
        <nav className="space-y-1">
          {allPages.map((p) => (
            <a
              key={p.id}
              href={`/docs/${siteSlug}/${p.slug}`}
              className={`block px-3 py-2 rounded-md text-sm ${
                p.slug === pageSlug
                  ? "bg-green-100 text-green-800 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {p.title}
            </a>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 max-w-3xl">
        <h1 className="text-3xl font-bold mb-6">{page.title}</h1>
        {/* MDX content rendered as pre-formatted — Sprint 2 will add full MDX rendering */}
        <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans leading-relaxed">
          {page.content}
        </pre>
      </main>
    </div>
  );
}
