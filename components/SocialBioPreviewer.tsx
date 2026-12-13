"use client";

import { useMemo, useState } from "react";
import {
  Camera,
  CornerDownLeft,
  Gamepad2,
  Music2,
  RotateCcw,
  Shield,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { TEXT_STYLES } from "@/lib/unicode/registry";
import { cn } from "@/lib/utils/cn";

type SocialProfileTab = "instagram" | "tiktok" | "gaming";

interface ProfileTabConfig {
  id: SocialProfileTab;
  label: string;
  handle: string;
  nameLabel: string;
  bioLabel: string;
  nameLimit: number;
  bioLimit: number;
  defaultName: string;
  defaultBio: string;
  templates: readonly {
    id: string;
    label: string;
    name: string;
    bio: string;
    nameStyleId: string;
    bioStyleId: string;
  }[];
}

const PROFILE_TABS_BY_ID: Record<SocialProfileTab, ProfileTabConfig> = {
  instagram: {
    id: "instagram",
    label: "Instagram Bio",
    handle: "@lingojam.creator",
    nameLabel: "Display name",
    bioLabel: "Bio lines (Enter for new line)",
    nameLimit: 30,
    bioLimit: 150,
    defaultName: "LingoJam Studio",
    defaultBio:
      "Digital Creator & Typography\n✨ Daily aesthetic ideas\n📍 Crafted in browser",
    templates: [
      {
        id: "ig-creator",
        label: "Creator Bio",
        name: "LingoJam Studio",
        bio: "Digital Creator & Typography\n✨ Daily aesthetic ideas\n📍 Crafted in browser",
        nameStyleId: "bold-sans",
        bioStyleId: "small-caps",
      },
      {
        id: "ig-aesthetic",
        label: "Minimal Aesthetic",
        name: "dreamy studio",
        bio: "soft visuals & moodboards\n♡ est. 2026\n↓ latest links",
        nameStyleId: "script",
        bioStyleId: "italic",
      },
      {
        id: "ig-brand",
        label: "Clean Brand",
        name: "NOVA DESIGN",
        bio: "Modern Brand Identity\n✦ Worldwide Clients\nDM for collabs",
        nameStyleId: "bold",
        bioStyleId: "monospace",
      },
    ],
  },
  tiktok: {
    id: "tiktok",
    label: "TikTok Profile",
    handle: "@lingojam_edits",
    nameLabel: "Profile nickname",
    bioLabel: "TikTok bio (80-char limit)",
    nameLimit: 30,
    bioLimit: 80,
    defaultName: "LingoJam Edits",
    defaultBio: "daily edits & viral hooks ✨\nnew drops every day ↓",
    templates: [
      {
        id: "tt-edits",
        label: "Edits Creator",
        name: "LingoJam Edits",
        bio: "daily edits & viral hooks ✨\nnew drops every day ↓",
        nameStyleId: "bold-sans",
        bioStyleId: "small-caps",
      },
      {
        id: "tt-vlogs",
        label: "Daily Vlogs",
        name: "Zara Vlogs",
        bio: "coffee + city walks ☕\nfollow for daily vibes ♡",
        nameStyleId: "bold-script",
        bioStyleId: "italic",
      },
      {
        id: "tt-gaming",
        label: "Clip Channel",
        name: "APEX CLIPS",
        bio: "top clutch moments ⚡\nlive every night 9PM",
        nameStyleId: "gothic",
        bioStyleId: "bold-sans",
      },
    ],
  },
  gaming: {
    id: "gaming",
    label: "Gaming ID",
    handle: "SQUAD · RANKED",
    nameLabel: "Gaming ID / IGN",
    bioLabel: "Profile signature / Clan motto",
    nameLimit: 24,
    bioLimit: 90,
    defaultName: "Shadow King",
    defaultBio: "⚔️ IGL & Sniper Main\nClan: Royal Wolves\nNo mercy in ranked 🔥",
    templates: [
      {
        id: "gm-pro",
        label: "Pro Sniper",
        name: "Shadow King",
        bio: "⚔️ IGL & Sniper Main\nClan: Royal Wolves\nNo mercy in ranked 🔥",
        nameStyleId: "gothic",
        bioStyleId: "small-caps",
      },
      {
        id: "gm-royal",
        label: "Royal Clan",
        name: "Nova Legend",
        bio: "♛ Clan Leader · Tier Ace\nSquad open for tryouts\nGGs only ⚡",
        nameStyleId: "bold",
        bioStyleId: "bold-sans",
      },
      {
        id: "gm-clean",
        label: "Esports Tag",
        name: "VEX.PRO",
        bio: "FPS / Battle Royale\nK/D 4.8 · Season 12\nDiscord: vex_pro",
        nameStyleId: "monospace",
        bioStyleId: "plain",
      },
    ],
  },
};

const PROFILE_TABS: readonly ProfileTabConfig[] = [
  PROFILE_TABS_BY_ID.instagram,
  PROFILE_TABS_BY_ID.tiktok,
  PROFILE_TABS_BY_ID.gaming,
];

const PREVIEW_STYLE_IDS = [
  "plain",
  "bold-sans",
  "bold",
  "small-caps",
  "script",
  "bold-script",
  "italic",
  "gothic",
  "monospace",
  "bubble",
  "vaporwave",
  "symbol-wings",
] as const;

const BRAILLE_BLANK = "\u2800";

function transformPreservingLineBreaks(
  raw: string,
  styleId: string,
  keepBlankLinesForSocial: boolean,
): string {
  const normalized = raw.replace(/\r\n/g, "\n");
  const style =
    styleId === "plain"
      ? undefined
      : TEXT_STYLES.find((item) => item.id === styleId);

  return normalized
    .split("\n")
    .map((line) => {
      if (line.trim().length === 0) {
        return keepBlankLinesForSocial ? BRAILLE_BLANK : "";
      }
      return style ? style.transform(line) : line;
    })
    .join("\n");
}

function getTabIcon(tabId: SocialProfileTab) {
  if (tabId === "instagram") return Camera;
  if (tabId === "tiktok") return Music2;
  return Gamepad2;
}

/**
 * Full-width Horizontal 2-Pane Live Social Bio & Profile Previewer Workbench.
 * - Tabs: Instagram Bio, TikTok Profile, and Gaming ID.
 * - Real-time multi-line Unicode styling with exact line-break preservation on copy.
 * - Optional invisible blank-line spacer toggle for Instagram/TikTok empty paragraphs.
 */
export function SocialBioPreviewer() {
  const [activeTab, setActiveTab] = useState<SocialProfileTab>("instagram");
  const [rawName, setRawName] = useState<string>(
    PROFILE_TABS_BY_ID.instagram.defaultName,
  );
  const [rawBio, setRawBio] = useState<string>(
    PROFILE_TABS_BY_ID.instagram.defaultBio,
  );
  const [nameStyleId, setNameStyleId] = useState<string>("bold-sans");
  const [bioStyleId, setBioStyleId] = useState<string>("small-caps");
  const [preserveEmptyLines, setPreserveEmptyLines] = useState<boolean>(false);

  const tabConfig = PROFILE_TABS_BY_ID[activeTab];

  const styledName = useMemo(() => {
    const clean = rawName.trim();
    if (!clean) return "";
    if (nameStyleId === "plain") return clean;
    const found = TEXT_STYLES.find((s) => s.id === nameStyleId);
    return found ? found.transform(clean) : clean;
  }, [rawName, nameStyleId]);

  const styledBioDisplay = useMemo(
    () => transformPreservingLineBreaks(rawBio, bioStyleId, false),
    [rawBio, bioStyleId],
  );

  const styledBioCopyPayload = useMemo(
    () =>
      transformPreservingLineBreaks(
        rawBio,
        bioStyleId,
        preserveEmptyLines && activeTab !== "gaming",
      ),
    [rawBio, bioStyleId, preserveEmptyLines, activeTab],
  );

  const fullProfileCopyPayload = useMemo(() => {
    const parts = [styledName, styledBioCopyPayload].filter(
      (part) => part.trim().length > 0,
    );
    return parts.join("\n");
  }, [styledName, styledBioCopyPayload]);

  const bioCharCount = rawBio.replace(/\r\n/g, "\n").length;
  const bioLineCount =
    rawBio.length === 0 ? 0 : rawBio.replace(/\r\n/g, "\n").split("\n").length;
  const isBioOverLimit = bioCharCount > tabConfig.bioLimit;
  const isNameOverLimit = rawName.trim().length > tabConfig.nameLimit;

  function handleResetTab() {
    setRawName(tabConfig.defaultName);
    setRawBio(tabConfig.defaultBio);
    setNameStyleId(activeTab === "gaming" ? "gothic" : "bold-sans");
    setBioStyleId("small-caps");
    setPreserveEmptyLines(false);
  }

  function handleApplyTemplate(
    template: ProfileTabConfig["templates"][number],
  ) {
    setRawName(template.name);
    setRawBio(template.bio);
    setNameStyleId(template.nameStyleId);
    setBioStyleId(template.bioStyleId);
  }

  function handleAppendSnippet(snippet: string) {
    setRawBio((prev) => `${prev}${snippet}`.slice(0, 260));
  }

  return (
    <section
      aria-labelledby="social-bio-previewer-heading"
      data-testid="social-bio-previewer"
      className="results-list-surface min-w-0 overflow-hidden rounded-3xl border border-border-subtle bg-bg-card"
    >
      {/* Top Workbench Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bg-subtle text-brand-primary"
          >
            <Smartphone className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3
              id="social-bio-previewer-heading"
              className="font-heading text-base font-bold tracking-tight text-text-main sm:text-lg"
            >
              Live Social Bio &amp; Profile Previewer
            </h3>
            <p className="text-xs text-text-secondary sm:text-[13px]">
              Preview your fancy Unicode text in real-time and copy with clean
              line breaks.
            </p>
          </div>
        </div>

        {/* 3-Platform Segmented Tab Switcher */}
        <div
          role="tablist"
          aria-label="Profile preview platforms"
          className="inline-flex flex-wrap items-center gap-1 rounded-full border border-border-subtle bg-bg-subtle/60 p-1"
        >
          {PROFILE_TABS.map((tab) => {
            const Icon = getTabIcon(tab.id);
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`social-preview-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition-colors",
                  isSelected
                    ? "bg-[#800F3A] text-white shadow-2xs"
                    : "text-text-secondary hover:text-brand-primary",
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal 2-Pane Studio Body */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left Pane: Realistic Live Profile Mockup Stage */}
        <div className="flex flex-col justify-between gap-4 border-b border-border-subtle bg-[#FFF8FB] p-5 sm:p-7 lg:border-r lg:border-b-0">
          {/* Active Platform Visual Mockup */}
          <div
            role="tabpanel"
            aria-label={`${tabConfig.label} live preview`}
            className="flex flex-1 items-center justify-center"
          >
            {activeTab === "instagram" ? (
              <div
                data-testid="social-preview-card-instagram"
                className="w-full max-w-[440px] space-y-4 rounded-2xl border border-border-subtle bg-bg-card p-5 shadow-[0_14px_34px_-18px_rgba(82,0,31,0.18)]"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-heading font-bold text-text-main">
                    {tabConfig.handle}
                  </span>
                  <span className="rounded-full bg-bg-subtle px-2.5 py-0.5 text-[10px] font-semibold text-brand-primary">
                    Instagram Bio
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div
                    aria-hidden="true"
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#52001F] via-[#800F3A] to-[#D94678] p-[2.5px]"
                  >
                    <span className="flex h-full w-full items-center justify-center rounded-full border-2 border-bg-card bg-bg-subtle font-display text-lg font-bold text-brand-primary">
                      LJ
                    </span>
                  </div>

                  <div className="grid flex-1 grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="font-heading text-sm font-bold text-text-main">
                        128
                      </p>
                      <p className="text-[11px] text-text-secondary">Posts</p>
                    </div>
                    <div>
                      <p className="font-heading text-sm font-bold text-text-main">
                        14.2K
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        Followers
                      </p>
                    </div>
                    <div>
                      <p className="font-heading text-sm font-bold text-text-main">
                        312
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        Following
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-border-subtle/70 pt-3">
                  <p
                    data-testid="social-preview-name-output"
                    className="font-unicode-preview text-sm font-bold text-text-main sm:text-[15px]"
                  >
                    {styledName || "Your Display Name"}
                  </p>
                  <p
                    data-testid="social-preview-bio-output"
                    className="font-unicode-preview whitespace-pre-line text-[13px] leading-[1.55] text-text-main sm:text-sm"
                  >
                    {styledBioDisplay || "Type your multi-line bio on the right…"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <span className="flex h-8 items-center justify-center rounded-lg bg-[#800F3A] text-xs font-semibold text-white">
                    Follow
                  </span>
                  <span className="flex h-8 items-center justify-center rounded-lg border border-border-subtle bg-bg-subtle/60 text-xs font-semibold text-text-main">
                    Message
                  </span>
                </div>
              </div>
            ) : activeTab === "tiktok" ? (
              <div
                data-testid="social-preview-card-tiktok"
                className="w-full max-w-[420px] space-y-3.5 rounded-2xl border border-border-subtle bg-bg-card p-5 text-center shadow-[0_14px_34px_-18px_rgba(82,0,31,0.18)]"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-text-secondary">
                    {tabConfig.handle}
                  </span>
                  <span className="rounded-full bg-bg-subtle px-2.5 py-0.5 text-[10px] font-semibold text-brand-primary">
                    TikTok Profile
                  </span>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div
                    aria-hidden="true"
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#52001F] to-[#D94678] font-display text-lg font-bold text-white shadow-sm"
                  >
                    LJ
                  </div>
                  <p
                    data-testid="social-preview-name-output"
                    className="font-unicode-preview text-base font-bold text-text-main"
                  >
                    {styledName || "Your TikTok Nickname"}
                  </p>
                </div>

                <div className="mx-auto grid max-w-[260px] grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="font-heading text-sm font-bold text-text-main">
                      48
                    </p>
                    <p className="text-[11px] text-text-secondary">Following</p>
                  </div>
                  <div>
                    <p className="font-heading text-sm font-bold text-text-main">
                      92.4K
                    </p>
                    <p className="text-[11px] text-text-secondary">Followers</p>
                  </div>
                  <div>
                    <p className="font-heading text-sm font-bold text-text-main">
                      1.2M
                    </p>
                    <p className="text-[11px] text-text-secondary">Likes</p>
                  </div>
                </div>

                <div className="flex justify-center">
                  <span className="inline-flex h-8 min-w-[116px] items-center justify-center rounded-lg bg-[#800F3A] px-5 text-xs font-semibold text-white">
                    Follow
                  </span>
                </div>

                <div className="border-t border-border-subtle/70 pt-3">
                  <p
                    data-testid="social-preview-bio-output"
                    className="font-unicode-preview whitespace-pre-line text-[13px] leading-[1.55] text-text-main sm:text-sm"
                  >
                    {styledBioDisplay || "Type your TikTok bio lines on the right…"}
                  </p>
                </div>
              </div>
            ) : (
              <div
                data-testid="social-preview-card-gaming"
                className="w-full max-w-[440px] space-y-4 rounded-2xl border border-[#800F3A]/40 bg-gradient-to-br from-[#1C0D15] via-[#2B1120] to-[#42122B] p-5 text-white shadow-[0_18px_40px_-18px_rgba(82,0,31,0.45)]"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-emerald-400"
                    />
                    ONLINE · RANKED LOBBY
                  </span>
                  <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-bold tracking-wide text-[#FCEAF1]">
                    LVL 88
                  </span>
                </div>

                <div className="flex items-center gap-3.5">
                  <div
                    aria-hidden="true"
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#F294B4]/40 bg-[#800F3A]/50 text-[#FCEAF1]"
                  >
                    <Shield className="h-7 w-7" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold tracking-[0.1em] text-[#F294B4] uppercase">
                      In-Game Player ID
                    </p>
                    <p
                      data-testid="social-preview-name-output"
                      className="font-unicode-preview mt-0.5 truncate text-lg font-bold text-white sm:text-xl"
                    >
                      {styledName || "Your Gaming ID"}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/12 bg-white/8 p-3.5">
                  <p className="mb-1 text-[10px] font-semibold tracking-[0.08em] text-[#FCEAF1]/70 uppercase">
                    Signature / Squad Bio
                  </p>
                  <p
                    data-testid="social-preview-bio-output"
                    className="font-unicode-preview whitespace-pre-line text-[13px] leading-[1.55] text-[#FDF5F8] sm:text-sm"
                  >
                    {styledBioDisplay || "Add your squad motto or bio lines…"}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                  <div className="rounded-xl bg-white/8 px-2 py-2">
                    <p className="font-heading font-bold text-white">4.8</p>
                    <p className="text-[#FCEAF1]/70">K/D Ratio</p>
                  </div>
                  <div className="rounded-xl bg-white/8 px-2 py-2">
                    <p className="font-heading font-bold text-white">64%</p>
                    <p className="text-[#FCEAF1]/70">Win Rate</p>
                  </div>
                  <div className="rounded-xl bg-white/8 px-2 py-2">
                    <p className="font-heading font-bold text-white">Ace</p>
                    <p className="text-[#FCEAF1]/70">Rank Tier</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Live Limit & Line-Break Readout Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-medium">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 font-semibold tabular-nums",
                  isBioOverLimit
                    ? "bg-rose-50 text-rose-800 ring-1 ring-rose-300/60"
                    : "bg-bg-card text-text-secondary ring-1 ring-border-subtle",
                )}
              >
                Bio: {bioCharCount} / {tabConfig.bioLimit} chars
              </span>
              <span className="rounded-full bg-bg-card px-2.5 py-0.5 text-text-secondary ring-1 ring-border-subtle tabular-nums">
                {bioLineCount} {bioLineCount === 1 ? "line" : "lines"}
              </span>
              {isNameOverLimit ? (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-900">
                  Name &gt; {tabConfig.nameLimit} chars
                </span>
              ) : null}
            </div>
            <span className="text-text-secondary">
              Simulated layout · Line breaks preserved
            </span>
          </div>
        </div>

        {/* Right Pane: Real-Time Multi-Line Editor & Copy Controls */}
        <div className="space-y-4 bg-bg-card p-5 sm:p-6">
          {/* Quick Multi-Line Templates for Active Platform */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
                <Sparkles
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>Templates:</span>
              </span>
              {tabConfig.templates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  data-testid={`social-preview-template-${tpl.id}`}
                  onClick={() => handleApplyTemplate(tpl)}
                  className="min-h-8 cursor-pointer rounded-full border border-border-subtle bg-[#FFF8FB] px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetTab}
              data-testid="social-preview-reset"
              className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-2.5 text-xs font-medium text-text-secondary transition-colors hover:border-brand-primary hover:text-brand-primary"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          {/* Display Name / Gaming ID + Font Style */}
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_185px]">
            <div>
              <label
                htmlFor="social-preview-name-input"
                className="mb-1.5 block text-xs font-semibold text-text-secondary"
              >
                {tabConfig.nameLabel}
              </label>
              <input
                id="social-preview-name-input"
                type="text"
                maxLength={60}
                value={rawName}
                onChange={(e) => setRawName(e.target.value)}
                data-testid="social-preview-name-input"
                placeholder="Type your display name or ID…"
                className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FFF8FB] px-3.5 text-sm font-medium text-text-main transition-colors focus:border-brand-primary focus:bg-bg-card focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="social-preview-name-style"
                className="mb-1.5 block text-xs font-semibold text-text-secondary"
              >
                Name style
              </label>
              <select
                id="social-preview-name-style"
                value={nameStyleId}
                onChange={(e) => setNameStyleId(e.target.value)}
                data-testid="social-preview-name-style"
                className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FFF8FB] px-3 text-sm text-text-main transition-colors focus:border-brand-primary focus:bg-bg-card focus:outline-none"
              >
                {PREVIEW_STYLE_IDS.map((id) => {
                  const found = TEXT_STYLES.find((s) => s.id === id);
                  return (
                    <option key={id} value={id}>
                      {id === "plain" ? "Keep as typed" : found?.name}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Multi-Line Bio Editor + Line-Break Helpers */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="social-preview-bio-input"
                className="text-xs font-semibold text-text-secondary"
              >
                {tabConfig.bioLabel}
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleAppendSnippet("\n")}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border-subtle bg-[#FFF8FB] px-2 py-0.5 text-[11px] font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:text-brand-primary"
                >
                  <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                  <span>Line break</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAppendSnippet("\n✦ ────── ✦\n")}
                  className="inline-flex cursor-pointer items-center rounded-md border border-border-subtle bg-[#FFF8FB] px-2 py-0.5 text-[11px] font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:text-brand-primary"
                >
                  + Divider
                </button>
              </div>
            </div>

            <textarea
              id="social-preview-bio-input"
              rows={4}
              maxLength={260}
              value={rawBio}
              onChange={(e) => setRawBio(e.target.value)}
              data-testid="social-preview-bio-input"
              placeholder="Write or paste your fancy bio across multiple lines…"
              className="w-full resize-y rounded-xl border border-border-subtle bg-[#FFF8FB] px-3.5 py-2.5 text-sm leading-relaxed text-text-main transition-colors focus:border-brand-primary focus:bg-bg-card focus:outline-none"
            />
          </div>

          {/* Bio Font Style + Blank-Line Spacer Option */}
          <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
            <div>
              <label
                htmlFor="social-preview-bio-style"
                className="mb-1.5 block text-xs font-semibold text-text-secondary"
              >
                Bio font style
              </label>
              <select
                id="social-preview-bio-style"
                value={bioStyleId}
                onChange={(e) => setBioStyleId(e.target.value)}
                data-testid="social-preview-bio-style"
                className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FFF8FB] px-3 text-sm text-text-main transition-colors focus:border-brand-primary focus:bg-bg-card focus:outline-none"
              >
                {PREVIEW_STYLE_IDS.map((id) => {
                  const found = TEXT_STYLES.find((s) => s.id === id);
                  return (
                    <option key={id} value={id}>
                      {id === "plain" ? "Keep as typed (Plain)" : found?.name}
                    </option>
                  );
                })}
              </select>
            </div>

            {activeTab !== "gaming" ? (
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-border-subtle bg-[#FFF8FB] px-3 text-xs font-medium text-text-main transition-colors hover:border-brand-primary/40">
                <input
                  type="checkbox"
                  checked={preserveEmptyLines}
                  onChange={(e) => setPreserveEmptyLines(e.target.checked)}
                  data-testid="social-preview-spacer-toggle"
                  className="h-4 w-4 cursor-pointer accent-brand-primary"
                />
                <span>Keep blank lines on IG/TikTok</span>
              </label>
            ) : (
              <div className="flex min-h-11 items-center rounded-xl border border-dashed border-border-strong bg-bg-subtle/35 px-3 text-xs font-medium text-text-secondary">
                Tip: Copy ID or full squad bio below
              </div>
            )}
          </div>

          {/* Primary Copy Actions (Preserving Exact Line Breaks) */}
          <div className="grid gap-2.5 pt-1 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
            <CopyButton
              text={styledBioCopyPayload}
              label="Copy Bio (Line Breaks)"
              copiedLabel="Bio Copied ✓"
              ariaLabel="Copy styled bio preserving line breaks"
              variant="primary"
              size="md"
              fullWidth
              testId="social-preview-copy-bio"
              className="rounded-full font-semibold"
            />
            <CopyButton
              text={styledName}
              label={activeTab === "gaming" ? "Copy ID" : "Copy Name"}
              copiedLabel="Copied ✓"
              ariaLabel="Copy styled display name or gaming ID"
              variant="outline"
              size="md"
              testId="social-preview-copy-name"
              className="rounded-full border-border-strong bg-bg-card font-semibold text-text-main hover:border-brand-primary hover:bg-bg-subtle hover:text-brand-primary"
            />
            <CopyButton
              text={fullProfileCopyPayload}
              label="Copy All"
              copiedLabel="Copied ✓"
              ariaLabel="Copy name and multi-line bio together"
              variant="outline"
              size="md"
              testId="social-preview-copy-all"
              className="rounded-full border-border-strong bg-bg-card font-semibold text-text-main hover:border-brand-primary hover:bg-bg-subtle hover:text-brand-primary"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
