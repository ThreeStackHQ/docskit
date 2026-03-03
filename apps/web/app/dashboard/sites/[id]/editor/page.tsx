import type { Metadata } from "next";
import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@docskit/db";
import { docSites, workspaces } from "@docskit/db";
import { eq, and } from "drizzle-orm";
import { EditorClient } from "./EditorClient";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: `Editor — Site ${id.slice(0, 8)}` };
}

export default async function EditorPage({ params }: Props) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, session.user.id))
    .limit(1);

  if (!ws) notFound();

  const [site] = await db
    .select()
    .from(docSites)
    .where(and(eq(docSites.id, id), eq(docSites.workspaceId, ws.id)))
    .limit(1);

  if (!site) notFound();

  return <EditorClient site={{ id: site.id, name: site.name, slug: site.slug }} />;
}
