import type { Metadata } from "next";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@docskit/db";
import { workspaces, subscriptions } from "@docskit/db";
import { eq } from "drizzle-orm";
import { BillingPortalButton } from "./BillingPortalButton";

export const metadata: Metadata = { title: "Billing" };
export const dynamic = "force-dynamic";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "/mo",
    features: ["1 site", "10 pages", "AI search", "DocsKit subdomain"],
    cta: "Current Plan",
    highlighted: false,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$9",
    period: "/mo",
    features: ["Unlimited sites", "Unlimited pages", "AI search", "Custom domain", "Version history", "Priority support"],
    cta: "Upgrade to Pro",
    highlighted: true,
  },
  {
    id: "team",
    name: "Team",
    price: "$29",
    period: "/mo",
    features: ["Everything in Pro", "5 team members", "SSO", "Audit logs", "SLA"],
    cta: "Upgrade to Team",
    highlighted: false,
  },
] as const;

export default async function BillingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, session.user.id))
    .limit(1);

  const [sub] = ws
    ? await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.workspaceId, ws.id))
        .limit(1)
    : [null];

  const currentPlan = sub?.plan ?? ws?.plan ?? "free";

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Billing</h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage your subscription and billing information
        </p>
      </div>

      {/* Current plan */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">Current Plan</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xl font-bold text-white capitalize">{currentPlan}</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  currentPlan === "free"
                    ? "bg-slate-700 text-slate-300"
                    : "bg-cyan-500/20 text-cyan-400"
                }`}
              >
                {currentPlan === "free" ? "Free" : "Active"}
              </span>
            </div>
            {sub?.currentPeriodEnd && (
              <p className="text-xs text-slate-500 mt-1">
                Renews {new Date(sub.currentPeriodEnd).toLocaleDateString()}
              </p>
            )}
          </div>
          {currentPlan !== "free" && <BillingPortalButton />}
        </div>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const isCurrent = currentPlan === plan.id;
          return (
            <div
              key={plan.id}
              className={`relative rounded-xl p-5 border transition-all ${
                plan.highlighted
                  ? "bg-cyan-500/5 border-cyan-500/50"
                  : "bg-slate-800/50 border-slate-700/50"
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-cyan-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}
              <p className={`font-semibold text-sm mb-1 ${plan.highlighted ? "text-cyan-400" : "text-white"}`}>
                {plan.name}
              </p>
              <div className="flex items-baseline gap-0.5 mb-4">
                <span className="text-2xl font-bold text-white">{plan.price}</span>
                <span className="text-slate-500 text-sm">{plan.period}</span>
              </div>
              <ul className="space-y-2 mb-5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs text-slate-300">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0">
                      <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 01.208 1.04l-5 7.5a.75.75 0 01-1.154.114l-3-3a.75.75 0 011.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 011.04-.207z" clipRule="evenodd" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <button
                disabled={isCurrent}
                className={`w-full py-2 text-xs font-medium rounded-lg transition-colors ${
                  isCurrent
                    ? "bg-slate-700/50 text-slate-500 cursor-not-allowed"
                    : plan.highlighted
                    ? "bg-cyan-500 hover:bg-cyan-400 text-white"
                    : "bg-slate-700 hover:bg-slate-600 text-white"
                }`}
              >
                {isCurrent ? "Current Plan" : plan.cta}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
