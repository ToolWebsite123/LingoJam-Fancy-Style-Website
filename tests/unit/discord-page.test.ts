import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { DISCORD_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  ANSI_COLORS,
  buildAnsiText,
  buildDiscordMarkdown,
  buildDiscordTimestamps,
  DISCORD_FIELDS,
  discordUtf16Length,
  discordUsernameProblem,
  sanitizeChannelName,
} from "@/lib/discord/discord";
import { applyCursiveDecoration } from "@/lib/cursive/cursiveOptions";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("discord font generator page", () => {
  it("lists 132 curated styles, registry unchanged 1626, unique outputs", () => {
    const config = getStyleToolConfig("discord-fonts");
    expect(config.styleIds).toHaveLength(132);
    expect(new Set(config.styleIds).size).toBe(132);
    for (const id of config.styleIds) {
      expect(getStyleById(id), id).toBeDefined();
    }
    expect(TEXT_STYLES.length).toBe(1626);
    expect(config.seoTitle).toContain("132 Copy & Paste");
    expect(config.relatedToolUrls).toContain("/tiktok-fonts");
    for (const sample of ["Hello World 2026", "Hi BHRZ egho 019! 🔥"]) {
      const outputs = config.styleIds.map((id) =>
        getStyleById(id)!.transform(sample),
      );
      expect(new Set(outputs).size, sample).toBe(132);
    }
  });

  it("safe set honest; enclosed/zalgo/regional/upside-down risky", () => {
    for (const id of [
      "bold",
      "bold-sans",
      "bold-italic",
      "sans-bold-italic",
      "italic",
      "sans-italic",
      "clean-sans",
      "aesthetic-spaced",
      "small-caps",
      "small-text",
      "monospace",
      "fullwidth",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe(
        "safe",
      );
    }
    for (const id of [
      "squared",
      "negative-circle",
      "negative-squared",
      "regional-indicator",
      "zalgo",
      "glitch-text",
      "upside-down",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe(
        "risky",
      );
    }
  });

  it("field limits are UTF-16 aware: display/nickname 32, bio 190", () => {
    const byId = Object.fromEntries(DISCORD_FIELDS.map((f) => [f.id, f]));
    expect(byId.display!.limit).toBe(32);
    expect(byId.nickname!.limit).toBe(32);
    expect(byId.bio!.limit).toBe(190);
    const styled = getStyleById("bold-sans")!.transform("Shadow Fox 07");
    expect(discordUtf16Length(styled)).toBeGreaterThan("Shadow Fox 07".length);
    expect(discordUtf16Length(styled)).toBe(styled.length);
  });

  it("username validator rejects fancy/caps, accepts lowercase format", () => {
    expect(discordUsernameProblem("shadow.fox_07")).toBeNull();
    expect(discordUsernameProblem("ShadowFox")).toContain("lowercase");
    expect(discordUsernameProblem("𝓼𝓱𝓪𝓭𝓸𝔀")).toContain("rejected");
    expect(discordUsernameProblem("a")).toContain("at least 2");
    expect(discordUsernameProblem("a..b")).toContain("period");
    expect(discordUsernameProblem("bad name!")).toContain("Only lowercase");
  });

  it("channel sanitizer shows exact saved result", () => {
    expect(sanitizeChannelName("General Chat!")).toBe("general-chat");
    expect(sanitizeChannelName("  Announcements & News  ")).toBe(
      "announcements-news",
    );
    expect(sanitizeChannelName("『Rules』")).toBe("『rules』");
    expect(sanitizeChannelName("🔥🔥")).toBe("");
    expect(sanitizeChannelName("a__b  c--d")).toBe("a-b-c-d");
  });

  it("markdown generator covers bold/italic/underline/strike/spoiler/code/heading/quote", () => {
    const outputs = Object.fromEntries(
      buildDiscordMarkdown("Hello").map((o) => [o.id, o.value]),
    );
    expect(outputs.bold).toBe("**Hello**");
    expect(outputs.italic).toBe("*Hello*");
    expect(outputs.underline).toBe("__Hello__");
    expect(outputs.strike).toBe("~~Hello~~");
    expect(outputs.spoiler).toBe("||Hello||");
    expect(outputs.code).toBe("`Hello`");
    expect(outputs["code-block"]).toBe("```\nHello\n```");
    expect(outputs.heading).toBe("# Hello");
    expect(outputs.quote).toBe("> Hello");
  });

  it("ANSI generator emits ansi block with escape codes", () => {
    const green = ANSI_COLORS.find((c) => c.id === "green")!;
    expect(buildAnsiText("Hello", green)).toBe(
      "```ansi\n\u001b[32mHello\u001b[0m\n```",
    );
    expect(buildAnsiText("Hello", green, true)).toContain("\u001b[1;32m");
    expect(ANSI_COLORS.length).toBeGreaterThanOrEqual(14);
  });

  it("timestamp generator emits all <t:unix:X> variants", () => {
    const date = new Date("2026-12-25T18:00:00Z");
    const rows = buildDiscordTimestamps(date);
    const unix = Math.floor(date.getTime() / 1000);
    expect(rows.map((r) => r.format)).toEqual([
      "R",
      "F",
      "f",
      "D",
      "d",
      "T",
      "t",
    ]);
    for (const row of rows) {
      expect(row.value).toBe(`<t:${unix}:${row.format}>`);
      expect(row.preview.length).toBeGreaterThan(0);
    }
  });

  it("decoration never double-wraps", () => {
    const once = applyCursiveDecoration("Hello", "hearts");
    expect(once).toBe("♡ Hello ♡");
    expect(applyCursiveDecoration(once, "hearts")).toBe(once);
  });

  it("24 gaming image fonts with licences", () => {
    expect(DISCORD_IMAGE_FONTS).toHaveLength(24);
    expect(new Set(DISCORD_IMAGE_FONTS.map((f) => f.slug)).size).toBe(24);
    for (const font of DISCORD_IMAGE_FONTS) {
      expect(["OFL", "Apache 2.0"]).toContain(font.licence);
    }
  });
});
