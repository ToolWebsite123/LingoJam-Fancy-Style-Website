import { describe, expect, it } from "vitest";
import { canonicalRedirectUrl } from "@/lib/seo/canonical-host";
import { CANONICAL_HOST, SITE_URL } from "@/lib/site-config";

describe("www canonical host (19 Dec 2026)", () => {
  it("canonical origin is https://www.lingojam.online", () => {
    expect(CANONICAL_HOST).toBe("www.lingojam.online");
    expect(SITE_URL).toBe("https://www.lingojam.online");
  });

  it("apex https redirects to www, path and query kept", () => {
    expect(
      canonicalRedirectUrl({
        host: "lingojam.online",
        protocol: "https:",
        pathname: "/fancy-text-generator",
        search: "?text=Ali",
      }),
    ).toBe("https://www.lingojam.online/fancy-text-generator?text=Ali");
    expect(
      canonicalRedirectUrl({
        host: "lingojam.online",
        protocol: "https",
        pathname: "/",
        search: "",
      }),
    ).toBe("https://www.lingojam.online/");
  });

  it("http apex and http www redirect to https www", () => {
    for (const host of ["lingojam.online", "www.lingojam.online"]) {
      expect(
        canonicalRedirectUrl({
          host,
          protocol: "http",
          pathname: "/tools",
          search: "",
        }),
        host,
      ).toBe("https://www.lingojam.online/tools");
    }
  });

  it("https www, preview and localhost are untouched", () => {
    for (const [host, protocol] of [
      ["www.lingojam.online", "https"],
      ["lingojam-online.quotescade.workers.dev", "https"],
      ["lingojam-online.quotescade.workers.dev", "http"],
      ["localhost", "http"],
    ] as const) {
      expect(
        canonicalRedirectUrl({ host, protocol, pathname: "/", search: "" }),
        host,
      ).toBeNull();
    }
  });

  it("host matching is case/port/trailing-dot safe, lookalikes untouched", () => {
    expect(
      canonicalRedirectUrl({
        host: "LINGOJAM.ONLINE.",
        protocol: "https",
        pathname: "/",
        search: "",
      }),
    ).toBe("https://www.lingojam.online/");
    expect(
      canonicalRedirectUrl({
        host: "lingojam.online.evil.example",
        protocol: "https",
        pathname: "/",
        search: "",
      }),
    ).toBeNull();
  });
});
