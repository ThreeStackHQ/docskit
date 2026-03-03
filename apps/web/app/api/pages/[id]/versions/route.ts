export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@docskit/db";
import { docPages, docSites, docVersions, workspaces } from "@docskit/db";
import { eq, and, desc } from "drizzle-orm";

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

export async function GET(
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

  const versions = await db
    .select()
    .from(docVersions)
    .where(eq(docVersions.pageId, id))
    .orderBy(desc(docVersions.createdAt));

  return NextResponse.json(versions);
}
