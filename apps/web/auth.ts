import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID ?? "",
      clientSecret: process.env.AUTH_GITHUB_SECRET ?? "",
    }),
    Google({
      clientId: process.env.AUTH_GOOGLE_ID ?? "",
      clientSecret: process.env.AUTH_GOOGLE_SECRET ?? "",
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, account, profile }) {
      // On first sign-in, persist user + workspace via dynamic import to avoid Proxy issues at build time
      if (account && profile) {
        try {
          const { db } = await import("@docskit/db");
          const { users, workspaces } = await import("@docskit/db");
          const { eq } = await import("drizzle-orm");
          const { nanoid } = await import("nanoid");

          const email = profile.email ?? "";
          const name = (profile.name ?? email.split("@")[0]) as string;
          const image = (profile as { picture?: string }).picture ?? (profile as { avatar_url?: string }).avatar_url ?? "";

          // Upsert user
          let userId: string;
          const existing = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

          if (existing.length > 0 && existing[0]) {
            userId = existing[0].id;
          } else {
            userId = nanoid();
            await db.insert(users).values({
              id: userId,
              name,
              email,
              image: image || null,
            }).onConflictDoNothing();
          }

          token.sub = userId;
          token.email = email;
          token.name = name;
          token.picture = image;

          // Ensure workspace exists
          const ws = await db
            .select({ id: workspaces.id })
            .from(workspaces)
            .where(eq(workspaces.ownerId, userId))
            .limit(1);

          if (ws.length === 0) {
            const slug = name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "")
              .substring(0, 40) + "-" + nanoid(6);
            await db.insert(workspaces).values({
              id: nanoid(),
              name: name + "'s Workspace",
              slug,
              ownerId: userId,
              plan: "free",
            }).onConflictDoNothing();
          }
        } catch (e) {
          console.error("JWT callback error:", e);
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
      }
      return session;
    },
    authorized({ auth: session, request }) {
      const pathname = request.nextUrl.pathname;
      if (pathname.startsWith("/dashboard")) {
        return !!session?.user;
      }
      return true;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
});
