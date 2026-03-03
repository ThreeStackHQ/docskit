import { notFound } from "next/navigation";
import { db } from "@docskit/db";
import { docSites } from "@docskit/db";
import { eq } from "drizzle-orm";

interface Props {
  searchParams: Promise<{ domain?: string }>;
}

/**
 * Public docs page — served on custom domains via middleware rewrite.
 *
 * SEC-004: Verify that the custom domain has been CNAME-verified before
 * serving any content. This prevents someone from setting an arbitrary
 * domain in their site settings and having it route here without proof
 * of ownership.
 */
export default async function PublicDocsPage({ searchParams }: Props) {
  const { domain } = await searchParams;
  if (!domain) {
    notFound();
  }

  // Look up the site by custom domain — only serve if domain ownership verified
  const [site] = await db
    .select({
      id: docSites.id,
      name: docSites.name,
      customDomainVerified: docSites.customDomainVerified,
    })
    .from(docSites)
    .where(eq(docSites.customDomain, domain))
    .limit(1);

  // SEC-004: Reject unverified or unknown domains
  if (!site || !site.customDomainVerified) {
    notFound();
  }

  // TODO (Sprint 2+): render full doc site from docPages for site.id
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">{site.name}</h1>
      <p className="text-gray-500 mt-2">
        Documentation served on: <code>{domain}</code>
      </p>
    </div>
  );
}
