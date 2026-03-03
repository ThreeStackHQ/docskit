export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@docskit/db";
import { docSites, workspaces } from "@docskit/db";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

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
  if (!workspace) return null;

  const [site] = await db
    .select()
    .from(docSites)
    .where(
      and(eq(docSites.id, siteId), eq(docSites.workspaceId, workspace.id))
    )
    .limit(1);
  return site ?? null;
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
  const site = await getSiteWithAuth(id, session.user.id);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  return NextResponse.json(site);
}

const updateSiteSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  slug: z
    .string()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  customDomain: z.string().optional(),
  theme: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const site = await getSiteWithAuth(id, session.user.id);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = updateSiteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.name) updates.name = parsed.data.name;
  if (parsed.data.slug) {
    // Check slug uniqueness
    const existing = await db
      .select({ id: docSites.id })
      .from(docSites)
      .where(eq(docSites.slug, parsed.data.slug))
      .limit(1);
    if (existing.length > 0 && existing[0]!.id !== id) {
      return NextResponse.json({ error: "Slug already taken" }, { status: 409 });
    }
    updates.slug = parsed.data.slug;
  }
  if (parsed.data.customDomain !== undefined)
    updates.customDomain = parsed.data.customDomain;

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(site);
  }

  const updated = await db
    .update(docSites)
    .set(updates)
    .where(eq(docSites.id, id))
    .returning();

  return NextResponse.json(updated[0]!);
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
  const site = await getSiteWithAuth(id, session.user.id);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  await db.delete(docSites).where(eq(docSites.id, id));
  return new NextResponse(null, { status: 204 });
}
