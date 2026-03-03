import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "DocsKit — Beautiful docs for indie SaaS at $9/mo",
  description:
    "Ship beautiful documentation with AI search, custom domains, and MDX support. $9/mo instead of Mintlify's $150+.",
  openGraph: {
    title: "DocsKit — Beautiful docs for indie SaaS at $9/mo",
    description: "Ship beautiful documentation with AI search, custom domains, and MDX support.",
    type: "website",
  },
};

const FEATURES = [
  {
    icon: "🔍",
    title: "AI-Powered Search",
    desc: "pgvector semantic search understands what your users are looking for, even when they don't use exact keywords.",
  },
  {
    icon: "🌐",
    title: "Custom Domains",
    desc: "Point docs.yourproduct.com at your docs site. SSL included, zero config.",
  },
  {
    icon: "📝",
    title: "MDX Support",
    desc: "Write in Markdown with optional React components. Callouts, tabs, code groups — all supported.",
  },
  {
    icon: "🔄",
    title: "Version History",
    desc: "Every save creates a snapshot. Roll back to any version in one click.",
  },
  {
    icon: "🎨",
    title: "Beautiful Themes",
    desc: "Clean, professional docs out of the box. Dark/light mode, customizable accent color.",
  },
  {
    icon: "📊",
    title: "Analytics",
    desc: "See which pages get the most traffic and which searches return no results.",
  },
] as const;

const PRICING = [
  {
    name: "Free",
    price: "$0",
    period: "/mo",
    desc: "For personal projects",
    features: ["1 site", "10 pages", "Basic search", "DocsKit subdomain"],
    cta: "Start Free",
    href: "/login",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$9",
    period: "/mo",
    desc: "For growing products",
    features: [
      "Unlimited sites",
      "Unlimited pages",
      "AI semantic search",
      "Custom domain + SSL",
      "Version history",
      "Priority support",
    ],
    cta: "Start Pro",
    href: "/login",
    highlighted: true,
  },
  {
    name: "Team",
    price: "$29",
    period: "/mo",
    desc: "For teams shipping fast",
    features: [
      "Everything in Pro",
      "5 team members",
      "SSO (Google/GitHub)",
      "Audit logs",
      "Custom themes",
      "SLA guarantee",
    ],
    cta: "Start Team",
    href: "/login",
    highlighted: false,
  },
] as const;

const TESTIMONIALS = [
  {
    quote: "We switched from Mintlify and saved $1,800/year. Our docs look better too.",
    author: "Sarah K.",
    role: "CTO @ Buildcraft",
    avatar: "SK",
  },
  {
    quote: "The AI search alone is worth it. Users find answers without opening a support ticket.",
    author: "Marcus T.",
    role: "Founder @ Pipeflow",
    avatar: "MT",
  },
  {
    quote: "Set up a custom domain and published our docs in under 10 minutes. Incredible.",
    author: "Priya M.",
    role: "Head of Product @ Dataflow",
    avatar: "PM",
  },
] as const;

const COMPETITORS = [
  { name: "DocsKit", price: "$9", customDomain: true, aiSearch: true, mdx: true, versioning: true },
  { name: "Mintlify", price: "$150+", customDomain: true, aiSearch: true, mdx: true, versioning: false },
  { name: "Gitbook", price: "$60+", customDomain: true, aiSearch: false, mdx: false, versioning: true },
  { name: "Readme", price: "$99+", customDomain: true, aiSearch: false, mdx: false, versioning: false },
] as const;

const Check = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-green-400 flex-shrink-0">
    <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 01.208 1.04l-5 7.5a.75.75 0 01-1.154.114l-3-3a.75.75 0 011.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 011.04-.207z" clipRule="evenodd" />
  </svg>
);

