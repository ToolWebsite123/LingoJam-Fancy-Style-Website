/**
 * Audit Part 5 — host-based indexing guard.
 *
 * The Cloudflare preview host (*.workers.dev) must not be indexed, while the
 * canonical domain (lingojam.online) must never receive a noindex header.
 * Pure logic so it can be unit-tested without a server; proxy.ts applies it.
 */
export const WORKERS_DEV_ROBOTS_TAG = "noindex";

/** True only for workers.dev itself or any *.workers.dev subdomain. */
export function isWorkersDevHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  return host === "workers.dev" || host.endsWith(".workers.dev");
}

/**
 * X-Robots-Tag value for a hostname, or null when no header should be sent.
 * lingojam.online (and every other host) returns null — never noindex.
 */
export function robotsTagForHost(hostname: string): string | null {
  return isWorkersDevHost(hostname) ? WORKERS_DEV_ROBOTS_TAG : null;
}
