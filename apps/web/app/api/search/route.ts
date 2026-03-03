export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@docskit/db";
import { aiEmbeddings, docPages } from "@docskit/db";
import { eq, and, inArray, sql } from "drizzle-orm";
import { getOpenAI } from "@/lib/openai";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

// CORS headers for public search API — allows doc sites on custom domains to call this
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(req: NextRequest) {
  // SEC-001 / SEC-013: Rate limit — 20 searches per minute per IP
  const ip = getClientIp(req);
  const rl = rateLimit(`search:${ip}`, { limit: 20, windowMs: 60_000 });
  if (!rl.ok) {
    return rateLimitResponse(rl.retryAfter);
  }

  const { searchParams } = req.nextUrl;
  const siteId = searchParams.get("siteId");
  const q = searchParams.get("q");

  if (!siteId || !q) {
    return NextResponse.json(
      { error: "siteId and q are required" },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  // Limit query length to prevent abuse
  if (q.length > 500) {
    return NextResponse.json(
      { error: "Query too long (max 500 characters)" },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  // SEC-009: OpenAI client is server-side only — API key never sent to browser
  const ai = getOpenAI();
  const embeddingResponse = await ai.embeddings.create({
    model: "text-embedding-3-small",
    input: q,
  });
  const queryEmbedding = embeddingResponse.data[0]!.embedding;
  const vectorStr = `[${queryEmbedding.join(",")}]`;

  // Get published pages for this site using parameterized queries (Drizzle)
  const publishedPages = await db
    .select({ id: docPages.id })
    .from(docPages)
    .where(and(eq(docPages.siteId, siteId), eq(docPages.isPublished, true)));

  const pageIds = publishedPages.map((p) => p.id);
  if (pageIds.length === 0) {
    return NextResponse.json([], { headers: CORS_HEADERS });
  }

  // SEC-012: Use inArray() instead of sql.raw() to prevent SQL injection
  // Cosine similarity search using pgvector — parameterised via Drizzle sql tag
  const results = await db
    .select({
      id: aiEmbeddings.id,
      pageId: aiEmbeddings.pageId,
      content: aiEmbeddings.content,
      distance: sql<number>`embedding <-> ${vectorStr}::vector`,
    })
    .from(aiEmbeddings)
    .where(inArray(aiEmbeddings.pageId, pageIds))
    .orderBy(sql`embedding <-> ${vectorStr}::vector`)
    .limit(5);

  // Enrich with page titles
  const enriched = await Promise.all(
    results.map(async (r) => {
      const [page] = await db
        .select({ title: docPages.title, slug: docPages.slug })
        .from(docPages)
        .where(eq(docPages.id, r.pageId))
        .limit(1);
      return {
        pageId: r.pageId,
        title: page?.title ?? "",
        slug: page?.slug ?? "",
        excerpt: r.content.substring(0, 200),
        distance: r.distance,
      };
    })
  );

  return NextResponse.json(enriched, { headers: CORS_HEADERS });
}