const Cross = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-red-400 flex-shrink-0">
    <path d="M5.28 4.22a.75.75 0 00-1.06 1.06L6.94 8l-2.72 2.72a.75.75 0 101.06 1.06L8 9.06l2.72 2.72a.75.75 0 101.06-1.06L9.06 8l2.72-2.72a.75.75 0 00-1.06-1.06L8 6.94 5.28 4.22z" />
  </svg>
);

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Sticky nav */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur border-b border-slate-800/50">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-white flex-shrink-0">
            <div className="w-7 h-7 bg-cyan-500 rounded-lg flex items-center justify-center text-white">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M11.25 4.533A9.707 9.707 0 006 3a9.735 9.735 0 00-3.25.555.75.75 0 00-.5.707v14.25a.75.75 0 001 .707A8.237 8.237 0 016 18.75c1.995 0 3.823.707 5.25 1.886V4.533zM12.75 20.636A8.214 8.214 0 0118 18.75c.966 0 1.89.166 2.75.47a.75.75 0 001-.708V4.262a.75.75 0 00-.5-.707A9.735 9.735 0 0018 3a9.707 9.707 0 00-5.25 1.533v16.103z" />
              </svg>
            </div>
            DocsKit
          </Link>

          <nav className="hidden md:flex items-center gap-5 text-sm text-slate-400 flex-1">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#compare" className="hover:text-white transition-colors">Compare</a>
          </nav>

          <div className="flex items-center gap-3 ml-auto">
            <Link href="/login" className="text-sm text-slate-400 hover:text-white transition-colors">
              Sign in
            </Link>
            <Link
              href="/login"
              className="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pt-20 pb-24 px-4">
        {/* Glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[400px] bg-cyan-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 text-xs font-medium mb-6">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
            Now with AI-powered search
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-none mb-6">
            Your docs.
            <br />
            Your domain.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
              $9/mo.
            </span>
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-8">
            Beautiful MDX documentation for indie SaaS founders. AI search, custom domain, version history —
            without paying Mintlify&apos;s $150+/month.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/login"
              className="px-8 py-3.5 bg-cyan-500 hover:bg-cyan-400 text-white font-semibold rounded-xl text-base transition-colors"
            >
              Start for free
            </Link>
            <a
              href="#pricing"
              className="px-8 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-base transition-colors border border-slate-700"
            >
              View pricing
            </a>
          </div>

          <p className="text-slate-600 text-sm mt-4">No credit card required · Cancel anytime</p>

          {/* Demo mockup */}
          <div className="mt-14 relative">
            <div className="bg-slate-900 border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 bg-slate-800/50 border-b border-slate-700/50">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
                <div className="flex-1 bg-slate-700 rounded-md h-6 ml-2 flex items-center px-3">
                  <span className="text-xs text-slate-400">docs.yourproduct.com</span>
                </div>
              </div>
              <div className="flex h-64">
                <div className="w-48 bg-slate-900 border-r border-slate-800 p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-5 h-5 bg-cyan-500 rounded" />
                    <div className="h-3 w-20 bg-slate-700 rounded" />
                  </div>
                  <div className="h-8 bg-slate-800 rounded mb-1 flex items-center px-2">
                    <div className="h-2 w-3 bg-slate-600 rounded mr-2" />
                    <div className="h-2 w-16 bg-slate-600 rounded" />
                  </div>
                  {[28, 20, 24, 16, 22].map((w, i) => (
                    <div key={i} className={`h-7 ${i === 1 ? "bg-cyan-500/20 border-l-2 border-cyan-500" : "hover:bg-slate-800"} rounded mb-1 flex items-center px-2 ${i > 0 ? "ml-3" : ""}`}>
                      <div className={`h-2 w-${w} bg-slate-${i === 1 ? "500" : "700"} rounded`} />
                    </div>
                  ))}
                </div>
                <div className="flex-1 p-6">
                  <div className="h-6 w-48 bg-slate-700 rounded mb-3" />
                  <div className="h-4 w-full bg-slate-800 rounded mb-2" />
                  <div className="h-4 w-3/4 bg-slate-800 rounded mb-2" />
                  <div className="h-4 w-5/6 bg-slate-800 rounded mb-4" />
                  <div className="h-20 bg-slate-800 rounded-lg border border-slate-700" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-t border-slate-800 py-10 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          {[
            { value: "200+", label: "Teams using DocsKit" },
            { value: "< 5 min", label: "Average setup time" },
            { value: "94%", label: "Cheaper than Mintlify" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl font-bold text-cyan-400 mb-1">{stat.value}</div>
              <div className="text-slate-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Everything your docs need</h2>
            <p className="text-slate-400 text-lg">Not a stripped-down $9 product. A real documentation platform.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="bg-slate-900 border border-slate-700/50 rounded-xl p-5 hover:border-cyan-500/30 transition-colors"
              >
                <div className="text-2xl mb-3">{f.icon}</div>
                <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4 bg-slate-900/40">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Simple, honest pricing</h2>
            <p className="text-slate-400 text-lg">No seat fees. No per-page charges. Just flat pricing.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRICING.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl p-6 border ${
                  plan.highlighted
                    ? "bg-gradient-to-b from-cyan-500/5 to-transparent border-cyan-500/40"
                    : "bg-slate-900/50 border-slate-700/50"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="bg-cyan-500 text-white text-xs font-semibold px-4 py-1.5 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}

                <p className={`font-semibold mb-1 ${plan.highlighted ? "text-cyan-400" : "text-slate-300"}`}>
                  {plan.name}
                </p>
                <p className="text-slate-500 text-sm mb-4">{plan.desc}</p>

                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                  <span className="text-slate-500">{plan.period}</span>
                </div>

                <ul className="space-y-2.5 mb-7">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-slate-300">
                      <Check />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.href}
                  className={`block w-full text-center py-3 text-sm font-semibold rounded-xl transition-colors ${
                    plan.highlighted
                      ? "bg-cyan-500 hover:bg-cyan-400 text-white"
                      : "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section id="compare" className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-3">Why DocsKit?</h2>
            <p className="text-slate-400">Full features at a fraction of the cost.</p>
          </div>

          <div className="bg-slate-900 border border-slate-700/50 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-5 py-3.5 text-slate-400 font-medium">Product</th>
                  <th className="text-center px-4 py-3.5 text-slate-400 font-medium">Price</th>
                  <th className="text-center px-4 py-3.5 text-slate-400 font-medium">Custom domain</th>
                  <th className="text-center px-4 py-3.5 text-slate-400 font-medium">AI Search</th>
                  <th className="text-center px-4 py-3.5 text-slate-400 font-medium">MDX</th>
                  <th className="text-center px-4 py-3.5 text-slate-400 font-medium">Versioning</th>
                </tr>
              </thead>
              <tbody>
                {COMPETITORS.map((c) => (
                  <tr
                    key={c.name}
                    className={`border-b border-slate-800 last:border-0 ${
                      c.name === "DocsKit" ? "bg-cyan-500/5" : ""
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <span className={`font-semibold ${c.name === "DocsKit" ? "text-cyan-400" : "text-white"}`}>
                        {c.name}
                      </span>
                    </td>
                    <td className={`text-center px-4 py-3.5 font-medium ${c.name === "DocsKit" ? "text-cyan-400" : "text-slate-300"}`}>
                      {c.price}
                    </td>
                    <td className="text-center px-4 py-3.5">
                      {c.customDomain ? <Check /> : <Cross />}
                      <span className="sr-only">{c.customDomain ? "yes" : "no"}</span>
                    </td>
                    <td className="text-center px-4 py-3.5">
                      {c.aiSearch ? <Check /> : <Cross />}
                    </td>
                    <td className="text-center px-4 py-3.5">
                      {c.mdx ? <Check /> : <Cross />}
                    </td>
                    <td className="text-center px-4 py-3.5">
                      {c.versioning ? <Check /> : <Cross />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-slate-900/40">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-3">Loved by indie founders</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <div key={t.author} className="bg-slate-900 border border-slate-700/50 rounded-xl p-5">
                <div className="flex mb-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <svg key={s} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 text-amber-400">
                      <path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z" />
                    </svg>
                  ))}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-4 italic">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{t.author}</p>
                    <p className="text-slate-500 text-xs">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-gradient-to-b from-cyan-500/10 to-transparent border border-cyan-500/20 rounded-3xl p-10">
            <h2 className="text-3xl font-bold text-white mb-3">
              Start for free today
            </h2>
            <p className="text-slate-400 mb-7">
              Set up your first doc site in 5 minutes. No credit card required.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-cyan-500 hover:bg-cyan-400 text-white font-semibold rounded-xl text-base transition-colors"
            >
              Get started free
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M6.22 4.22a.75.75 0 011.06 0l3.25 3.25a.75.75 0 010 1.06l-3.25 3.25a.75.75 0 01-1.06-1.06L8.94 8 6.22 5.28a.75.75 0 010-1.06z" clipRule="evenodd" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-10 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <div className="w-5 h-5 bg-cyan-500 rounded flex items-center justify-center text-white">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3">
                <path d="M11.25 4.533A9.707 9.707 0 006 3a9.735 9.735 0 00-3.25.555.75.75 0 00-.5.707v14.25a.75.75 0 001 .707A8.237 8.237 0 016 18.75c1.995 0 3.823.707 5.25 1.886V4.533zM12.75 20.636A8.214 8.214 0 0118 18.75c.966 0 1.89.166 2.75.47a.75.75 0 001-.708V4.262a.75.75 0 00-.5-.707A9.735 9.735 0 0018 3a9.707 9.707 0 00-5.25 1.533v16.103z" />
              </svg>
            </div>
            <strong className="text-white">DocsKit</strong>
            <span>© 2025 ThreeStack, Inc.</span>
          </div>
          <nav className="flex items-center gap-5 text-sm text-slate-500">
            <a href="/terms" className="hover:text-white transition-colors">Terms</a>
            <a href="/privacy" className="hover:text-white transition-colors">Privacy</a>
            <a href="https://github.com/ThreeStackHQ/docskit" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">GitHub</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
