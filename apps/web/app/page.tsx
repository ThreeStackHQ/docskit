import type { ReactNode } from "react";

export default function HomePage(): ReactNode {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        {/* Logo placeholder */}
        <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-green-500 text-white">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-8 w-8"
          >
            <path d="M11.25 4.533A9.707 9.707 0 006 3a9.735 9.735 0 00-3.25.555.75.75 0 00-.5.707v14.25a.75.75 0 001 .707A8.237 8.237 0 016 18.75c1.995 0 3.823.707 5.25 1.886V4.533zM12.75 20.636A8.214 8.214 0 0118 18.75c.966 0 1.89.166 2.75.47a.75.75 0 001-.708V4.262a.75.75 0 00-.5-.707A9.735 9.735 0 0018 3a9.707 9.707 0 00-5.25 1.533v16.103z" />
          </svg>
        </div>

        <h1 className="mb-4 text-5xl font-bold tracking-tight text-gray-900">
          DocsKit
        </h1>

        <p className="mb-8 text-xl text-gray-600">
          Beautiful documentation hosting for indie SaaS.{" "}
          <span className="font-semibold text-green-600">$9/mo</span> — not
          $150+.
        </p>

        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <div className="rounded-full bg-amber-100 px-4 py-2 text-sm font-medium text-amber-800">
            🚧 Coming Soon — Sprint 1 Scaffold
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "Pricing", value: "$9/mo", sub: "vs Mintlify $150+" },
            { label: "Setup", value: "< 5 min", sub: "Drop in your MDX files" },
            {
              label: "AI Search",
              value: "Built-in",
              sub: "pgvector semantic search",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-100 bg-gray-50 p-4"
            >
              <div className="text-2xl font-bold text-gray-900">
                {stat.value}
              </div>
              <div className="text-sm font-medium text-gray-600">
                {stat.label}
              </div>
              <div className="text-xs text-gray-400">{stat.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
