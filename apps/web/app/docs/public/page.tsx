import { notFound } from "next/navigation";

interface Props {
  searchParams: Promise<{ domain?: string }>;
}

export default async function PublicDocsPage({ searchParams }: Props) {
  const { domain } = await searchParams;
  if (!domain) {
    notFound();
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Documentation</h1>
      <p className="text-gray-500 mt-2">Served for: {domain}</p>
    </div>
  );
}
