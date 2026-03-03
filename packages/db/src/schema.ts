import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  index,
  uniqueIndex,
  customType,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Custom types
// ---------------------------------------------------------------------------

/** pgvector type for AI embeddings */
const vector = customType<{ data: number[]; driverData: string; config: { dimensions?: number } }>({
  dataType(config) {
    const cfg = config as { dimensions?: number } | undefined;
    return cfg?.dimensions ? `vector(${cfg.dimensions})` : "vector";
  },
  toDriver(value: number[]): string {
    return `[${value.join(",")}]`;
  },
  fromDriver(value: string): number[] {
    return value
      .replace(/[\[\]]/g, "")
      .split(",")
      .map(Number);
  },
});

// ---------------------------------------------------------------------------
// Users (NextAuth compatible)
// ---------------------------------------------------------------------------

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    name: text("name"),
    email: text("email").notNull(),
    emailVerified: timestamp("email_verified", { mode: "date" }),
    image: text("image"),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)]
);

// ---------------------------------------------------------------------------
// NextAuth: accounts
// ---------------------------------------------------------------------------

export const accounts = pgTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refreshToken: text("refresh_token"),
    accessToken: text("access_token"),
    expiresAt: integer("expires_at"),
    tokenType: text("token_type"),
    scope: text("scope"),
    idToken: text("id_token"),
    sessionState: text("session_state"),
  },
  (t) => [
    uniqueIndex("accounts_provider_idx").on(t.provider, t.providerAccountId),
    index("accounts_user_id_idx").on(t.userId),
  ]
);

// ---------------------------------------------------------------------------
// NextAuth: sessions
// ---------------------------------------------------------------------------

export const sessions = pgTable(
  "sessions",
  {
    sessionToken: text("session_token").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (t) => [index("sessions_user_id_idx").on(t.userId)]
);

// ---------------------------------------------------------------------------
// NextAuth: verification tokens
// ---------------------------------------------------------------------------

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (t) => [uniqueIndex("verification_tokens_idx").on(t.identifier, t.token)]
);

// ---------------------------------------------------------------------------
// Workspaces
// ---------------------------------------------------------------------------

export const workspaces = pgTable(
  "workspaces",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    plan: text("plan").notNull().default("free"),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("workspaces_slug_idx").on(t.slug),
    index("workspaces_owner_id_idx").on(t.ownerId),
  ]
);

// ---------------------------------------------------------------------------
// Doc Sites
// ---------------------------------------------------------------------------

export const docSites = pgTable(
  "doc_sites",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    customDomain: text("custom_domain"),
    customDomainVerified: boolean("custom_domain_verified")
      .notNull()
      .default(false),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("doc_sites_slug_idx").on(t.slug),
    index("doc_sites_workspace_id_idx").on(t.workspaceId),
    index("doc_sites_custom_domain_idx").on(t.customDomain),
  ]
);

// ---------------------------------------------------------------------------
// Doc Pages
// ---------------------------------------------------------------------------

export const docPages = pgTable(
  "doc_pages",
  {
    id: text("id").primaryKey(),
    siteId: text("site_id")
      .notNull()
      .references(() => docSites.id, { onDelete: "cascade" }),
    parentId: text("parent_id"), // self-reference handled in relations
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    content: text("content").notNull().default(""),
    isPublished: boolean("is_published").notNull().default(false),
    order: integer("order").notNull().default(0),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    index("doc_pages_site_id_idx").on(t.siteId),
    index("doc_pages_parent_id_idx").on(t.parentId),
    uniqueIndex("doc_pages_site_slug_idx").on(t.siteId, t.slug),
  ]
);

// ---------------------------------------------------------------------------
// Doc Versions
// ---------------------------------------------------------------------------

export const docVersions = pgTable(
  "doc_versions",
  {
    id: text("id").primaryKey(),
    pageId: text("page_id")
      .notNull()
      .references(() => docPages.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    changeNote: text("change_note"),
    createdBy: text("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    index("doc_versions_page_id_idx").on(t.pageId),
    index("doc_versions_created_by_idx").on(t.createdBy),
  ]
);

// ---------------------------------------------------------------------------
// Subscriptions
// ---------------------------------------------------------------------------

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    stripeCustomerId: text("stripe_customer_id").notNull(),
    stripeSubscriptionId: text("stripe_subscription_id").notNull(),
    plan: text("plan").notNull(),
    status: text("status").notNull(),
    currentPeriodEnd: timestamp("current_period_end", {
      mode: "date",
    }).notNull(),
  },
  (t) => [
    uniqueIndex("subscriptions_workspace_id_idx").on(t.workspaceId),
    uniqueIndex("subscriptions_stripe_sub_idx").on(t.stripeSubscriptionId),
    index("subscriptions_stripe_customer_idx").on(t.stripeCustomerId),
  ]
);

// ---------------------------------------------------------------------------
// AI Embeddings (pgvector)
// ---------------------------------------------------------------------------

export const aiEmbeddings = pgTable(
  "ai_embeddings",
  {
    id: text("id").primaryKey(),
    pageId: text("page_id")
      .notNull()
      .references(() => docPages.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    embedding: vector("embedding", { dimensions: 1536 }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("ai_embeddings_page_id_idx").on(t.pageId)]
);

// ---------------------------------------------------------------------------
// Relations
// ---------------------------------------------------------------------------

export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  sessions: many(sessions),
  workspaces: many(workspaces),
  docVersions: many(docVersions),
}));

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  owner: one(users, { fields: [workspaces.ownerId], references: [users.id] }),
  docSites: many(docSites),
  subscription: one(subscriptions, {
    fields: [workspaces.id],
    references: [subscriptions.workspaceId],
  }),
}));

export const docSitesRelations = relations(docSites, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [docSites.workspaceId],
    references: [workspaces.id],
  }),
  pages: many(docPages),
}));

export const docPagesRelations = relations(docPages, ({ one, many }) => ({
  site: one(docSites, {
    fields: [docPages.siteId],
    references: [docSites.id],
  }),
  parent: one(docPages, {
    fields: [docPages.parentId],
    references: [docPages.id],
    relationName: "pageParent",
  }),
  children: many(docPages, { relationName: "pageParent" }),
  versions: many(docVersions),
  embeddings: many(aiEmbeddings),
}));

export const docVersionsRelations = relations(docVersions, ({ one }) => ({
  page: one(docPages, {
    fields: [docVersions.pageId],
    references: [docPages.id],
  }),
  author: one(users, {
    fields: [docVersions.createdBy],
    references: [users.id],
  }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [subscriptions.workspaceId],
    references: [workspaces.id],
  }),
}));

export const aiEmbeddingsRelations = relations(aiEmbeddings, ({ one }) => ({
  page: one(docPages, {
    fields: [aiEmbeddings.pageId],
    references: [docPages.id],
  }),
}));
