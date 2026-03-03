export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@docskit/db";
import { docSites, workspaces } from "@docskit/db";
import { eq, and } from "drizzle-orm";
import dns from "dns/promises";

const DOCSKIT_CNAME_TARGET = "docskit.threestack.io";

async function getSiteWithAuth(siteId: string, userId: string) {
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, userId))
    .limit(1);
  if (!ws) return null;

  const [site] = await db
    .select()
    .from(docSites)
    .where(and(eq(docSites.id, siteId), eq(docSites.workspaceId, ws.id)))
    .limit(1);
  return site ?? null;
}

export async function POST(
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

  if (!site.customDomain) {
    return NextResponse.json(
      { error: "No custom domain configured for this site" },
      { status: 400 }
    );
  }

  let verified = false;
  let message = "";

  try {
    const records = await dns.resolveCname(site.customDomain);
    verified = records.some(
      (r) => r === DOCSKIT_CNAME_TARGET || r === `${DOCSKIT_CNAME_TARGET}.`
    );
    message = verified
      ? "Domain verified successfully"
      : `CNAME does not point to ${DOCSKIT_CNAME_TARGET}. Found: ${records.join(", ")}`;
  } catch (err) {
    message = `DNS lookup failed: ${(err as Error).message}`;
    verified = false;
  }

  if (verified) {
    await db
      .update(docSites)
      .set({ customDomainVerified: true })
      .where(eq(docSites.id, id));
  }

  return NextResponse.json({ verified, message });
}
