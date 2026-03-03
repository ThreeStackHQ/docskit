export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@docskit/db";
import { subscriptions, workspaces } from "@docskit/db";
import { eq } from "drizzle-orm";
import { getStripe } from "@/lib/stripe";
import { getPlanFromPriceId } from "@/lib/tier";
import { nanoid } from "nanoid";
import type Stripe from "stripe";

function getPeriodEnd(sub: Stripe.Subscription): Date {
  const item = sub.items.data[0];
  const ts = item?.current_period_end ?? sub.billing_cycle_anchor;
  return new Date(ts * 1000);
}

export async function POST(req: NextRequest) {
  const stripe = getStripe();
  const sig = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? "";

  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const body = await req.text();
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    return NextResponse.json(
      { error: `Webhook error: ${(err as Error).message}` },
      { status: 400 }
    );
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode !== "subscription") break;

      const workspaceId = session.metadata?.workspaceId;
      if (!workspaceId) break;

      const subscriptionId = session.subscription as string;
      const customerId = session.customer as string;

      // Fetch subscription details to get plan
      const sub = await stripe.subscriptions.retrieve(subscriptionId);
      const priceId = sub.items.data[0]?.price.id ?? "";
      const plan = getPlanFromPriceId(priceId);
      const periodEnd = getPeriodEnd(sub);

      // Upsert subscription
      const existing = await db
        .select({ id: subscriptions.id })
        .from(subscriptions)
        .where(eq(subscriptions.workspaceId, workspaceId))
        .limit(1);

      if (existing.length > 0) {
        await db
          .update(subscriptions)
          .set({
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscriptionId,
            plan,
            status: sub.status,
            currentPeriodEnd: periodEnd,
          })
          .where(eq(subscriptions.workspaceId, workspaceId));
      } else {
        await db.insert(subscriptions).values({
          id: nanoid(),
          workspaceId,
          stripeCustomerId: customerId,
          stripeSubscriptionId: subscriptionId,
          plan,
          status: sub.status,
          currentPeriodEnd: periodEnd,
        });
      }

      // Update workspace plan
      await db
        .update(workspaces)
        .set({ plan })
        .where(eq(workspaces.id, workspaceId));

      break;
    }

    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const priceId = sub.items.data[0]?.price.id ?? "";
      const plan = getPlanFromPriceId(priceId);
      const periodEnd = getPeriodEnd(sub);

      await db
        .update(subscriptions)
        .set({
          plan,
          status: sub.status,
          currentPeriodEnd: periodEnd,
        })
        .where(eq(subscriptions.stripeSubscriptionId, sub.id));

      // Update workspace plan
      const [dbSub] = await db
        .select({ workspaceId: subscriptions.workspaceId })
        .from(subscriptions)
        .where(eq(subscriptions.stripeSubscriptionId, sub.id))
        .limit(1);
      if (dbSub) {
        await db
          .update(workspaces)
          .set({ plan })
          .where(eq(workspaces.id, dbSub.workspaceId));
      }
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;

      const [dbSub] = await db
        .select({ workspaceId: subscriptions.workspaceId })
        .from(subscriptions)
        .where(eq(subscriptions.stripeSubscriptionId, sub.id))
        .limit(1);

      await db
        .update(subscriptions)
        .set({ status: "canceled", plan: "free" })
        .where(eq(subscriptions.stripeSubscriptionId, sub.id));

      if (dbSub) {
        await db
          .update(workspaces)
          .set({ plan: "free" })
          .where(eq(workspaces.id, dbSub.workspaceId));
      }
      break;
    }

    default:
      break;
  }

  return NextResponse.json({ received: true });
}
