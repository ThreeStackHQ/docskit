import { db } from "@docskit/db";
import { aiEmbeddings } from "@docskit/db";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { getOpenAI } from "./openai";

const CHUNK_SIZE = 500; // characters per chunk

export function chunkContent(content: string): string[] {
  const paragraphs = content.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = "";

  for (const para of paragraphs) {
    if (current.length + para.length > CHUNK_SIZE && current.length > 0) {
      chunks.push(current.trim());
      current = para;
    } else {
      current = current ? `${current}\n\n${para}` : para;
    }
  }
  if (current.trim()) {
    chunks.push(current.trim());
  }
  return chunks.filter((c) => c.length > 0);
}

export async function embedChunks(chunks: string[]): Promise<number[][]> {
  if (chunks.length === 0) return [];
  const ai = getOpenAI();
  const response = await ai.embeddings.create({
    model: "text-embedding-3-small",
    input: chunks,
  });
  return response.data.map((d) => d.embedding);
}

export async function storePageEmbeddings(
  pageId: string,
  content: string
): Promise<void> {
  // Delete existing embeddings for this page
  await db.delete(aiEmbeddings).where(eq(aiEmbeddings.pageId, pageId));

  const chunks = chunkContent(content);
  if (chunks.length === 0) return;

  const embeddings = await embedChunks(chunks);

  const rows = chunks.map((chunk, i) => ({
    id: nanoid(),
    pageId,
    content: chunk,
    embedding: embeddings[i] ?? [],
    createdAt: new Date(),
  }));

  await db.insert(aiEmbeddings).values(rows);
}

export function triggerEmbedding(pageId: string, content: string): void {
  setImmediate(() => {
    storePageEmbeddings(pageId, content).catch((err) =>
      console.error("Embedding failed for page", pageId, err)
    );
  });
}
