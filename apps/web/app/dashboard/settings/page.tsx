import type { Metadata } from "next";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@docskit/db";
import { workspaces } from "@docskit/db";
import { eq } from "drizzle-orm";
import { SettingsClient } from "./SettingsClient";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, session.user.id))
    .limit(1);

  if (!ws) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-400">Workspace not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your workspace settings</p>
      </div>
      <SettingsClient workspace={{ id: ws.id, name: ws.name, slug: ws.slug, plan: ws.plan }} />
    </div>
  );
}
