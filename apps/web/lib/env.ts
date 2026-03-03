import { z } from "zod";

/**
 * Environment variable validation with Zod.
 * Imported in next.config.ts so validation runs at build time.
 * Any missing/invalid var throws immediately — no silent runtime failures.
 */

const envSchema = z.object({
  // Database
  DATABASE_URL: z
    .string()
    .url("DATABASE_URL must be a valid PostgreSQL connection URL")
    .startsWith("postgres", "DATABASE_URL must start with postgres://"),

  // NextAuth
  NEXTAUTH_SECRET: z
    .string()
    .min(32, "NEXTAUTH_SECRET must be at least 32 characters"),
  NEXTAUTH_URL: z.string().url("NEXTAUTH_URL must be a valid URL"),

  // OAuth providers (at least one must be configured; validate as optional with warnings)
  AUTH_GITHUB_ID: z.string().optional(),
  AUTH_GITHUB_SECRET: z.string().optional(),
  AUTH_GOOGLE_ID: z.string().optional(),
  AUTH_GOOGLE_SECRET: z.string().optional(),

  // Stripe
  STRIPE_SECRET_KEY: z
    .string()
    .startsWith("sk_", "STRIPE_SECRET_KEY must start with sk_"),
  STRIPE_WEBHOOK_SECRET: z
    .string()
    .startsWith("whsec_", "STRIPE_WEBHOOK_SECRET must start with whsec_"),
  // Stripe price IDs for paid plans
  STRIPE_PRICE_PRO: z
    .string()
    .min(1, "STRIPE_PRICE_PRO must be set to the Stripe price ID for the Pro plan"),
  STRIPE_PRICE_TEAM: z
    .string()
    .min(1, "STRIPE_PRICE_TEAM must be set to the Stripe price ID for the Team plan"),

  // Resend (email)
  RESEND_API_KEY: z
    .string()
    .startsWith("re_", "RESEND_API_KEY must start with re_"),

  // OpenAI (AI search/embeddings)
  OPENAI_API_KEY: z
    .string()
    .startsWith("sk-", "OPENAI_API_KEY must start with sk-"),

  // Internal cron auth
  CRON_SECRET: z
    .string()
    .min(16, "CRON_SECRET must be at least 16 characters"),

  // Node environment
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    const missing = Object.entries(errors)
      .map(([key, msgs]) => `  ${key}: ${(msgs ?? []).join(", ")}`)
      .join("\n");

    throw new Error(
      `\n❌ Invalid/missing environment variables:\n${missing}\n\nFix these before starting DocsKit.\n`
    );
  }

  // Warn if no OAuth provider is configured (app won't be able to sign in)
  const data = result.data;
  const hasGitHub = data.AUTH_GITHUB_ID && data.AUTH_GITHUB_SECRET;
  const hasGoogle = data.AUTH_GOOGLE_ID && data.AUTH_GOOGLE_SECRET;
  if (!hasGitHub && !hasGoogle && data.NODE_ENV !== "test") {
    console.warn(
      "⚠️  No OAuth provider configured. Set AUTH_GITHUB_ID/SECRET or AUTH_GOOGLE_ID/SECRET."
    );
  }

  return data;
}

export const env = validateEnv();
