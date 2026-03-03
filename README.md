# DocsKit

> Beautiful documentation hosting for indie SaaS — at **$9/mo**, not $150+.

DocsKit is a full-stack documentation platform that lets indie SaaS teams host stunning, searchable docs without Mintlify's enterprise pricing.

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict) |
| Database | PostgreSQL + pgvector |
| ORM | Drizzle |
| Styling | Tailwind CSS |
| Auth | NextAuth.js |
| Payments | Stripe |
| Email | Resend |
| AI Search | OpenAI Embeddings + pgvector |
| Monorepo | Turborepo |

## Project Structure

```
docskit/
├── apps/
│   └── web/              # Next.js 14 app (main product)
├── packages/
│   ├── db/               # Drizzle schema & migrations
│   └── tracker/          # Analytics tracker (Sprint 2+)
├── turbo.json
└── package.json
```

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env.local
# Edit .env.local with your values

# Run database migrations
npm run db:migrate

# Start development
npm run dev
```

## Environment Variables

See `.env.example` for all required variables. The app validates them at startup using Zod — missing vars throw immediately with clear error messages.

## Security

- **CSP**: Strict Content Security Policy via `middleware.ts`
- **Headers**: X-Frame-Options, X-Content-Type-Options, HSTS, Referrer-Policy
- **Env validation**: Zod schema in `lib/env.ts` — no silent runtime failures

---

Built by **ThreeStack** 🚀
