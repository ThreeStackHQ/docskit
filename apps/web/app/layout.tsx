import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "DocsKit",
    template: "%s | DocsKit",
  },
  description:
    "Beautiful documentation hosting for indie SaaS — at $9/mo, not $150+.",
  metadataBase: new URL(
    process.env.NEXTAUTH_URL ?? "https://docskit.threestack.io"
  ),
  openGraph: {
    type: "website",
    siteName: "DocsKit",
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
    <html lang="en">
      <body className="min-h-screen bg-white text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
