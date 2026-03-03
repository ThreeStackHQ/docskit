export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@docskit/db";
import { aiEmbeddings, docPages } from "@docskit/db";
import { eq, and, sql } from "drizzle-orm";
import { getOpenAI } from "@/lib/openai";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const siteId = searchParams.get("siteId");
  const q = searchParams.get("q");

  if (!siteId || !q) {
    return NextResponse.json(
      { error: "siteId and q are required" },
      { status: 400 }
    );
  }

  const ai = getOpenAI();
  const embeddingResponse = await ai.embeddings.create({
    model: "text-embedding-3-small",
    input: q,
  });
  const queryEmbedding = embeddingResponse.data[0]!.embedding;
  const vectorStr = `[${queryEmbedding.join(",")}]`;

  // Get published pages for this site
  const publishedPages = await db
    .select({ id: docPages.id })
    .from(docPages)
    .where(and(eq(docPages.siteId, siteId), eq(docPages.isPublished, true)));

  const pageIds = publishedPages.map((p) => p.id);
  if (pageIds.length === 0) {
    return NextResponse.json([]);
  }

  const idsLiteral = pageIds.map((id) => `'${id}'`).join(",");

  // Cosine similarity search using pgvector
  const results = await db
    .select({
      id: aiEmbeddings.id,
      pageId: aiEmbeddings.pageId,
      content: aiEmbeddings.content,
      distance: sql<number>`embedding <-> ${vectorStr}::vector`,
    })
    .from(aiEmbeddings)
    .where(sql`page_id = ANY(ARRAY[${sql.raw(idsLiteral)}])`)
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

  return NextResponse.json(enriched);
}
