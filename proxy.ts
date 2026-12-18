import { NextResponse, type NextRequest } from "next/server";
import { robotsTagForHost } from "@/lib/seo/host-robots";

/**
 * Audit Part 5 — X-Robots-Tag: noindex ONLY on the *.workers.dev preview
 * host, never on lingojam.online. Next.js 16 proxy convention (formerly
 * middleware); vinext supports proxy.ts, and cloudflare.config.ts already
 * runs the worker first for page routes.
 */
export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  // Host header is the public hostname behind Cloudflare; nextUrl.hostname
  // can reflect the internal server origin instead.
  const host =
    request.headers.get("host")?.split(":")[0] ?? request.nextUrl.hostname;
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
