import { redirect, notFound } from "next/navigation";
import { db } from "@docskit/db";
import { docSites, docPages } from "@docskit/db";
import { eq, and, asc } from "drizzle-orm";

interface Props {
  params: Promise<{ siteSlug: string }>;
}

export default async function DocsSiteRootPage({ params }: Props) {
  const { siteSlug } = await params;

  const [site] = await db
    .select()
    .from(docSites)
    .where(eq(docSites.slug, siteSlug))
    .limit(1);

  if (!site) notFound();

  // Find first published page
  const [firstPage] = await db
    .select({ slug: docPages.slug })
    .from(docPages)
    .where(and(eq(docPages.siteId, site.id), eq(docPages.isPublished, true)))
    .orderBy(asc(docPages.order), asc(docPages.createdAt))
    .limit(1);

  if (!firstPage) {
    // No published pages yet
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{site.name}</h1>
          <p className="text-gray-500">No documentation published yet.</p>
        </div>
      </div>
    );
  }

  redirect(`/docs/${siteSlug}/${firstPage.slug}`);
}
