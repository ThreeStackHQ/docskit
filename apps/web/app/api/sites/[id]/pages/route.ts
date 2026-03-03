export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@docskit/db";
import { docSites, docPages, workspaces, subscriptions } from "@docskit/db";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { getLimits } from "@/lib/tier";

async function getWorkspace(userId: string) {
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, userId))
    .limit(1);
  return ws ?? null;
}

async function getSiteWithAuth(siteId: string, userId: string) {
  const workspace = await getWorkspace(userId);
  if (!workspace) return { site: null, workspace: null };

  const [site] = await db
    .select()
    .from(docSites)
    .where(
      and(eq(docSites.id, siteId), eq(docSites.workspaceId, workspace.id))
    )
    .limit(1);
  return { site: site ?? null, workspace };
}

type PageNode = {
  id: string;
  siteId: string;
  parentId: string | null;
  title: string;
  slug: string;
  content: string;
  isPublished: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  children: PageNode[];
};

function buildTree(pages: Omit<PageNode, "children">[]): PageNode[] {
  const map = new Map<string, PageNode>();
  const roots: PageNode[] = [];

  for (const page of pages) {
    map.set(page.id, { ...page, children: [] });
  }

  for (const page of pages) {
    const node = map.get(page.id)!;
    if (page.parentId && map.has(page.parentId)) {
      map.get(page.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots.sort((a, b) => a.order - b.order);
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { site } = await getSiteWithAuth(id, session.user.id);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  const pages = await db
    .select()
    .from(docPages)
    .where(eq(docPages.siteId, id));

  const tree = buildTree(pages);
  return NextResponse.json(tree);
}

const createPageSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z
    .string()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9-/]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  parentId: z.string().optional().nullable(),
  order: z.number().int().optional().default(0),
  content: z.string().optional().default(""),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { site, workspace } = await getSiteWithAuth(id, session.user.id);
  if (!site || !workspace) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = createPageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Plan enforcement for pages
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.workspaceId, workspace.id))
    .limit(1);
  const plan = sub?.plan ?? workspace.plan;
  const planLimits = getLimits(plan);

  if (planLimits.pages !== -1) {
    const existingPages = await db
      .select({ id: docPages.id })
      .from(docPages)
      .where(eq(docPages.siteId, id));
    if (existingPages.length >= planLimits.pages) {
      return NextResponse.json(
        { error: "Page limit reached. Upgrade your plan." },
        { status: 403 }
      );
    }
  }

  // Check slug uniqueness within site
  const existing = await db
    .select({ id: docPages.id })
    .from(docPages)
    .where(and(eq(docPages.siteId, id), eq(docPages.slug, parsed.data.slug)))
    .limit(1);
  if (existing.length > 0) {
    return NextResponse.json(
      { error: "Slug already exists in this site" },
      { status: 409 }
    );
  }

  const now = new Date();
  const page = await db
    .insert(docPages)
    .values({
      id: nanoid(),
      siteId: id,
      parentId: parsed.data.parentId ?? null,
      title: parsed.data.title,
      slug: parsed.data.slug,
      content: parsed.data.content,
      order: parsed.data.order,
      isPublished: false,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return NextResponse.json(page[0]!, { status: 201 });
}
