import type { ReactNode } from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "./components/DashboardShell";
import { db } from "@docskit/db";
import { workspaces } from "@docskit/db";
import { eq } from "drizzle-orm";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  // Fetch workspace name
  let workspaceName = "My Workspace";
  try {
    const [ws] = await db
      .select({ name: workspaces.name })
      .from(workspaces)
      .where(eq(workspaces.ownerId, session.user.id))
      .limit(1);
    if (ws) workspaceName = ws.name;
  } catch {
    // fallback to default
  }

  return (
    <DashboardShell user={session.user} workspaceName={workspaceName}>
      {children}
    </DashboardShell>
  );
}
