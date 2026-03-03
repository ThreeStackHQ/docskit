import { notFound } from "next/navigation";
import { db } from "@docskit/db";
import { docSites, docPages } from "@docskit/db";
import { eq, and, asc } from "drizzle-orm";
import { DocsLayout } from "../[siteSlug]/[pageSlug]/DocsLayout";
import matter from "gray-matter";

interface Props {
  searchParams: Promise<{ domain?: string; path?: string }>;
}

type NavNode = {
  id: string;
  title: string;
  slug: string;
  parentId: string | null;
  order: number;
  isPublished: boolean;
  children: NavNode[];
};

function buildNav(pages: Omit<NavNode, "children">[]): NavNode[] {
  const map = new Map<string, NavNode>();
  const roots: NavNode[] = [];
  for (const p of pages) map.set(p.id, { ...p, children: [] });
  for (const p of pages) {
    const node = map.get(p.id)!;
    if (p.parentId && map.has(p.parentId)) map.get(p.parentId)!.children.push(node);
    else roots.push(node);
  }
  return roots.sort((a, b) => a.order - b.order);
}

export default async function PublicDocsPage({ searchParams }: Props) {
  const { domain, path } = await searchParams;
  if (!domain) notFound();

  const [site] = await db
    .select()
    .from(docSites)
    .where(eq(docSites.customDomain, domain))
    .limit(1);

  if (!site) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center max-w-md px-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Site Not Found</h1>
          <p className="text-gray-500">
            No documentation site is configured for <strong>{domain}</strong>.
          </p>
          <p className="text-sm text-gray-400 mt-2">
            If you own this domain, log in to DocsKit and connect it in your site settings.
          </p>
        </div>
      </div>
    );
  }

  // Resolve page slug from path
  const requestPath = path ?? "/";
  const pageSlug = requestPath.replace(/^\//, "") || undefined;

  // Get all published pages
  const allPages = await db
    .select({
      id: docPages.id,
      title: docPages.title,
      slug: docPages.slug,
      parentId: docPages.parentId,
      order: docPages.order,
      isPublished: docPages.isPublished,
    })
    .from(docPages)
    .where(and(eq(docPages.siteId, site.id), eq(docPages.isPublished, true)))
    .orderBy(asc(docPages.order), asc(docPages.createdAt));

  // Find target page
  let targetPage = pageSlug
    ? allPages.find((p) => p.slug === pageSlug)
    : allPages[0];

  if (!targetPage) {
    targetPage = allPages[0];
    if (!targetPage) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">{site.name}</h1>
            <p className="text-gray-500">No documentation published yet.</p>
          </div>
        </div>
      );
    }
  }

  // Load full page content
  const [fullPage] = await db
    .select()
    .from(docPages)
    .where(eq(docPages.id, targetPage.id))
    .limit(1);

  if (!fullPage) notFound();

  let pageContent = fullPage.content;
  let pageTitle = fullPage.title;
  try {
    const { data, content } = matter(fullPage.content);
    pageContent = content;
    pageTitle = (data.title as string | undefined) ?? fullPage.title;
  } catch {
    // use raw
  }

  const navTree = buildNav(allPages);
  const flatPages = allPages;
  const currentIndex = flatPages.findIndex((p) => p.id === targetPage!.id);
  const prevPage = currentIndex > 0 ? flatPages[currentIndex - 1] : null;
  const nextPage = currentIndex < flatPages.length - 1 ? flatPages[currentIndex + 1] : null;

  return (
    <DocsLayout
      site={{ id: site.id, name: site.name, slug: site.slug }}
      navTree={navTree}
      currentSlug={targetPage.slug}
      page={{ id: fullPage.id, title: pageTitle, content: pageContent }}
      prevPage={prevPage ? { title: prevPage.title, slug: prevPage.slug } : null}
      nextPage={nextPage ? { title: nextPage.title, slug: nextPage.slug } : null}
      siteSlug={site.slug}
    />
  );
}
