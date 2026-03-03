import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Security headers middleware.
 * Applied to all routes. See OWASP Secure Headers Project for reference.
 *
 * CSP is intentionally strict. Loosen per-route if needed via meta tags.
 */

const CSP = [
  "default-src 'self'",
  // Scripts: self + inline scripts (needed for Next.js hydration) + eval disabled
  "script-src 'self' 'unsafe-inline'",
  // Styles: self + inline (Tailwind injects styles)
  "style-src 'self' 'unsafe-inline'",
  // Images: self + data URIs + external CDN (loosen as needed)
  "img-src 'self' data: blob: https:",
  // Fonts: self
  "font-src 'self'",
  // Connect: self + HTTPS only (WebSockets allowed from same origin)
  "connect-src 'self' https:",
  // Frames: none — prevent clickjacking
  "frame-src 'none'",
  // Objects/embeds: none
  "object-src 'none'",
  // Base URI: self — prevent base tag injection
  "base-uri 'self'",
  // Form actions: self only
  "form-action 'self'",
  // Upgrade insecure requests in production
  ...(process.env.NODE_ENV === "production"
    ? ["upgrade-insecure-requests"]
    : []),
].join("; ");

export function middleware(request: NextRequest): NextResponse {
  const response = NextResponse.next();

  // Prevent clickjacking
  response.headers.set("X-Frame-Options", "DENY");

  // Prevent MIME type sniffing
  response.headers.set("X-Content-Type-Options", "nosniff");

  // Control referrer information
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // Content Security Policy
  response.headers.set("Content-Security-Policy", CSP);

  // Permissions policy — restrict browser features
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()"
  );

  // HSTS — production only (avoid breaking local dev with HTTP)
  if (process.env.NODE_ENV === "production") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload"
    );
  }

  // Remove server identification
  response.headers.delete("X-Powered-By");

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - Public files (images, robots.txt, etc.)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
