import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "DocsKit — Beautiful docs for indie SaaS",
    template: "%s | DocsKit",
  },
  description:
    "Beautiful MDX documentation hosting for indie SaaS — AI search, custom domains, versioning at $9/mo, not $150+.",
  metadataBase: new URL(
    process.env.NEXTAUTH_URL ?? "https://docskit.threestack.io"
  ),
  openGraph: {
    type: "website",
    siteName: "DocsKit",
    title: "DocsKit — Beautiful docs for indie SaaS",
    description: "Beautiful MDX documentation hosting for indie SaaS at $9/mo",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "DocsKit — Beautiful docs for indie SaaS",
    description: "Beautiful MDX documentation hosting at $9/mo, not $150+.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps): ReactNode {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-white text-gray-900 antialiased dark:bg-gray-950 dark:text-gray-100">
        {children}
      </body>
    </html>
  );
}
