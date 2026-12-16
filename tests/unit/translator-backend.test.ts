import { describe, expect, it } from "vitest";
import {
  DEFAULT_SAMPLE_SENTENCES, TRANSLATOR_CATEGORIES, decodeTranslator,
  emptyTranslator, encodeTranslator,
} from "@/lib/translator/engine";
import {
  containsProfanity, isBotUserAgent, isPrefetchRequest, stripLinks,
  validateReportInput, validateTranslatorInput,
} from "@/lib/translator/server";
import {
  createReport, createTranslator, listPublicTranslatorsPage, recordView,
  relatedTranslators,
} from "@/lib/translator/db";
import { hashToken } from "@/lib/translator/server";
import { verifyTurnstile } from "@/lib/translator/turnstile";

const base = {
  name: "Backend Test Speak", lang1: "English", lang2: "Testish",
  words: [["hello", "hewwo"]],
};
const uniq = () => Math.random().toString(36).slice(2, 8);

describe("categories + sample sentences", () => {
  it("exports the 6 categories and exactly 30 unique default sentences", () => {
    expect(TRANSLATOR_CATEGORIES).toEqual([
      { id: "fun", label: "Fun" }, { id: "cute", label: "Cute" },
      { id: "gaming", label: "Gaming" }, { id: "classic", label: "Classic" },
      { id: "slang", label: "Slang" }, { id: "animals", label: "Animals" },
    ]);
    expect(DEFAULT_SAMPLE_SENTENCES).toHaveLength(30);
    expect(new Set(DEFAULT_SAMPLE_SENTENCES).size).toBe(30);
    expect(DEFAULT_SAMPLE_SENTENCES.every((s) => s.trim().length > 0)).toBe(true);
  });

  it("emptyTranslator defaults category fun, about '', no samples", () => {
    const d = emptyTranslator();
    expect(d.category).toBe("fun");
    expect(d.about).toBe("");
    expect(d.sampleSentences).toEqual([]);
  });

  it("share encode/decode preserves category, about, sampleSentences", async () => {
    const d = {
      ...emptyTranslator(), name: "Cat Speak", category: "animals",
      about: "All about cats.", sampleSentences: ["Hello cat.", "Feed me."],
      words: [["hello", "meow"]] as [string, string][],
    };
    const back = await decodeTranslator(await encodeTranslator(d));
    expect(back?.category).toBe("animals");
    expect(back?.about).toBe("All about cats.");
    expect(back?.sampleSentences).toEqual(["Hello cat.", "Feed me."]);
    // Old share links (no new fields) decode with defaults.
    const old = await decodeTranslator(await encodeTranslator(emptyTranslator()));
    expect(old?.category).toBe("fun");
    expect(old?.sampleSentences).toEqual([]);
  });
});

describe("strip links + bad words", () => {
  it("strips http, www, bare domains and emails", () => {
    expect(stripLinks("visit https://spam.example.com/x now")).toBe("visit now");
    expect(stripLinks("go to www.spam-site.xyz please")).toBe("go to please");
    expect(stripLinks("best at cheap-deals.com today")).toBe("best at today");
    expect(stripLinks("mail me at a@b.com ok")).toBe("mail me at ok");
    expect(stripLinks("Hello friend. Version 2.0 is fun!"))
      .toBe("Hello friend. Version 2.0 is fun!");
  });

  it("validation strips links from name/subtitle/description/about", () => {
    const r = validateTranslatorInput({
      ...base,
      name: "Cool Speak https://spam.com",
      subtitle: "see www.spam.xyz",
      description: "Great translator, visit cheap-deals.com now",
      about: "<p>About <b>us</b> at spam-site.online</p>",
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.name).toBe("Cool Speak");
      expect(r.value.subtitle).toBe("see");
      expect(r.value.description).toBe("Great translator, visit now");
      expect(r.value.about).toBe("About us at");
      expect(r.value.def.about).toBe(r.value.about);
    }
  });

  it("rejects clear profanity in name/subtitle/description only", () => {
    expect(containsProfanity("this shit is fun")).toBe(true);
    expect(containsProfanity("f.u.c.k off")).toBe(true);
    expect(containsProfanity("a classic assassin class")).toBe(false);
    expect(containsProfanity("this hit song")).toBe(false);
    expect(validateTranslatorInput({ ...base, name: "Shit Speak" }).ok).toBe(false);
    expect(validateTranslatorInput({ ...base, subtitle: "fucking cool" }).ok).toBe(false);
    expect(validateTranslatorInput({ ...base, description: "what a bitch" }).ok).toBe(false);
    expect(validateTranslatorInput(base).ok).toBe(true);
  });
});

