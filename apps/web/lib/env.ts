/**
 * Simple environment variable access — no Zod parse at module level.
 * Avoids build-time failures when env vars aren't set in CI.
 */

export const env = {
  DATABASE_URL: process.env.DATABASE_URL ?? "",
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ?? "",
  NEXTAUTH_URL: process.env.NEXTAUTH_URL ?? "http://localhost:3000",
  AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID ?? "",
  AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET ?? "",
  AUTH_GITHUB_ID: process.env.AUTH_GITHUB_ID ?? "",
  AUTH_GITHUB_SECRET: process.env.AUTH_GITHUB_SECRET ?? "",
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY ?? "",
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  STRIPE_PRICE_PRO: process.env.STRIPE_PRICE_PRO ?? "",
  STRIPE_PRICE_TEAM: process.env.STRIPE_PRICE_TEAM ?? "",
  RESEND_API_KEY: process.env.RESEND_API_KEY ?? "",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY ?? "",
  CRON_SECRET: process.env.CRON_SECRET ?? "",
  NODE_ENV: (process.env.NODE_ENV ?? "development") as
    | "development"
    | "test"
    | "production",
};
