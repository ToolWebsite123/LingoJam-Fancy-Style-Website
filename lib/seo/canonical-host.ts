import { CANONICAL_HOST, SITE_DOMAIN } from "@/lib/site-config";

/**
 * Canonical host enforcement (Max, 19 Dec 2026): www is canonical.
 * - https://lingojam.online/<path>  -> 301 https://www.lingojam.online/<path>
 * - http://lingojam.online/<path>   -> 301 https://www.lingojam.online/<path>
 * - http://www.lingojam.online/...  -> 301 https://www.lingojam.online/<path>
 * Every other host (workers.dev preview, localhost) is left untouched.
 * Pure logic so it can be unit-tested without a server; proxy.ts applies it.
 */
export function canonicalRedirectUrl(input: {
  host: string;
  protocol: string;
  pathname: string;
  search: string;
}): string | null {
  const host = input.host
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");
  const protocol = input.protocol.trim().toLowerCase().replace(/:$/, "");
  const isApex = host === SITE_DOMAIN;
  const isCanonical = host === CANONICAL_HOST;
  if (!isApex && !isCanonical) return null;
  if (isCanonical && protocol === "https") return null;
  const pathname = input.pathname.startsWith("/")
    ? input.pathname
    : `/${input.pathname}`;
  return `https://${CANONICAL_HOST}${pathname}${input.search}`;
}
