export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@docskit/db";
import { docPages, docSites, docVersions, workspaces } from "@docskit/db";
import { eq, and, asc } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { triggerEmbedding } from "@/lib/embeddings";

async function getPageWithAuth(pageId: string, userId: string) {
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, userId))
    .limit(1);
  if (!ws) return null;

  const [page] = await db
    .select({
      page: docPages,
      siteWorkspaceId: docSites.workspaceId,
    })
    .from(docPages)
    .innerJoin(docSites, eq(docPages.siteId, docSites.id))
    .where(
      and(eq(docPages.id, pageId), eq(docSites.workspaceId, ws.id))
    )
    .limit(1);

  return page?.page ?? null;
}

const updatePageSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z
    .string()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9-/]+$/)
    .optional(),
  content: z.string().optional(),
  isPublished: z.boolean().optional(),
  order: z.number().int().optional(),
  parentId: z.string().nullable().optional(),
  changeNote: z.string().optional(),
});

const MAX_VERSIONS = 50;

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const page = await getPageWithAuth(id, session.user.id);
  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = updatePageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // If content is being changed, save a version first
  if (parsed.data.content !== undefined && parsed.data.content !== page.content) {
    // Insert version
    await db.insert(docVersions).values({
      id: nanoid(),
      pageId: id,
      content: page.content,
      changeNote: parsed.data.changeNote ?? null,
      createdBy: session.user.id,
      createdAt: new Date(),
    });

    // Keep max 50 versions — delete oldest if needed
    const allVersions = await db
      .select({ id: docVersions.id, createdAt: docVersions.createdAt })
      .from(docVersions)
      .where(eq(docVersions.pageId, id))
      .orderBy(asc(docVersions.createdAt));

    if (allVersions.length > MAX_VERSIONS) {
      const toDelete = allVersions.slice(0, allVersions.length - MAX_VERSIONS);
      for (const v of toDelete) {
        await db.delete(docVersions).where(eq(docVersions.id, v.id));
      }
    }
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (parsed.data.title !== undefined) updates.title = parsed.data.title;
  if (parsed.data.slug !== undefined) updates.slug = parsed.data.slug;
  if (parsed.data.content !== undefined) updates.content = parsed.data.content;
  if (parsed.data.isPublished !== undefined)
    updates.isPublished = parsed.data.isPublished;
  if (parsed.data.order !== undefined) updates.order = parsed.data.order;
  if ("parentId" in parsed.data) updates.parentId = parsed.data.parentId;

  const updated = await db
    .update(docPages)
    .set(updates)
    .where(eq(docPages.id, id))
    .returning();

  const updatedPage = updated[0]!;

  // Trigger embedding generation when page is published
  if (updatedPage.isPublished) {
    triggerEmbedding(id, updatedPage.content);
  }

  return NextResponse.json(updatedPage);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const page = await getPageWithAuth(id, session.user.id);
  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  await db.delete(docPages).where(eq(docPages.id, id));
  return new NextResponse(null, { status: 204 });
}
