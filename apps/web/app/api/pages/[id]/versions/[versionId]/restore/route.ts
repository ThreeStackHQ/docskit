export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@docskit/db";
import { docPages, docSites, docVersions, workspaces } from "@docskit/db";
import { eq, and, asc } from "drizzle-orm";
import { nanoid } from "nanoid";

const MAX_VERSIONS = 50;

async function getPageWithAuth(pageId: string, userId: string) {
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, userId))
    .limit(1);
  if (!ws) return null;

  const [result] = await db
    .select({ page: docPages })
    .from(docPages)
    .innerJoin(docSites, eq(docPages.siteId, docSites.id))
    .where(
      and(eq(docPages.id, pageId), eq(docSites.workspaceId, ws.id))
    )
    .limit(1);

  return result?.page ?? null;
}

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; versionId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, versionId } = await params;
  const page = await getPageWithAuth(id, session.user.id);
  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  const [version] = await db
    .select()
    .from(docVersions)
    .where(and(eq(docVersions.id, versionId), eq(docVersions.pageId, id)))
    .limit(1);

  if (!version) {
    return NextResponse.json({ error: "Version not found" }, { status: 404 });
  }

  // Save current content as a version before restoring
  await db.insert(docVersions).values({
    id: nanoid(),
    pageId: id,
    content: page.content,
    changeNote: "Before restore",
    createdBy: session.user.id,
    createdAt: new Date(),
  });

  // Prune old versions
  const allVersions = await db
    .select({ id: docVersions.id })
    .from(docVersions)
    .where(eq(docVersions.pageId, id))
    .orderBy(asc(docVersions.createdAt));

  if (allVersions.length > MAX_VERSIONS) {
    const toDelete = allVersions.slice(0, allVersions.length - MAX_VERSIONS);
    for (const v of toDelete) {
      await db.delete(docVersions).where(eq(docVersions.id, v.id));
    }
  }

  // Restore content
  const updated = await db
    .update(docPages)
    .set({ content: version.content, updatedAt: new Date() })
    .where(eq(docPages.id, id))
    .returning();

  return NextResponse.json(updated[0]!);
}
