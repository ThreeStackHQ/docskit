export const dynamic = "force-dynamic";
import { NextRequest } from "next/server";
import { db } from "@docskit/db";
import { aiEmbeddings, docPages } from "@docskit/db";
import { eq, and, sql } from "drizzle-orm";
import { getOpenAI } from "@/lib/openai";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const siteId = searchParams.get("siteId");
  const q = searchParams.get("q");

  if (!siteId || !q) {
    return new Response(
      JSON.stringify({ error: "siteId and q are required" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const ai = getOpenAI();

  // Embed the query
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

  let context = "";
  if (pageIds.length > 0) {
    const idsLiteral = pageIds.map((id) => `'${id}'`).join(",");
    const chunks = await db
      .select({
        content: aiEmbeddings.content,
        distance: sql<number>`embedding <-> ${vectorStr}::vector`,
      })
      .from(aiEmbeddings)
      .where(sql`page_id = ANY(ARRAY[${sql.raw(idsLiteral)}])`)
      .orderBy(sql`embedding <-> ${vectorStr}::vector`)
      .limit(3);

    context = chunks.map((c) => c.content).join("\n\n");
  }

  const systemPrompt = context
    ? `You are a helpful documentation assistant. Answer questions based on the following documentation context:\n\n${context}\n\nIf the answer is not in the context, say so.`
    : "You are a helpful documentation assistant. Answer questions about documentation.";

  const stream = await ai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: q },
    ],
    stream: true,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content ?? "";
        if (text) {
          controller.enqueue(encoder.encode(text));
        }
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