describe("category / about / sampleSentences validation", () => {
  it("whitelists category with fun fallback", () => {
    const ok = validateTranslatorInput({ ...base, category: "gaming" });
    expect(ok.ok && ok.value.category).toBe("gaming");
    expect(ok.ok && ok.value.def.category).toBe("gaming");
    const bad = validateTranslatorInput({ ...base, category: "evil" });
    expect(bad.ok && bad.value.category).toBe("fun");
    const missing = validateTranslatorInput(base);
    expect(missing.ok && missing.value.category).toBe("fun");
    expect(missing.ok && missing.value.about).toBe("");
    expect(missing.ok && missing.value.sampleSentences).toEqual([]);
  });

  it("about: strips HTML/links, max 6000", () => {
    expect(validateTranslatorInput({ ...base, about: "x".repeat(6001) }).ok).toBe(false);
    const ok = validateTranslatorInput({ ...base, about: "x".repeat(6000) });
    expect(ok.ok).toBe(true);
  });

  it("sampleSentences: max 30, each stripped and capped at 200", () => {
    const r = validateTranslatorInput({
      ...base,
      sampleSentences: [
        ...Array.from({ length: 35 }, (_, i) => `Sentence ${i}`),
      ],
    });
    expect(r.ok && r.value.sampleSentences).toHaveLength(30);
    const r2 = validateTranslatorInput({
      ...base,
      sampleSentences: ["<b>Hello</b> https://spam.com", "y".repeat(250), "", 42, "  "],
    });
    expect(r2.ok && r2.value.sampleSentences).toEqual(["Hello", "y".repeat(200)]);
    const r3 = validateTranslatorInput({ ...base, sampleSentences: "nope" });
    expect(r3.ok && r3.value.sampleSentences).toEqual([]);
  });
});

describe("bot / prefetch detection", () => {
  it("flags bots, crawlers, previews, empty UA; allows browsers", () => {
    expect(isBotUserAgent("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isBotUserAgent("facebookexternalhit/1.1")).toBe(true);
    expect(isBotUserAgent("HeadlessChrome/120")).toBe(true);
    expect(isBotUserAgent("some-crawler/1.0")).toBe(true);
    expect(isBotUserAgent("")).toBe(true);
    expect(isBotUserAgent(null)).toBe(true);
    expect(isBotUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
    )).toBe(false);
  });

  it("flags prefetch/prerender headers", () => {
    expect(isPrefetchRequest({ "sec-purpose": "prefetch;anonymous-client-ip" })).toBe(true);
    expect(isPrefetchRequest({ purpose: "prerender" })).toBe(true);
    expect(isPrefetchRequest({ "x-middleware-prefetch": "1" })).toBe(true);
    expect(isPrefetchRequest(new Headers({ "sec-purpose": "prefetch" }))).toBe(true);
    expect(isPrefetchRequest({})).toBe(false);
    expect(isPrefetchRequest(undefined)).toBe(false);
  });
});

describe("report validation", () => {
  it("whitelists reason, strips note, honeypot, length cap", () => {
    const ok = validateReportInput({ reason: "spam", note: "<b>bad</b> https://x.com" });
    expect(ok.ok && ok.value).toEqual({ reason: "spam", note: "bad" });
    const other = validateReportInput({ reason: "whatever" });
    expect(other.ok && other.value.reason).toBe("other");
    expect(validateReportInput({ reason: "spam", website: "bot" }).ok).toBe(false);
    expect(validateReportInput({ reason: "spam", note: "x".repeat(501) }).ok).toBe(false);
    expect(validateReportInput(null).ok).toBe(false);
  });
});

describe("turnstile (unconfigured locally)", () => {
  it("is a no-op when TURNSTILE_SECRET_KEY is not set", async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    await expect(verifyTurnstile(null)).resolves.toEqual({ ok: true, configured: false });
    await expect(verifyTurnstile("any-token", "1.2.3.4"))
      .resolves.toEqual({ ok: true, configured: false });
  });
});

