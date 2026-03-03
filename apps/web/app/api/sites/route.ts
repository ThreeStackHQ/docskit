export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@docskit/db";
import { docSites, workspaces, subscriptions } from "@docskit/db";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { getLimits } from "@/lib/tier";

const createSiteSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z
    .string()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  theme: z.string().optional().default("default"),
});

async function getWorkspace(userId: string) {
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, userId))
    .limit(1);
  return ws ?? null;
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  const sites = await db
    .select()
    .from(docSites)
    .where(eq(docSites.workspaceId, workspace.id));

  return NextResponse.json(sites);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = createSiteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Plan enforcement
  const limits = getLimits(workspace.plan);
  if (limits.sites !== -1) {
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.workspaceId, workspace.id))
      .limit(1);
    const plan = sub?.plan ?? workspace.plan;
    const planLimits = getLimits(plan);
    if (planLimits.sites !== -1) {
      const existingSites = await db
        .select({ id: docSites.id })
        .from(docSites)
        .where(eq(docSites.workspaceId, workspace.id));
      if (existingSites.length >= planLimits.sites) {
        return NextResponse.json(
          {
            error: `Plan limit reached. Upgrade to create more sites.`,
          },
          { status: 403 }
        );
      }
    }
  }

  // Check slug uniqueness
  const existing = await db
    .select({ id: docSites.id })
    .from(docSites)
    .where(eq(docSites.slug, parsed.data.slug))
    .limit(1);
  if (existing.length > 0) {
    return NextResponse.json(
      { error: "Slug already taken" },
      { status: 409 }
    );
  }

  const site = await db
    .insert(docSites)
    .values({
      id: nanoid(),
      workspaceId: workspace.id,
      name: parsed.data.name,
      slug: parsed.data.slug,
    })
    .returning();

  return NextResponse.json(site[0]!, { status: 201 });
}
