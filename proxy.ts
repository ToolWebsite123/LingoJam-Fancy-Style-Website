import { NextResponse, type NextRequest } from "next/server";
import { canonicalRedirectUrl } from "@/lib/seo/canonical-host";
import { robotsTagForHost } from "@/lib/seo/host-robots";

/**
 * Host rules (Next.js 16 proxy convention, formerly middleware; vinext
 * supports proxy.ts, and cloudflare.config.ts already runs the worker
 * first for page routes):
 * - www is canonical (19 Dec 2026): apex lingojam.online and any http://
 *   request 301-redirect to https://www.lingojam.online, path+query kept.
 * - Audit Part 5 — X-Robots-Tag: noindex ONLY on the *.workers.dev preview
 *   host, never on lingojam.online / www.lingojam.online.
 */
export function proxy(request: NextRequest) {
  // Host header is the public hostname behind Cloudflare; nextUrl.hostname
  // can reflect the internal server origin instead.
  const host =
    request.headers.get("host")?.split(":")[0] ?? request.nextUrl.hostname;
  // Client scheme: Cloudflare's CF-Visitor header is authoritative at the
  // edge; fall back to x-forwarded-proto, then the request URL itself.
  const cfVisitorScheme = request.headers
    .get("cf-visitor")
    ?.match(/"scheme"\s*:\s*"(https?)"/)?.[1];
  const protocol =
    cfVisitorScheme ??
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ??
    request.nextUrl.protocol;
  const redirectUrl = canonicalRedirectUrl({
    host,
    protocol,
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
  });
  if (redirectUrl) {
    return NextResponse.redirect(redirectUrl, 301);
  }
  const response = NextResponse.next();
  const robotsTag = robotsTagForHost(host);
  if (robotsTag) {
    response.headers.set("X-Robots-Tag", robotsTag);
  }
  return response;
}

export const config = {
  // Pages, sitemap, robots, manifest and API routes; skip static assets.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2)$).*)",
  ],
};