describe("db: category storage, filter/sort, related, reports, views", () => {
  async function publish(patch: Record<string, unknown>) {
    const v = validateTranslatorInput({ ...base, ...patch });
    if (!v.ok) throw new Error(v.error);
    return createTranslator(v.value, await hashToken(uniq()));
  }

  it("stores category/about/samples and summarises category", async () => {
    const tag = uniq();
    const pub = await publish({
      name: `Backend Cute ${tag}`, category: "cute",
      about: "About this one.", sampleSentences: ["Hello there."],
    });
    expect(pub.def.category).toBe("cute");
    expect(pub.def.about).toBe("About this one.");
    expect(pub.def.sampleSentences).toEqual(["Hello there."]);
    const { items } = await listPublicTranslatorsPage(`Backend Cute ${tag}`, 10);
    expect(items[0]?.category).toBe("cute");
  });

  it("filter official/community and sort newest", async () => {
    const tag = uniq();
    const a = await publish({ name: `Backend Filter ${tag} A` });
    const b = await publish({ name: `Backend Filter ${tag} B` });
    const community = await listPublicTranslatorsPage(`Backend Filter ${tag}`, 10,
      { filter: "community" });
    expect(community.items.map((i) => i.slug)).toEqual(
      expect.arrayContaining([a.slug, b.slug]));
    const official = await listPublicTranslatorsPage(`Backend Filter ${tag}`, 10,
      { filter: "official" });
    expect(official.items).toHaveLength(0);
    const newest = await listPublicTranslatorsPage(`Backend Filter ${tag}`, 10,
      { sort: "newest" });
    expect(newest.items[0]?.slug).toBe(b.slug);
  });

  it("related: same category first, excludes self and private", async () => {
    const tag = uniq();
    const self = await publish({ name: `Backend Rel ${tag} Self`, category: "animals" });
    const same = await publish({ name: `Backend Rel ${tag} Same`, category: "animals" });
    const priv = await publish({
      name: `Backend Rel ${tag} Priv`, category: "animals", isPrivate: true,
    });
    const rel = await relatedTranslators(self.slug, "animals", 6);
    expect(rel[0]?.slug).toBe(same.slug);
    expect(rel.map((r) => r.slug)).not.toContain(self.slug);
    expect(rel.map((r) => r.slug)).not.toContain(priv.slug);
    expect(rel[0]?.category).toBe("animals");
  });

  it("createReport stores a report (memory fallback)", async () => {
    const report = await createReport("some-slug", "spam", "looks spammy");
    expect(report.id).toBeGreaterThan(0);
    expect(report).toMatchObject({ slug: "some-slug", reason: "spam", note: "looks spammy" });
  });

  it("recordView dedupes per visitor/24h and ignores bots + prefetch", async () => {
    const tag = uniq();
    const pub = await publish({ name: `Backend Views ${tag}` });
    const ua = "Mozilla/5.0 (Windows NT 10.0) Chrome/120 Safari/537.36";
    const ip = `10.0.${Math.floor(Math.random() * 250)}.1`;
    await expect(recordView(pub.slug, ip, ua)).resolves.toEqual({ counted: true, views: 1 });
    await expect(recordView(pub.slug, ip, ua)).resolves.toEqual({ counted: false, views: 1 });
    await expect(recordView(pub.slug, ip, "Googlebot/2.1"))
      .resolves.toEqual({ counted: false, views: 1 });
    await expect(recordView(pub.slug, "10.9.9.9", ua,
      { headers: { "sec-purpose": "prefetch" } }))
      .resolves.toEqual({ counted: false, views: 1 });
    await expect(recordView(pub.slug, "10.9.9.8", ua))
      .resolves.toEqual({ counted: true, views: 2 });
    await expect(recordView("no-such-slug-xyz", ip, ua))
      .resolves.toEqual({ counted: false, views: 0 });
  });
});
