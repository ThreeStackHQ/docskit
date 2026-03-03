export type Plan = "free" | "pro" | "team";

export interface PlanLimits {
  sites: number; // -1 = unlimited
  pages: number; // -1 = unlimited
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: { sites: 1, pages: 20 },
  pro: { sites: 5, pages: -1 },
  team: { sites: -1, pages: -1 },
};

const PRICE_MAP: Record<string, Plan> = {
  [process.env.STRIPE_PRICE_PRO ?? ""]: "pro",
  [process.env.STRIPE_PRICE_TEAM ?? ""]: "team",
};

export function getPlanFromPriceId(priceId: string): Plan {
  return PRICE_MAP[priceId] ?? "free";
}

export function getLimits(plan: string): PlanLimits {
  return PLAN_LIMITS[(plan as Plan) ?? "free"] ?? PLAN_LIMITS.free;
}
