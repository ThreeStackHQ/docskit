import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@docskit/db";
import { docSites, docPages } from "@docskit/db";
import { eq, and, asc } from "drizzle-orm";
import { DocsLayout } from "./DocsLayout";
import matter from "gray-matter";

interface Props {
  params: Promise<{ siteSlug: string; pageSlug: string }>;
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

  for (const p of pages) {
    map.set(p.id, { ...p, children: [] });
  }
  for (const p of pages) {
    const node = map.get(p.id)!;
    if (p.parentId && map.has(p.parentId)) {
      map.get(p.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots.sort((a, b) => a.order - b.order);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { siteSlug, pageSlug } = await params;

  const [site] = await db
    .select()
    .from(docSites)
    .where(eq(docSites.slug, siteSlug))
    .limit(1);

  if (!site) return { title: "Not Found" };

  const [page] = await db
    .select({ title: docPages.title, content: docPages.content })
    .from(docPages)
    .where(and(eq(docPages.siteId, site.id), eq(docPages.slug, pageSlug), eq(docPages.isPublished, true)))
    .limit(1);

  if (!page) return { title: site.name };

  let description = "";
  try {
    const { data, content } = matter(page.content);
    description = (data.description as string | undefined) ?? content.slice(0, 160).replace(/[#*`]/g, "").trim();
  } catch {
    description = page.content.slice(0, 160);
  }

  return {
    title: `${page.title} — ${site.name}`,
    description,
    openGraph: {
      title: `${page.title} — ${site.name}`,
      description,
      type: "article",
    },
    twitter: {
      card: "summary",
      title: `${page.title} — ${site.name}`,
      description,
    },
  };
}

export default async function DocsPage({ params }: Props) {
  const { siteSlug, pageSlug } = await params;

  const [site] = await db
    .select()
    .from(docSites)
    .where(eq(docSites.slug, siteSlug))
    .limit(1);

  if (!site) notFound();

  // Get all published pages for nav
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

  const navTree = buildNav(allPages);

  // Get current page
  const [page] = await db
    .select()
    .from(docPages)
    .where(and(eq(docPages.siteId, site.id), eq(docPages.slug, pageSlug), eq(docPages.isPublished, true)))
    .limit(1);

  if (!page) notFound();

  // Prev/Next
  const flatPages = allPages;
  const currentIndex = flatPages.findIndex((p) => p.slug === pageSlug);
  const prevPage = currentIndex > 0 ? flatPages[currentIndex - 1] : null;
  const nextPage = currentIndex < flatPages.length - 1 ? flatPages[currentIndex + 1] : null;

  // Parse frontmatter
  let pageContent = page.content;
  let frontmatter: Record<string, unknown> = {};
  try {
    const parsed = matter(page.content);
    pageContent = parsed.content;
    frontmatter = parsed.data;
  } catch {
    // use raw content
  }

  return (
    <DocsLayout
      site={{ id: site.id, name: site.name, slug: site.slug }}
      navTree={navTree}
      currentSlug={pageSlug}
      page={{
        id: page.id,
        title: (frontmatter.title as string | undefined) ?? page.title,
        content: pageContent,
      }}
      prevPage={prevPage ? { title: prevPage.title, slug: prevPage.slug } : null}
      nextPage={nextPage ? { title: nextPage.title, slug: nextPage.slug } : null}
      siteSlug={siteSlug}
    />
  );
}
