# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# Modern Fancy Text Generator & Unicode Tools Platform

**Project Type:** SEO-focused Web Application / Online Utility Tools  
**Working Brand Name:** LingoJam (approved per product owner v1.7 for `https://lingojam.online`)  
**Brand Deadline:** Brand and domain approved (`LingoJam` / `https://lingojam.online`) and centralized in `lib/config/brand.ts` (including original LingoJam logo, favicon, manifest, and dedicated Open Graph cards).  
**Domain:** https://lingojam.online  
**Technology:** Next.js + TypeScript + Tailwind CSS  
**Deployment:** Cloudflare Workers  
**Primary Audience:** USA, UK, India, Pakistan and Global  
**Business Model:** Free tools + Google AdSense + future monetization  
**Document Version:** 1.9  
**Previous Version:** 1.8  
**Project Status:** New project — development from zero

---

# 1. PROJECT OVERVIEW

## 1.1 Product Vision

Build a modern, fast, beautiful and SEO-friendly online Fancy Text Generator platform.

The website will allow users to enter normal text and instantly transform it into multiple Unicode text styles that can be copied and pasted into social media profiles, gaming usernames, chats, websites and other applications.

The product should offer a better and more modern user experience than traditional text generators.

The reference screenshot provided by the client shows the basic concept:

- Normal text input on one side.
- Automatically generated fancy text on the other side.
- Multiple styles generated instantly.
- Users can copy generated results.

IMPORTANT: The screenshot is a functional reference only. Do not copy LingoJam's branding, logo, exact layout, colors, CSS, text or visual identity.

Build an original product with a completely different interface and interaction system.

## 1.2 Main Goals

1. Create a powerful Fancy Text Generator.
2. Generate Unicode styles instantly.
3. Provide one-click copying.
4. Support desktop, tablet and mobile.
5. Create dedicated SEO landing pages for individual tools.
6. Build gaming name generators.
7. Build text translators and converters.
8. Offer a platform compatibility checker.
9. Create an architecture that supports 100+ tools.
10. Monetize through advertisements without damaging UX.

## 1.3 Target Users

- Instagram users.
- TikTok creators.
- Facebook users.
- Discord users.
- WhatsApp users.
- Free Fire players.
- PUBG and BGMI players.
- Roblox players.
- Content creators.
- People creating stylish usernames and nicknames.
- Users who want Unicode text for bios and messages.

## 1.4 Product Principles

- Fast: transformations happen in the browser.
- Simple: users should understand the interface immediately.
- Beautiful: modern visual design.
- Useful: every tool must work correctly.
- Accessible: readable labels and keyboard support.
- SEO-friendly: each valuable tool has its own landing page.
- Original: independent branding and implementation.

---

# 2. DESIGN AND BRAND IDENTITY

## 2.1 Design Direction

Create a premium, balanced modern design-tool interface (inspired by Linear, Raycast, and Framer — clean, confident, warm, with a few memorable typographic and micro-interaction details rather than generic templates or over-design).

Do not make the interface look like an old-fashioned utility website.

## 2.2 Color Palette

**Light Theme Only in MVP** (Dark Mode theme toggle returns to Phase 6 per Section 19).

| Element | Color |
|---|---|
| Main background (warm off-white) | `#FAFAF7` |
| Card / Surface background | `#FFFFFF` |
| Row hover highlight | `#F3F1FF` |
| Subtle neutral fill | `#F1EFE9` |
| Single brand accent (rich violet) | `#6D4AFF` (hover button fill `#5B38F5`) |
| Main text / Headings (deep ink) | `#0F0F14` |
| Secondary text | `#5B5B66` |
| Hairline borders | `#E8E6DF` (strong `#D6D3C9`) |

Rules:
- Use `#6D4AFF` strictly for the compact hero band (subtle violet gradient), active category highlight, font-size slider accent, active view toggle, focus rings, and `"Copied"` / favorited ♡ states.
- No heavy gradients on buttons or cards; keep the workspace crisp, airy, and readable on warm `#FAFAF7`.
- All color combinations must meet WCAG AA contrast.

## 2.3 Typography

Strictly **2 self-hosted font families** loaded via Next.js `next/font/local`:
- **Inter** (weights 400, 500, 600, 700) for interface text and readable body copy.
- **Plus Jakarta Sans** (weights 500, 600, 700, 800) for crisp geometric SaaS headings.
- Appropriate system fallbacks for Unicode preview rendering and zero external font requests.

## 2.4 Design Rules

- Rounded cards.
- Consistent spacing.
- Clean typography.
- Smooth but lightweight transitions.
- Clear hover and focus states.
- Attractive empty states.
- Responsive navigation.
- No excessive animation.
- No unnecessary gradients.
- No copied competitor interface.

## 2.5 Main Navigation

Desktop navigation:

- Home
- Font Generator
- Text Styles
- Social Media
- Gaming Names
- Text Translators
- Blog

Right side:
- Client-side Search icon (opens responsive search across all live tools & all 45 styles — promoted to MVP+ in v1.7)
- Favorites icon with live count badge (jumps to saved `localStorage` Favorites — promoted to MVP+ in v1.7)
- Theme toggle (deferred to Phase 6; Light Mode only in MVP)

Header surface: Fixed-height `64px` frosted glass (`#FAFAF7/85` + backdrop blur), logo on the left, 4–5 live nav links on ONE single line (labels must never wrap to two lines), collapsing into a hamburger menu button below `1024px`.

IMPORTANT:
- A navigation item is shown only when at least one live, working page exists in that section. For example, "Gaming Names" and "Text Translators" appear only after their first tools are launched.
- Do not link to pages that do not exist yet.

Mobile navigation:
- Logo
- Search icon (Phase 3 only)
- Menu button

## 2.6 Header Search

PHASE: Phase 3 (post-launch). Not part of the MVP.

Implement a client-side search system.

The search must use a prebuilt local index containing all available:
- Tool names.
- Style names.
- Categories.
- Primary and secondary keywords.
- Relevant search terms.

Search behavior:
1. User enters a search query.
2. Search the local index.
3. Display matching tools and styles.
4. Allow users to open the relevant page or select a style.
5. Provide a useful empty state when no results match.

Requirements:
- No server request for normal search operations.
- No external search API.
- No database requirement.
- Search should work immediately after the application loads.
- Support partial matching and case-insensitive queries.
- Keep the index synchronized with the Master Tool Registry.

---

# 3. HOMEPAGE REQUIREMENTS

Homepage URL: /

The homepage is the primary Fancy Text Generator landing page and targets the main keyword "fancy text generator".

## 3.1 Hero Section (Compact Tool-First Accent Band)

- Compact full-width accent band (**max ~140px tall**) using the single `#6D4AFF` violet accent with a subtle gradient and crisp white high-contrast text.
- Main heading (`<h1>`, desktop ~36–40px, mobile ~26–28px, tight line-height) keeping the primary SEO keyword `"Fancy Text Generator"` at the start:
  `"Fancy Text Generator — make your text stand out"` (`stand out` styled in italic Instrument Serif).
- One concise supporting line below; zero bloated vertical whitespace so the live tool (sticky input bar, Top Nicknames box, and style cards) is immediately visible above the fold without scrolling.

## 3.2 Main Generator Interface (Tool-First Two-Column Studio)

Layout:

Tool-first workspace on warm off-white (`#FAFAF7`) using NovaText's typography (`Plus Jakarta Sans` + `Instrument Serif`) and single `#6D4AFF` accent:

1. **Sticky Live Input Bar** (sticks directly below the `64px` header while scrolling):
   - Large search-style text input with leading icon (`"Type your name or text…"`).
   - Clear `(×)` icon inside the input and live character counter (`0 / 1,000`).
   - `"Copy All"` button on the right (copies the active filtered styles cleanly).

2. **Empty Input State (Initial Load & After Clear):**
   - When the input is empty (or whitespace only), hide generated results, Top Nicknames, and category navigation, and display a clean centered empty-state prompt card inviting the user to type or paste text.
   - `"Copy All"` is disabled until text is entered.

3. **Active Results Workspace (Shown Immediately When User Types):**
   - **Top Nicknames Showcase Box** (homepage): Displays 5 decorated combinations of the live text with one-click copy and a `"Generate another"` shuffle button.
   - **Pill-Shaped Category Navigation** (above the toolbar and style grid on the homepage): Displays `All Styles`, `Popular`, `Bold`, `Italic`, `Cursive`, `Gothic`, `Bubble`, `Small Text`, `Decorative`, `Symbols`, `Glitch`, and `Zalgo` (plus `Favorites` when saved), each with a live count badge from `TEXT_STYLES`. Wraps cleanly on desktop and scrolls horizontally on mobile without page overflow. Switching categories preserves user input.
   - **Generator Toolbar:** Active category title + live matching count, inline `Filter styles…` search box, `"Aa"` preview font-size slider (`14–28px`, default `18px`, persisted in `localStorage`), and **Grid / List view toggle** (persisted in `localStorage`).
   - **Grid View (default):** Full-width `4`-column desktop card grid (`2` columns on tablet, `1–2` columns on mobile), showing 12 cards initially (3 full desktop rows) plus a `"Show all N styles"` lazy-load button. Each card has consistent height, small uppercase style name + `(i)` compatibility tooltip top-left, Favorite `♡` top-right, large centered transformed text preview as the main focus, full-width Copy button at bottom, subtle border/shadow, and smooth hover lift animation.
   - **List View:** Single clean hairline-divided container, one row per style with generated text on the left and Favorite `♡` + Copy on the right.
   - Compact one-line muted accessibility notice under results with `"Copy plain text"` action link.

4. **Floating Back-to-Top Button:** Fixed bottom-right, appearing only after scrolling down.

5. **Mobile & Tablet (`< 1024px`):**
   - Sticky input bar at top; when typing, horizontally scrollable category pills, Top Nicknames, compact toolbar, and responsive results grid (`1–2` columns on mobile, `2` on tablet).
   - **Zero horizontal page overflow at every viewport width from `320px` to `1920px`.**
   - Tap targets at least `44px`.

DEFERRED TO PHASE 3:
- Recent input/style history.
- Header client-side search & style search field.

Do not show history or search controls in the MVP. They appear only when built in Phase 3.

## 3.3 Generator Interaction (Instant Live Preview)

Initial load:
1. When the input is empty, hide generated results and category pills and display a clean empty-state prompt card; `"Copy All"` is disabled.
2. Restore saved `localStorage` preferences safely (favorites list, recent history, preview font size `14–28px`, and Grid/List view mode) without crashing in private browsing or causing hydration mismatches.

As the user interacts:
1. Typing or pasting immediately reveals the category pills, Top Nicknames, generator toolbar, and responsive 4-column card grid — updating ALL visible styles and the character counter (`0 / 1,000`) live in the browser with zero server calls.
2. Clicking **Clear (`×`)** resets the input to empty, hides category pills and results, and returns cleanly to the empty-state prompt.
3. Clicking **Generate another** in the Top Nicknames box rotates/shuffles 5 new decorated combinations immediately.
4. Clicking any pill category (`All Styles`, `Popular`, `Bold`, `Italic`, `Cursive`, `Gothic`, `Bubble`, `Small Text`, `Decorative`, `Symbols`, `Glitch`, `Zalgo`, or `Favorites`) filters results immediately while preserving the user's input text.
5. Typing in **`Filter styles…`** (or opening the Header Search modal) filters styles immediately across style names and category metadata, updating the toolbar count and `Copy All` scope.
6. Dragging the **`Aa` font size slider (`14–28px`)** or switching **Grid / List view** updates previews immediately and persists safely in `localStorage`.
7. Clicking the **`♡` favorite icon** toggles that style in `localStorage` Favorites (updating the Header Favorites count badge and Favorites pill live) without triggering copy.
8. Clicking any style card/row or its **Copy** button copies the text to clipboard, flashes subtle accent confirmation, shows the bottom-center `"Copied ✓"` toast, and announces to screen readers.

No page reload.

No unnecessary server requests.

## 3.4 Input Limits

Main generator input:
- Maximum length: 1,000 characters.
- Show the current character count.
- Display the maximum allowed character count.
- Prevent additional input beyond the limit.
- Display a clear message when the limit is reached.
- Preserve the text already entered.

Zalgo and glitch generators:
- Maximum combining marks per character: 10.
- Prevent unlimited combining-mark generation.
- Validate input before transformation.
- Prevent excessive DOM updates.
- Ensure the browser remains responsive.

When the input is long and many styles are available:
- Use virtualization or lazy rendering.
- Render only visible result cards where practical.
- Avoid rendering unnecessary off-screen cards.
- Preserve the user's current scroll position.
- Ensure category filtering still works correctly.

## 3.5 Style Categories

Displayed as a sticky `"Browse categories"` sidebar with icon + label + live count on desktop (`>= 1024px`) and a horizontally scrollable chip row on mobile/tablet (`< 1024px`):

- All
- Favorites (dynamic `localStorage` saved styles)
- Popular
- Bold
- Italic
- Cursive
- Gothic
- Bubble
- Small
- Decorative
- Symbols
- Special
- Aesthetic

(Special includes monospace, vaporwave, fullwidth, glitch/zalgo, upside down, mirror and reversed styles; Aesthetic highlights soft calligraphy, spaced small caps, fullwidth, hearts, and sparkle styles. All counts come dynamically from the central style registry.)

## 3.6 Homepage Sections

Below the tool workspace (always visible, for SEO, rendered in our calm `~680px` editorial typography style):

1. How to Use (3 horizontal steps with large Instrument Serif numerals).
2. Dedicated Font & Social Media Tools (live Phase 2 MVP routes only — never linking unbuilt pages).
3. What Is Unicode Fancy Text?
4. Compatibility Information.
5. Frequently Asked Questions (hairline accordion).
6. Footer.

Additional cross-link sections (such as Gaming Name Generators or Popular Text Translators) must be shown ONLY after the dedicated pages they link to are live. Do not show sections that link to pages that are not live yet.

---

# 4. FANCY TEXT GENERATOR ENGINE

This is the most important part of the application.

## 4.1 Core Requirement

Build a reusable Unicode transformation engine.

Every style should have:
- Unique ID.
- Display name.
- Category.
- Transformation function.
- Example output.
- Description.
- Compatibility notes.
- Dedicated page slug where applicable.

The implementation must use the Master Tool Registry in Section 10 to determine canonical tool URLs.

## 4.2 Required Styles

### Bold Styles
- Bold
- Bold Sans
- Bold Fraktur
- Bold Italic
- Mathematical Bold

### Italic Styles
- Italic
- Sans Italic
- Bold Italic

### Cursive Styles
- Script
- Bold Script
- Cursive
- Handwriting-style variants

### Gothic Styles
- Gothic
- Fraktur
- Bold Gothic
- Double-struck

### Bubble Styles
- Bubble
- Negative Circle
- Parenthesized
- Squared
- Negative Squared

### Small Text
- Small Caps
- Superscript
- Subscript
- Small Text
- Tiny Text

### Decorative Styles
- Star Decorated
- Heart Decorated
- Bracket Decorated
- Flower Decorated
- Arrow Decorated
- Crown Decorated

### Special Styles
- Vaporwave
- Fullwidth
- Monospace
- Upside Down
- Mirror Text
- Zalgo
- Glitch Text
- Reversed Text

### Symbol Styles
- ꧁ Text ꧂
- 『Text』
- ★ Text ★
- ♡ Text ♡
- ༺ Text ༻
- ༒ Text ༒
- 亗 Text 亗
- ×͜× Text

These are initial product requirements, not a claim that every transformation can be represented through a simple alphabet mapping.

## 4.3 Unicode Accuracy

IMPORTANT:

Do not pretend that fancy text is the same as installing an actual font.

Most styles are Unicode characters, not real downloadable font files.

The engine must:
- Handle uppercase letters.
- Handle lowercase letters.
- Preserve numbers where unsupported.
- Preserve punctuation.
- Preserve whitespace.
- Preserve unsupported characters.
- Handle emoji without corrupting them.
- Handle Unicode code points correctly.
- Handle combining marks safely.
- Provide fallback behavior.

Use Unicode-aware iteration rather than assuming every visible character is a single UTF-16 code unit.

For example, do not corrupt emoji or surrogate pairs.

IMPORTANT LANGUAGE LIMITATION:

Unicode bold, cursive, gothic and similar mathematical alphabet transformations are primarily designed for Latin (English) letters.

Do not claim that these transformations convert Urdu or Arabic letters into equivalent bold, cursive or gothic Unicode alphabets.

For Urdu and Arabic text:
- Preserve the original text.
- Offer decorative prefixes and suffixes.
- Offer symbols and borders.
- Allow decorative combinations around the original text.
- Do not replace Urdu or Arabic characters with unrelated Latin characters.

Future Urdu and Arabic support must include proper Right-to-Left (RTL) layout, text direction, input handling and rendering support.

## 4.4 Copy Functionality

Each result must include:
- Copy button.
- Copied feedback.
- Keyboard accessibility.
- Clipboard API support.
- Fallback copy method where possible.

Add a Copy All option, with clear behavior about whether it copies the currently filtered results or all available results.

## 4.5 Favorites

PHASE: Phase 2 (MVP Launch — promoted from Phase 3 in v1.6 together with the font-size slider and List/Grid toggle).

Allow users to:
- Favorite a style (`♡` icon in card corner / list row).
- Remove a favorite.
- View favorite styles via the `Favorites` category filter.

Use `localStorage` safely for anonymous users (surviving blocked storage in private browsing without crashing).

Do not require account registration in MVP.

## 4.6 Recent History

PHASE: Phase 2 (MVP+ — promoted from Phase 3 in v1.7 alongside Header Search and Favorites).

Store recently used inputs locally in `localStorage` (up to 6 unique entries, zero server transmission, safe private-browsing fallback) with one-click re-apply and Clear History control.
- Clear history.

Do not transmit user text to the server by default.

---

# 5. PLATFORM PREVIEW AND COMPATIBILITY

This feature will differentiate the product from basic generators.

PHASES:
- Section 5.1 (Platform Preview) and Section 5.2 (Compatibility Checker) are post-MVP features (Phase 4).
- Section 5.3 (Accessibility Warning and plain-text copy) is REQUIRED in the MVP (Phase 2).

## 5.1 Platform Preview

Create preview modes for:

- Instagram Bio
- Instagram Caption
- Discord Profile
- WhatsApp
- TikTok Bio
- Facebook
- X Profile

Display generated text in a simulated profile preview.

Make it clear that this is an approximation, not an official rendering of the third-party application.

## 5.2 Compatibility Checker

Allow users to select:
- Android
- iPhone
- Windows
- Discord
- Instagram
- Free Fire
- PUBG/BGMI

Show:
- Supported.
- Partially supported.
- Not verified.
- Potentially unsupported.

IMPORTANT:

Do not claim universal support without actual testing.

A character may display differently depending on:
- Operating system.
- Installed fonts.
- Application.
- Unicode version.
- Rendering engine.

Maintain compatibility data separately from the transformation engine.

## 5.3 Accessibility Warning

PHASE: MVP (Phase 2).

Display a useful notice on the homepage generator and on every tool page:

"Fancy Unicode text may not be accessible to screen readers. For important information, use normal readable text."

Provide an option to copy plain text.

---

# 6. TEXT CONVERTERS AND TRANSLATORS

Build a reusable converter framework.

These are separate tools from the Unicode font-style transformations in Section 4.

The following canonical tools must each have only one URL, defined in the Master Tool Registry.

Required tools:

1. Morse Code Translator.
2. Pig Latin Translator.
3. Old English Style Converter.
4. Binary Text Converter.
5. Text Reverser.
6. Unicode Text Converter.
7. Text Repeater.

The following transformations are already defined in Section 4 and must NOT receive additional URLs here:

- Upside Down Text.
- Mirror Text.
- Zalgo Text.
- Glitch Text.
- Small Text.
- Vaporwave Text.

IMPORTANT NAMING AND MEANING:

"Old English Style Converter" means converting Latin letters into a Gothic/Blackletter Unicode visual style.

It does NOT translate modern English into the historical Old English (Anglo-Saxon) language.

This distinction must be explained clearly:
- On the tool page.
- In the page introduction.
- In relevant FAQs.
- In examples.

## 6.1 Common Converter Requirements

Each tool should have:
- Input field.
- Output field.
- Clear button.
- Copy button.
- Live conversion where appropriate.
- Explanation.
- Examples.
- Related tools.

Converter implementations must be separate from the main Unicode style registry where their transformation logic is fundamentally different.

---

# 7. GAMING NAME GENERATORS

Create a separate gaming section.

These are post-MVP tools.

Required landing pages:

- Free Fire Stylish Name Generator.
- PUBG Stylish Name Generator.
- BGMI Stylish Name Generator.
- Roblox Username Generator.
- Gaming Nickname Generator.
- Clan Name Generator.

## 7.1 Features

Users should be able to:
- Enter their name.
- Generate decorated versions.
- Add symbols.
- Add prefixes.
- Add suffixes.
- Choose a category.
- Copy results.
- Favorite results.

## 7.2 Categories

- Pro Player Names.
- Cool Names.
- Attitude Names.
- Stylish Names.
- Short Names.
- Clan Names.
- Royal Names.
- Cute Names.
- Minimal Names.

## 7.3 Gaming Compatibility

Do not claim every generated name works in every game.

Game restrictions may include:
- Maximum name length.
- Unsupported Unicode characters.
- Restricted symbols.
- Naming policies.

Show verified limits only when supported by reliable current documentation or testing.

## 7.4 Urdu and Arabic Stylish Names

Future gaming name generators may support Urdu and Arabic names.

Requirements:
- Preserve original Urdu and Arabic characters.
- Offer decorative symbols and borders.
- Provide RTL support.
- Avoid claiming Latin Unicode font transformations work on Urdu or Arabic letters.
- Test shaping and rendering across supported browsers.

---

# 8. CUSTOM STYLE BUILDER

This is a post-MVP feature.

Add an advanced feature that lets users create their own decorated text.

Example:

Prefix: ꧁  
Text: Player  
Suffix: ꧂

Result:

꧁Player꧂

Allow:
- Prefix selection.
- Suffix selection.
- Symbol selection.
- Multiple decoration combinations.
- Live preview.
- Copy output.

The custom builder must not modify the original input.

---

# 9. PNG EXPORT

Future feature:

Allow users to download their styled text as PNG.

Settings:
- Text.
- Font style.
- Text color.
- Background color.
- Gradient background.
- Font size.
- Text alignment.
- Padding.
- Transparent background.

Use client-side rendering where practical.

Do not promise PNG export until the feature has been fully implemented and tested.

---

# 10. WEBSITE PAGES AND URL ARCHITECTURE

All final URLs must be clean, descriptive and lowercase.

All tool URLs must be at the root level.

Next.js route groups must not appear in public URLs.

For example:
- Correct: /cursive-font-generator
- Incorrect: /tools/cursive-font-generator
- Correct: /morse-code-translator
- Incorrect: /translators/morse-code-translator

## 10.1 Main Pages

/
 /about
 /contact
 /privacy-policy
 /cookie-policy
 /terms
 /disclaimer
 /accessibility
 /blog

### Contact Page Requirements

MVP (Phase 2):
- Show a contact email address on the /contact page.
- A contact form is optional in the MVP.

If a contact form is built:
- Submit it through a Cloudflare Worker endpoint.
- Protect it with Cloudflare Turnstile against spam.
- Validate and limit the length of every field.
- Do not store submitted messages or personal data in a database; forward the message to the site's contact email only.
- Show clear success and error states.
- Mention the form's data handling in the Privacy Policy.

## 10.2 Main Generator URL Decisions

The homepage `/` is the primary Fancy Text Generator page.

Its primary keyword is:

"fancy text generator"

The following URLs have conditional use:

### /font-generator

Only create this page if it targets a genuinely different search intent and offers:
- Different content.
- Different examples.
- Different FAQs.
- Distinct functionality or user value.

If it is substantially the same as the homepage, implement a permanent 301 redirect to `/`.

### /stylish-text-generator

Only create this page if it targets a genuinely different search intent and offers:
- Different content.
- Different examples.
- Different FAQs.
- Distinct functionality or user value.

If it duplicates the homepage's purpose and content, implement a permanent 301 redirect to `/`.

### /fancy-text-generator

Do NOT publish this page.

Implement a permanent 301 redirect:

`/fancy-text-generator` → `/`

Reason: The homepage already targets the same primary keyword and search intent.

Do not allow duplicate main-generator landing pages to compete against each other.

## 10.3 Individual Style Pages

/cursive-font-generator  
/bold-font-generator  
/italic-font-generator  
/gothic-font-generator  
/bubble-text-generator  
/small-text-generator  
/small-caps-generator  
/zalgo-text-generator  
/glitch-text-generator  
/vaporwave-text-generator  
/monospace-font-generator  
/upside-down-text  
/mirror-text-generator  
/fancy-symbols  
/decorated-text-generator

Each transformation must have one canonical URL only.

## 10.4 Platform Pages

/instagram-fonts  
/instagram-bio-fonts  
/discord-fonts  
/tiktok-fonts  
/whatsapp-fonts  
/facebook-fonts  
/x-fonts

## 10.5 Gaming Pages

/free-fire-stylish-name  
/pubg-stylish-name  
/bgmi-stylish-name  
/roblox-username-generator  
/gaming-name-generator  
/clan-name-generator

## 10.6 Translator Pages

/morse-code-translator  
/pig-latin-translator  
/old-english-text-generator  
/binary-text-converter  
/text-reverser  
/unicode-text-converter  
/text-repeater

The Text Reverser is the single canonical tool for reversing text.

Do not create a separate Reverse Text Generator URL.

Do not create duplicate pages for tools already defined in Section 10.3.

## 10.7 Blog Pages

/blog/best-instagram-bio-fonts  
/blog/free-fire-stylish-name-guide  
/blog/how-unicode-fancy-text-works  
/blog/gothic-text-guide  
/blog/why-fancy-text-shows-as-boxes  
/blog/urdu-stylish-names

Only publish pages with distinct user value and functionality.

Blog phases:
- Phase 2 (MVP): Build the blog structure (/blog listing page, /blog/[slug] template, metadata, Article schema, sitemap integration). The /blog page may be noindexed or hidden from navigation until the first article is published.
- Phase 3: Publish the first 2–3 articles, starting with articles that support live MVP tools (for example, /blog/best-instagram-bio-fonts, /blog/how-unicode-fancy-text-works and /blog/why-fancy-text-shows-as-boxes).
- Later phases: Publish articles that support the tools launched in each phase (for example, the Free Fire guide after the Free Fire tool is live).

## 10.8 Master Tool Registry

This is the authoritative registry of all dedicated tool landing pages.

Every tool must have:
- One unique canonical URL.
- One primary keyword.
- One category.
- One development phase.

Do not create multiple pages targeting the same primary keyword unless the search intent is genuinely different.

| Tool name | Final URL | Category | Primary keyword | Phase |
|---|---|---|---|---|
| Main Fancy Text Generator | / | Main Generator | fancy text generator | Phase 2 (MVP) |
| Cursive Font Generator | /cursive-font-generator | Font Styles | cursive font generator | Phase 2 (MVP) |
| Bold Font Generator | /bold-font-generator | Font Styles | bold font generator | Phase 2 (MVP) |
| Italic Font Generator | /italic-font-generator | Font Styles | italic font generator | Phase 2 (MVP) |
| Gothic Font Generator | /gothic-font-generator | Font Styles | gothic font generator | Phase 2 (MVP) |
| Bubble Text Generator | /bubble-text-generator | Font Styles | bubble text generator | Phase 2 (MVP) |
| Small Text Generator | /small-text-generator | Font Styles | small text generator | Phase 2 (MVP) |
| Upside Down Text | /upside-down-text | Text Styles | upside down text | Phase 2 (MVP) |
| Fancy Symbols | /fancy-symbols | Symbols | fancy symbols | Phase 2 (MVP) |
| Instagram Fonts | /instagram-fonts | Social Media | instagram fonts | Phase 2 (MVP) |
| Discord Fonts | /discord-fonts | Social Media | discord fonts | Phase 2 (MVP) |
| Small Caps Generator | /small-caps-generator | Font Styles | small caps generator | Phase 3 |
| Zalgo Text Generator | /zalgo-text-generator | Special Styles | zalgo text generator | Phase 3 |
| Glitch Text Generator | /glitch-text-generator | Special Styles | glitch text generator | Phase 3 |
| Vaporwave Text Generator | /vaporwave-text-generator | Special Styles | vaporwave text generator | Phase 3 |
| Monospace Font Generator | /monospace-font-generator | Font Styles | monospace font generator | Phase 3 |
| Mirror Text Generator | /mirror-text-generator | Text Styles | mirror text generator | Phase 3 |
| Decorated Text Generator | /decorated-text-generator | Text Styles | decorated text generator | Phase 3 |
| Instagram Bio Fonts | /instagram-bio-fonts | Social Media | instagram bio fonts | Phase 4 |
| TikTok Fonts | /tiktok-fonts | Social Media | tiktok fonts | Phase 4 |
| WhatsApp Fonts | /whatsapp-fonts | Social Media | whatsapp fonts | Phase 4 |
| Facebook Fonts | /facebook-fonts | Social Media | facebook fonts | Phase 4 |
| X Fonts | /x-fonts | Social Media | x fonts | Phase 4 |
| Free Fire Stylish Name Generator | /free-fire-stylish-name | Gaming | free fire stylish name | Phase 4 |
| PUBG Stylish Name Generator | /pubg-stylish-name | Gaming | pubg stylish name | Phase 4 |
| BGMI Stylish Name Generator | /bgmi-stylish-name | Gaming | bgmi stylish name | Phase 4 |
| Roblox Username Generator | /roblox-username-generator | Gaming | roblox username generator | Phase 4 |
| Gaming Nickname Generator | /gaming-name-generator | Gaming | gaming nickname generator | Phase 4 |
| Clan Name Generator | /clan-name-generator | Gaming | clan name generator | Phase 4 |
| Morse Code Translator | /morse-code-translator | Translators | morse code translator | Phase 5 |
| Pig Latin Translator | /pig-latin-translator | Translators | pig latin translator | Phase 5 |
| Old English Style Converter | /old-english-text-generator | Translators | old english text generator | Phase 5 |
| Text Reverser | /text-reverser | Translators | reverse text generator | Phase 5 |
| Binary Text Converter | /binary-text-converter | Translators | binary text converter | Phase 5 |
| Unicode Text Converter | /unicode-text-converter | Translators | unicode text converter | Phase 5 |
| Text Repeater | /text-repeater | Translators | text repeater | Phase 5 |

Phase values in this registry use the phase numbers defined in Section 19 (Phase 2 = MVP Launch). The phase of every tool must be the same in this registry and in Section 19. **v1.6 Scope Note:** All 11 MVP tool routes remain in Phase 2, while Favorites (`♡`), the preview font-size slider (`14–28px`), and the Grid/List view toggle (persisted in `localStorage`) are now included in Phase 2 (MVP). Recent history, header/style search, Phase 3–5 tool routes, and published blog articles remain in Phases 3–5.

Registry rules:

1. This table is the single source of truth for tool routes and page ownership.
2. Do not create duplicate canonical routes.
3. Do not create a second tool URL for the same transformation.
4. A style may appear in multiple categories in the homepage generator without receiving multiple landing pages.
5. The primary keyword must be unique in search intent.
6. Secondary keywords can be mapped to an existing page where appropriate.
7. If a proposed new page overlaps with an existing page, evaluate its intent before creating it.
8. Keep navigation, sitemap, internal links and header search synchronized with this registry.
9. Any registry change must also update the corresponding Next.js route and SEO metadata.
10. Any phase change must be made in both this registry and Section 19.
11. A tool page must not be published, linked or added to the sitemap before its phase is delivered and the tool works.

---

# 11. SEO REQUIREMENTS

SEO must be integrated into the architecture from the beginning.

## 11.1 On-Page SEO

Every indexable tool page must have:

- Unique title tag.
- Unique meta description.
- One clear H1.
- Logical H2/H3 hierarchy.
- Canonical URL.
- Open Graph tags.
- Relevant internal links.
- Useful original content.
- Relevant FAQs.
- Breadcrumb navigation.
- Mobile-friendly layout.

## 11.2 Tool Page Content Structure

Every dedicated tool page should follow:

1. Page heading.
2. Short introduction.
3. Tool interface above the fold.
4. How the tool works.
5. How to use the tool.
6. Real output examples.
7. Use cases.
8. Compatibility information.
9. Limitations.
10. Frequently asked questions.
11. Related tools.

Content length should be based on actual usefulness, not an arbitrary word count.

## 11.3 Technical SEO

Implement basic SEO during Phase 1.

Requirements:

- XML sitemap.
- robots.txt.
- Canonical tags.
- Correct HTTP status codes.
- Clean URLs.
- Metadata API.
- Structured data where appropriate.
- Correct index/noindex handling.
- Redirects.
- 404 page.
- Search Console verification during MVP Launch.

## 11.4 Schema

Use appropriate Schema.org types.

Potential types:
- WebApplication.
- SoftwareApplication.
- BreadcrumbList.
- Organization.
- WebSite.

FAQ structured data may be included where appropriate, but do not promise Google FAQ rich results.

Never create fake reviews or ratings.

## 11.5 Internal Linking

Each tool page should link to:
- Main generator.
- Parent category.
- 3–5 relevant tools.
- Related guides.

Create contextual links rather than adding hundreds of irrelevant links.

## 11.6 International SEO

Future supported languages:

- English.
- Urdu.
- Hindi.
- Spanish.
- Portuguese.
- Indonesian.
- Arabic.

Use appropriate language URLs and hreflang annotations when localized content is genuinely available.

Do not publish automatic translations without language review.

Urdu and Arabic implementations must include RTL support.

## 11.7 Missing Assets and Metadata

Required assets:

- Favicon.
- Appropriate favicon variants.
- Open Graph default image.
- Dedicated Open Graph image for each tool page.
- Web app manifest (`manifest.webmanifest`).
- Appropriate application icons.

Requirements:
- Use consistent branding.
- Ensure OG images are relevant to their respective pages.
- Generate or maintain OG assets using a reusable system where practical.
- Do not use unrelated or misleading preview images.
- Keep image dimensions and formats appropriate for social sharing.

---

# 12. TECHNICAL STACK AND ARCHITECTURE

## 12.1 Required Stack

| Layer | Technology |
|---|---|
| Framework | Next.js |
| Routing | App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Components | Reusable React components |
| Icons | Lucide React |
| Hosting | Cloudflare Workers |
| CDN | Cloudflare |
| DNS | Cloudflare DNS |
| Browser storage | localStorage |
| Analytics | Google Analytics 4 |
| SEO monitoring | Google Search Console |
| Version control | GitHub |
| Unit testing | Vitest |
| E2E testing | Playwright |
| Performance testing | Lighthouse CI |

## 12.2 Cloudflare Deployment

Use a Cloudflare-compatible Next.js deployment setup.

Preferred starting approach:
- Check the current Cloudflare-supported Next.js setup.
- Evaluate vinext compatibility.
- Run compatibility checks.
- Use Cloudflare Workers for deployment.
- Use OpenNext as a fallback if a required feature is not sufficiently supported.

Do not assume every Next.js package works in the Cloudflare runtime.

Keep all transformations client-side.

IMPORTANT VINEXT NOTE:

vinext is currently in beta.

At the beginning of implementation, run:

`npx vinext check`

Evaluate the output and verify compatibility with the required Next.js features.

If any essential project feature does not work correctly with vinext, use OpenNext with:

`@opennextjs/cloudflare`

Do not force an incompatible deployment architecture.

## 12.3 Suggested Folder Structure

Use Next.js App Router route groups to organize the project.

IMPORTANT:
Route groups must not appear in public URLs.

The final URL structure must match Section 10 and the Master Tool Registry.

Suggested structure:

```text
project-root/
│
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── not-found.tsx
│   ├── sitemap.ts
│   ├── robots.ts
│   │
│   ├── (static)/
│   │   ├── about/
│   │   │   └── page.tsx
│   │   ├── contact/
│   │   │   └── page.tsx
│   │   ├── privacy-policy/
│   │   │   └── page.tsx
│   │   ├── cookie-policy/
│   │   │   └── page.tsx
│   │   ├── terms/
│   │   │   └── page.tsx
│   │   ├── disclaimer/
│   │   │   └── page.tsx
│   │   └── accessibility/
│   │       └── page.tsx
│   │
│   ├── (tools)/
│   │   ├── cursive-font-generator/
│   │   │   └── page.tsx
│   │   ├── bold-font-generator/
│   │   │   └── page.tsx
│   │   ├── italic-font-generator/
│   │   │   └── page.tsx
│   │   ├── gothic-font-generator/
│   │   │   └── page.tsx
│   │   ├── bubble-text-generator/
│   │   │   └── page.tsx
│   │   ├── small-text-generator/
│   │   │   └── page.tsx
│   │   ├── small-caps-generator/
│   │   │   └── page.tsx
│   │   ├── zalgo-text-generator/
│   │   │   └── page.tsx
│   │   ├── glitch-text-generator/
│   │   │   └── page.tsx
│   │   ├── vaporwave-text-generator/
│   │   │   └── page.tsx
│   │   ├── monospace-font-generator/
│   │   │   └── page.tsx
│   │   ├── upside-down-text/
│   │   │   └── page.tsx
│   │   ├── mirror-text-generator/
│   │   │   └── page.tsx
│   │   ├── fancy-symbols/
│   │   │   └── page.tsx
│   │   └── decorated-text-generator/
│   │       └── page.tsx
│   │
│   ├── (platforms)/
│   │   ├── instagram-fonts/
│   │   │   └── page.tsx
│   │   ├── instagram-bio-fonts/
│   │   │   └── page.tsx
│   │   ├── discord-fonts/
│   │   │   └── page.tsx
│   │   ├── tiktok-fonts/
│   │   │   └── page.tsx
│   │   ├── whatsapp-fonts/
│   │   │   └── page.tsx
│   │   ├── facebook-fonts/
│   │   │   └── page.tsx
│   │   └── x-fonts/
│   │       └── page.tsx
│   │
│   ├── (gaming)/
│   │   ├── free-fire-stylish-name/
│   │   │   └── page.tsx
│   │   ├── pubg-stylish-name/
│   │   │   └── page.tsx
│   │   ├── bgmi-stylish-name/
│   │   │   └── page.tsx
│   │   ├── roblox-username-generator/
│   │   │   └── page.tsx
│   │   ├── gaming-name-generator/
│   │   │   └── page.tsx
│   │   └── clan-name-generator/
│   │       └── page.tsx
│   │
│   ├── (translators)/
│   │   ├── morse-code-translator/
│   │   │   └── page.tsx
│   │   ├── pig-latin-translator/
│   │   │   └── page.tsx
│   │   ├── old-english-text-generator/
│   │   │   └── page.tsx
│   │   ├── binary-text-converter/
│   │   │   └── page.tsx
│   │   ├── text-reverser/
│   │   │   └── page.tsx
│   │   ├── unicode-text-converter/
│   │   │   └── page.tsx
│   │   └── text-repeater/
│   │       └── page.tsx
│   │
│   └── blog/
│       ├── page.tsx
│       └── [slug]/
│           └── page.tsx
│
├── components/
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── GeneratorInput.tsx
│   ├── StyleCard.tsx
│   ├── StyleGrid.tsx
│   ├── CategoryTabs.tsx
│   ├── CopyButton.tsx
│   ├── FavoriteButton.tsx
│   ├── CharacterCounter.tsx
│   ├── CompatibilityChecker.tsx
│   ├── PlatformPreview.tsx
│   ├── FAQSection.tsx
│   └── Breadcrumbs.tsx
│
├── lib/
│   ├── unicode/
│   ├── generators/
│   ├── converters/
│   ├── compatibility/
│   ├── seo/
│   ├── search/
│   ├── constants/
│   └── utils/
│
├── types/
│   ├── generator.ts
│   ├── style.ts
│   └── compatibility.ts
│
├── content/
│   ├── tools/
│   └── blog/
│
├── tests/
│   ├── unit/
│   └── e2e/
│
├── public/
│   ├── icons/
│   ├── images/
│   ├── favicon.ico
│   ├── manifest.webmanifest
│   └── og/
│
├── vitest.config.ts
├── playwright.config.ts
├── lighthouserc.json
├── next.config.ts
├── package.json
└── tsconfig.json
```

Architecture rules:

1. Route groups such as `(tools)`, `(platforms)`, `(gaming)` and `(translators)` must not change public URLs.
2. Keep the homepage at `/`.
3. Keep all public tool URLs synchronized with Section 10.
4. Use shared components instead of copying page implementations.
5. Use shared page templates where appropriate.
6. Keep transformation logic separate from page components.
7. Maintain a single Master Tool Registry.
8. Generate navigation, search indexes and sitemap entries from authoritative route data.
9. Do not create unnecessary duplicate route definitions.
10. Ensure the project builds successfully in the Cloudflare environment.

## 12.4 Reusable Style Registry

Create one central registry for all transformations.

Example TypeScript interface:

```typescript
export interface TextStyle {
  id: string;
  name: string;
  category: string;
  slug?: string;
  description: string;
  transform: (input: string) => string;
  example: string;
}
```

Do not duplicate transformation logic across individual pages.

The registry must support:
- Homepage generator.
- Category filtering.
- Client-side header search.
- Dedicated tool pages.
- Favorites.
- Related styles.

## 12.5 Performance Requirements

Target Core Web Vitals:

- LCP: 2.5 seconds or less.
- INP: less than 200 milliseconds.
- CLS: less than 0.1.

Additional engineering targets:
- Lightweight JavaScript.
- Minimal dependencies.
- No unnecessary client components.
- Lazy-load noncritical sections.
- Optimize images.
- Prevent layout shifts.
- Use server-rendered or statically generated SEO content.
- Avoid unnecessary API requests.
- Virtualize or lazily render large result lists.

The generator should remain usable even if analytics or third-party services are unavailable.

---

# 13. DATA, PRIVACY AND CONSENT MANAGEMENT

MVP should not require user registration.

## 13.1 Privacy Requirements

Default behavior:
- Text stays in the browser.
- Favorites stored locally.
- Recent history stored locally.
- No server-side storage of generated user text.
- No unnecessary collection of personal information.

If analytics are implemented, configure them according to applicable consent and privacy requirements.

Provide:
- Privacy Policy.
- Cookie Policy.
- Terms.
- Contact information.

Never send user-entered text to advertising or analytics systems.

## 13.2 Cookie Consent and CMP

Implement a consent management platform (CMP) before applying for Google AdSense.

Requirements:

- Use a Google-certified CMP for users in the EEA, UK and Switzerland where required by Google's current consent policy.
- Implement Google Consent Mode v2.
- Integrate consent handling with Google Analytics 4.
- Integrate consent handling with Google AdSense.
- Respect the user's consent choices.
- Provide a way to review or change consent preferences.
- Do not load advertising or analytics technologies in a way that violates the applicable consent requirements.

The consent implementation must be tested for:
- First-time visitors.
- Returning visitors.
- Accepted consent.
- Rejected consent.
- Changed consent preferences.
- Relevant regional behavior.

IMPORTANT:

Before launch and before applying for AdSense, re-check Google's current AdSense consent policy, certified CMP requirements and Consent Mode documentation.

Do not assume that a previously valid CMP configuration will automatically remain compliant with future policy changes.

## 13.3 Data Minimization

- Do not transmit entered text to GA4.
- Do not store generated text on the server by default.
- Do not use user-generated input as advertising targeting data.
- Keep local history under user control.
- Provide clear privacy explanations.

---

# 14. ADVERTISEMENT AND MONETIZATION

## 14.1 Initial Monetization

Google AdSense.

The website must be built with an advertising-friendly layout, but advertisements must not interfere with the generator.

Potential manual placements:
- One top content placement.
- One placement after the main tool.
- One placement within long educational content.

IMPORTANT AD IMPLEMENTATION DECISIONS:

1. Google AdSense Auto Ads must remain disabled.
2. Use manual ad placements only.
3. Keep placements controlled by the application layout.
4. Do not insert ads between essential input and copy controls.
5. Reserve a fixed space for every ad slot before the ad loads.
6. Use an appropriate `min-height` for each ad container to reduce Cumulative Layout Shift.
7. Avoid moving or resizing the generator when advertisements load.
8. Test desktop and mobile placements independently.

Actual ad formats and placements must follow Google's current policies.

## 14.2 Ad UX Rules

Never:
- Place ads between input and copy controls.
- Make advertisements look like tool buttons.
- Encourage accidental clicks.
- Block essential functionality.
- Overload mobile screens.

Do not add ads before the site is ready for an AdSense policy review.

## 14.3 Consent and AdSense Readiness

Before submitting an AdSense application:
- Verify current Google consent requirements.
- Confirm the certified CMP configuration.
- Test Google Consent Mode v2.
- Confirm regional consent behavior.
- Check the Cookie Policy.
- Check Privacy Policy disclosures.
- Verify ad slot behavior and layout stability.

## 14.4 Future Revenue

- Additional display ad networks.
- Premium PNG exports.
- Custom style packs.
- Developer API.
- Relevant affiliate partnerships.

The core generator should remain free.

---

# 15. ANALYTICS AND USER EVENTS

Integrate GA4 carefully.

## 15.1 Required Events

Track these events:

| Event | Description |
|---|---|
| generate_clicked | User clicked Generate (or pressed Enter) to generate fancy text styles (never includes user text) |
| style_copied | User copied an individual generated style |
| copy_all_used | User used Copy All |
| favorite_added | User favorited a style (from Phase 3, when favorites are delivered) |
| tool_opened | User opened a tool |
| category_selected | User selected a generator category |

## 15.2 Event Rules

IMPORTANT:

Do not fire analytics events on every keystroke.

The following events must NOT be fired repeatedly for every input change:

- text_input_used
- style_generated

These events should either:
- Be removed from the initial analytics implementation; or
- Be triggered no more than once per session if they are genuinely required.

Prefer the six explicit interaction events defined in Section 15.1.

Do not create noisy or misleading analytics.

## 15.3 Privacy

Never include the actual text entered by users in analytics event parameters.

Do not send:
- Original user text.
- Generated Unicode output.
- Private content.
- Unnecessary personal information.

Ensure analytics behavior respects the user's consent settings.

---

# 16. TESTING REQUIREMENTS

Testing is mandatory.

The application must not be considered production-ready simply because the pages render.

## 16.1 Unit Tests — Vitest

Use Vitest for Unicode transformation and converter logic.

Every implemented Unicode style must have unit tests.

For each style, test:

1. Uppercase letters.
2. Lowercase letters.
3. Numbers.
4. Punctuation.
5. Emoji.
6. Empty input.

Also verify:
- Unsupported characters remain unchanged where required.
- Whitespace is preserved where required.
- Surrogate pairs are not corrupted.
- Combining characters are handled safely.
- Input limits are respected.
- Zalgo/glitch marks never exceed the configured maximum of 10 per character.

Tests must validate actual expected output rather than simply checking that a string was returned.

## 16.2 E2E Tests — Playwright

Use Playwright to test real user interactions.

Required E2E scenarios:

- User opens homepage in Light Mode by default and can switch cleanly between Light and Dark Mode using the header theme toggle (persisted across reloads when storage is available).
- User opens homepage and sees the clean empty state with no style boxes displayed yet.
- Generate button is disabled when input is empty or whitespace-only.
- User enters text and clicks Generate (or presses Enter; Shift+Enter inserts a newline).
- Generated results appear only after Generate is triggered, displayed as 2 stylish boxes per row on desktop and 1 per row on mobile.
- Scrolling down smoothly reveals and progressively loads additional style boxes beyond the initial batch (with an accessible fallback load-more button).
- Editing text after generating displays the `"Text changed — press Generate to update"` notice while keeping previous results until Generate is pressed again.
- User copies an individual style (via copy icon button or clicking the box) and sees `"Copied ✓"` feedback.
- User uses Copy All and Edit button in the sticky results bar.
- User adds a favorite (Phase 3, when favorites are delivered).
- User removes a favorite (Phase 3, when favorites are delivered).
- User uses header search and style search (Phase 3, when search is delivered).
- Accessibility warning line is visible under results and plain-text copy works.
- User selects a category and category filtering works.
- User opens a dedicated tool page.
- User uses the mobile navigation.
- Generator works cleanly on mobile viewport with >= 44px tap targets and zero horizontal overflow.
- Input limit (1,000 characters) is enforced.
- Clear button removes both the text and generated results, returning to the empty start state.

Test the major flows on desktop and mobile viewports.

## 16.3 Lighthouse CI

Integrate Lighthouse CI into the deployment workflow.

Requirements:
- Run Lighthouse checks on every deployment.
- Check performance.
- Check accessibility.
- Check SEO.
- Check best practices.
- Track regressions.
- Verify Core Web Vitals-related performance indicators.

Do not silently ignore performance regressions.

If a deployment fails an agreed performance threshold, investigate before production release.

## 16.4 Cloudflare Production Testing

Before final production release:
- Test the production build.
- Verify route resolution.
- Verify redirects.
- Verify metadata.
- Verify client-side transformations.
- Verify browser storage.
- Verify all essential functionality in the Cloudflare runtime.

---

# 17. ACCESSIBILITY AND MOBILE REQUIREMENTS

The website must be mobile-first.

Support:
- Mobile phones.
- Tablets.
- Desktop.
- Large screens.

Accessibility:
- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Accessible button labels.
- Proper form labels.
- Sufficient color contrast.
- Screen-reader-friendly copy feedback.
- Reduced motion support.

Mobile interface:
- Single-column layout where appropriate.
- Large input.
- Easy copy buttons.
- Scrollable category navigation.
- No horizontal overflow.
- No obstructive advertisements.

Future Urdu and Arabic interfaces must support RTL layout correctly.

---

# 18. SECURITY AND RELIABILITY

Requirements:

- Validate input length.
- Avoid dangerously setting user-generated HTML.
- Sanitize user-controlled output wherever applicable.
- Prevent XSS.
- Use secure headers.
- Protect contact forms from spam.
- Never expose secret environment variables.
- Keep dependencies updated.
- Use HTTPS.
- Avoid unnecessary backend endpoints.

Set reasonable input limits to prevent extremely large inputs from degrading browser performance.

---

# 19. DEVELOPMENT PHASES

The development schedule is arranged to get a useful website live as early as possible.

The MVP must be launched before advanced features are developed.

## Phase 1 — Foundation and Design

Build:
- Project setup.
- Brand identity.
- Responsive header.
- Footer.
- Design system.
- Homepage structure.
- Main generator architecture.
- Initial Unicode engine.
- Basic SEO setup.

Basic SEO must be included from the beginning:
- Metadata.
- Canonical URLs.
- XML sitemap.
- robots.txt.
- 404 page.
- Correct public URL structure.
- Initial schema implementation.

Deliverable:

A working project foundation with the main generator and basic SEO infrastructure.

## Phase 2 — MVP Launch

PRIORITY: Get the first useful production version live as soon as possible.

Build and launch:

### Core Product
- Homepage as the primary tool-first Fancy Text Generator with instant live preview (`"Your Name"` default) and Top Nicknames shuffle box.
- Working Unicode transformations.
- Sticky category sidebar on desktop / scrollable category chips on mobile (`All`, `Favorites`, `Popular`, `Bold`, `Italic`, `Cursive`, `Gothic`, `Bubble`, `Small`, `Decorative`, `Symbols`, `Special`, `Aesthetic`).
- Individual copy buttons + click-anywhere-to-copy with `"Copied ✓"` toast.
- Copy All inside the sticky input bar.
- Character counter (`0 / 1,000`) & inline Clear `(×)`.
- Favorites (`♡`), `Aa` font-size slider (`14–28px`), and Grid/List view toggle (all safely persisted in `localStorage`).
- Floating Back-to-Top button.
- Responsive interface with zero horizontal overflow from `320px` to `1920px`.
- Accessibility warning and plain-text copy option (Section 5.3).

NOT in the MVP (added in Phase 3): recent history, header search, and style search. Do not show fields for these features in the MVP.

### Initial Tool Pages

Launch approximately 10–15 essential pages, selected from the Master Tool Registry.

Priority pages:
- Homepage.
- Cursive Font Generator.
- Bold Font Generator.
- Italic Font Generator.
- Gothic Font Generator.
- Bubble Text Generator.
- Small Text Generator.
- Upside Down Text.
- Fancy Symbols.
- Instagram Fonts.
- Discord Fonts.

Additional pages may be included if they are complete and useful.

### Blog Structure
- /blog listing page and /blog/[slug] template ready (Section 10.7).
- Articles are published from Phase 3 onward.

### Essential Website Pages
- About.
- Contact (contact email; optional form as specified in Section 10.1).
- Privacy Policy.
- Cookie Policy.
- Terms.
- Disclaimer.
- Accessibility.

### Technical SEO
- Metadata.
- Canonicals.
- Sitemap.
- robots.txt.
- 404 page.
- Correct redirects.
- Internal linking.
- Open Graph assets.
- Favicon.
- Web manifest.

### Search Engine Setup
- Google Search Console.
- Sitemap submission.
- Basic indexing verification.
- Bing Webmaster Tools setup.

### Deployment
- Cloudflare Workers.
- Production domain.
- HTTPS.
- Production testing.

Deliverable:

A publicly accessible, functional and indexable MVP.

Do not delay the MVP to build every advanced feature.

## Phase 3 — Post-Launch Updates: Core Enhancements

After the MVP is live, add:

- Recent history.
- Header client-side search & style search.
- Additional style pages:
- Small Caps Generator.
- Zalgo Text Generator.
- Glitch Text Generator.
- Vaporwave Text Generator.
- Monospace Font Generator.
- Mirror Text Generator.
- Decorated Text Generator.
- First 2–3 blog articles (Section 10.7).

Deliverable:

An expanded font generator platform.

## Phase 4 — Post-Launch Updates: Platform and Gaming

Build:
- Instagram Bio Fonts.
- TikTok Fonts.
- WhatsApp Fonts.
- Facebook Fonts.
- X Fonts.
- Platform Preview.
- Compatibility Checker.
- Free Fire Stylish Name Generator.
- PUBG Stylish Name Generator.
- BGMI Stylish Name Generator.
- Roblox Username Generator.
- Gaming Nickname Generator.
- Clan Name Generator.

Deliverable:

Platform-specific and gaming-focused tool ecosystem.

## Phase 5 — Post-Launch Updates: Advanced Tools

Build:
- Morse Code Translator.
- Pig Latin Translator.
- Old English Style Converter.
- Text Reverser.
- Binary Text Converter.
- Unicode Text Converter.
- Text Repeater.
- Custom Style Builder.
- PNG Export.

Deliverable:

Expanded text converter and creative tool platform.

## Phase 6 — Growth and Internationalization

Build:
- Urdu support.
- Hindi support.
- Arabic support.
- Spanish support.
- Portuguese support.
- Indonesian support.
- Proper RTL implementation.
- Additional advanced features based on user demand.

(Note: Light mode and the header theme toggle were moved forward to Phase 1 in PRD v1.4.)

Deliverable:

International creative text platform with expanded usability.

---

# 20. SUCCESS METRICS / KPIs

The following targets are planning estimates, not guaranteed outcomes.

Actual performance depends on:
- Competition.
- Search demand.
- Content quality.
- Technical implementation.
- Indexing.
- Backlinks.
- User engagement.
- Google algorithm changes.
- AdSense policy review.

These are internal project targets, not verified traffic or keyword forecasts.

## 20.1 KPI Targets

| KPI | Month 1 | Month 3 | Month 6 | Month 12 |
|---|---:|---:|---:|---:|
| Indexed pages | 8–12 | 15–25 | 25–45 | 40–70 |
| Monthly GSC impressions | 100–500 | 1,000–4,000 | 5,000–20,000 | 20,000–80,000 |
| Monthly GSC clicks | 10–50 | 100–300 | 400–1,500 | 1,500–6,000 |
| Keywords in Top 10 | 0–1 | 1–5 | 5–15 | 15–35 |
| Monthly users | 20–100 | 200–800 | 1,000–3,500 | 4,000–15,000 |
| Visits with at least one copy (%) | Measure baseline | Set from Month 1 data | Set from Month 1 data | Set from Month 1 data |
| Core Web Vitals passing target | Technical baseline | 75%+ | 80%+ | 90%+ |
| AdSense status | Not applied | Readiness review | Apply if eligible | Approval target, not guaranteed |

All figures in this table are estimates for project planning.

## 20.2 KPI Definitions

**Indexed Pages**

Count of project URLs reported as indexed by Google Search Console.

Do not count redirected or intentionally noindexed URLs as indexed tool pages.

**Search Impressions**

Monthly Google Search Console impressions for the website.

**Search Clicks**

Monthly organic clicks reported by Google Search Console.

**Top-10 Keywords**

Number of tracked non-branded keywords ranking in positions 1–10.

Use a consistent keyword tracking set.

**Monthly Users**

Unique users measured through GA4, subject to applicable consent and measurement limitations.

**Visits With at Least One Copy (%)**

Formula:

`Visits With Copy (%) = Visits with at least one copy event (style_copied or copy_all_used) / Total visits × 100`

Use the same reporting period for both values.

A visit counts once, no matter how many copies happen in it, so this value can never exceed 100%.

Targets for Month 3, Month 6 and Month 12 will be set after the actual Month 1 baseline is measured. Do not invent targets before real data exists.

The total number of copy actions may also be tracked as a separate, secondary metric.

**Core Web Vitals Pass**

Measure the proportion of eligible URLs passing Google's Core Web Vitals assessment.

Use real-user field data where available. Lighthouse laboratory results must not be presented as equivalent to field assessment.

Low-traffic note: a new website often has no Chrome UX Report (CrUX) field data because it does not yet have enough real visitors. Until field data is available, report Lighthouse lab results under a separate label, such as "Lab data (no field data yet)". Do not count lab results as passing the Core Web Vitals assessment.

**AdSense Approval**

Track the application and review status.

Approval depends on Google's assessment and cannot be guaranteed by a specific month.

## 20.3 KPI Reporting

Review performance monthly.

For each review:
- Record actual values.
- Compare actual values with estimates.
- Identify pages gaining impressions.
- Identify pages receiving clicks.
- Check indexing problems.
- Review keyword movement.
- Review copy rate.
- Check Core Web Vitals.
- Review user engagement.
- Decide which tools deserve further development.

Do not create fake traffic, ranking or revenue reports.

---

# 21. FINAL PRODUCT VISION

The final product should feel like a modern creative typography studio rather than a basic text conversion website.

The user journey should be:

1. User visits homepage.
2. User enters normal text.
3. Fancy styles appear immediately.
4. User filters styles by category.
5. User previews the results.
6. User copies a favourite style.
7. User explores related tools.
8. User returns to use favorites or recent history.

The website should combine:

- Fast Unicode transformations.
- Beautiful interface.
- Powerful tool categories.
- Gaming name generators.
- Social media previews.
- Compatibility information.
- SEO-friendly content.
- Privacy-friendly browser processing.
- Future monetization.

**PRIMARY SUCCESS CRITERION:**

Build a genuinely useful, original and technically reliable product that users want to revisit, rather than creating hundreds of nearly identical pages just to target keywords.

---

# 22. AI DEVELOPMENT INSTRUCTIONS

IMPORTANT: Follow these instructions when implementing the project.

1. Do not build the entire application as one giant component.
2. Use reusable React components.
3. Use TypeScript strict mode.
4. Use Tailwind CSS for styling.
5. Use Next.js App Router.
6. Follow the approved folder architecture.
7. Build the actual functional generator, not just a visual mockup.
8. Implement transformations in reusable modules.
9. Use proper Unicode handling.
10. Do not copy LingoJam or any other competitor's design.
11. Do not use fake functionality.
12. Do not add buttons that do nothing.
13. Do not create fake statistics or fake compatibility claims.
14. Do not create empty SEO pages.
15. Keep the site lightweight.
16. Test every major feature.
17. Use responsive design from the beginning.
18. Use semantic HTML and accessible controls.
19. Keep user text in the browser.
20. Ensure Cloudflare deployment compatibility.
21. Explain any deployment limitations before changing the architecture.
22. Do not replace the requested technology stack without approval.
23. Do not use placeholder text as final production content.
24. Do not add paid services without approval.
25. Do not deploy to a production domain without explicit approval.
26. Follow the Master Tool Registry for all public tool URLs.
27. Do not create duplicate tools or duplicate canonical URLs.
28. Keep the homepage as the main Fancy Text Generator landing page.
29. Use Light Theme only in MVP (Dark Mode toggle deferred to Phase 6 per Section 19).
30. Implement cookie consent and Google Consent Mode v2 before AdSense application.
31. Run Vitest, Playwright and Lighthouse CI tests.
32. Enforce the 1,000-character main input limit.
33. Enforce the 10 combining-mark limit for Zalgo and glitch transformations.
34. Use virtualization or lazy rendering for large result lists.
35. Use `next/font` for self-hosted Plus Jakarta Sans and Instrument Serif (2 font families max).
36. Reserve space for manual ad placements to reduce CLS.
37. Include Favorites (`♡`), font-size slider, and Grid/List view toggle in MVP (promoted in v1.6); defer recent history, header search, and style search to Phase 3.
38. Show navigation items and homepage sections only for pages that are live.
39. Use the phase numbers from Section 19 everywhere; the Master Tool Registry and Section 19 must always match.
40. A phase is complete only when its Acceptance Criteria in Section 23 pass.
41. Finalize the brand name and logo (matching the chosen domain) before production deployment; keep all branding centralized in `lib/config/brand.ts`.

## Required Development Workflow

Work in this order:

**Step A:** Create the complete project structure.

**Step B:** Build the design system and shared components.

**Step C:** Build the homepage and responsive navigation.

**Step D:** Build the Unicode transformation engine.

**Step E:** Connect the engine to the live generator.

**Step F:** Build style categories and individual cards.

**Step G:** Build individual copy, Copy All, the accessibility warning and plain-text copy. (Favorites, history and search are NOT built here; they belong to Step L.)

**Step H:** Create the initial MVP SEO tool pages.

**Step I:** Implement basic technical SEO, legal pages, the contact page and the blog structure.

**Step J:** Implement testing and verify the MVP against the Acceptance Criteria in Section 23.

**Step K:** Configure Cloudflare and launch the MVP.

**Step L:** Phase 3 — add favorites, recent history, header search, style search, additional style pages and the first blog articles.

**Step M:** Phases 4 and 5 — add platform, gaming and converter tools, the custom style builder and PNG export.

**Step N:** Phase 6 — implement internationalization and RTL support.

At the end of every phase:
- Explain what was completed.
- List files created or modified.
- Report tests performed.
- Identify remaining issues.
- Wait for approval before proceeding to any major scope change.

---

# 23. ACCEPTANCE CRITERIA

A phase is not complete until every criterion for that phase passes.

Criteria marked [MVP] must pass before the MVP launch (Phase 2). Criteria marked [Phase 3+] must pass when the related feature is delivered.

## 23.1 Functionality

- [ ] [MVP] User can type text and Generate stays disabled when input is empty or whitespace-only.
- [ ] [MVP] Results remain hidden on initial load and generate cleanly on clicking Generate or pressing Enter (with Shift+Enter inserting a newline).
- [ ] [MVP] Editing input after generating displays `"Text changed — press Generate to update"` while keeping existing results until Generate is pressed again.
- [ ] [MVP] Transformations produce correct outputs (verified by unit tests).
- [ ] [MVP] Unsupported characters are preserved.
- [ ] [MVP] Emoji and surrogate pairs do not get corrupted.
- [ ] [MVP] Individual copy buttons work.
- [ ] [MVP] Copied feedback appears and is announced to screen readers.
- [ ] [MVP] Copy All works and clearly states what it copies.
- [ ] [MVP] Category filtering works.
- [ ] [MVP] Clear button works.
- [ ] [MVP] The main input is limited to 1,000 characters and shows a clear message at the limit.
- [ ] [MVP] Accessibility warning and plain-text copy option are visible and working.
- [ ] [MVP] No button, link or field exists that does nothing.
- [ ] [Phase 3+] Zalgo and glitch never exceed 10 combining marks per character.
- [ ] [Phase 3+] Favorites can be added, removed and viewed.
- [ ] [Phase 3+] Recent history works and can be cleared.
- [ ] [Phase 3+] Header search and style search work without server requests.

## 23.2 Design

- [ ] [MVP] Final brand name and logo approved and used consistently.
- [ ] [MVP] Original branding; no copied competitor design.
- [ ] [MVP] Professional appearance.
- [ ] [MVP] Responsive design.
- [ ] [MVP] Desktop tested.
- [ ] [MVP] Tablet tested.
- [ ] [MVP] Mobile tested.
- [ ] [MVP] No horizontal overflow.
- [ ] [MVP] Consistent spacing and typography.
- [ ] [MVP] Navigation and homepage sections link only to live pages.
- [ ] [MVP] Light Mode default and Light/Dark theme toggle work smoothly with accessible contrast in both modes.

## 23.3 SEO

- [ ] [MVP] Unique title and meta description on every indexable page.
- [ ] [MVP] Exactly one H1 per page.
- [ ] [MVP] Canonical tags are correct.
- [ ] [MVP] XML sitemap contains only live, indexable pages.
- [ ] [MVP] robots.txt is correct.
- [ ] [MVP] Structured data validated.
- [ ] [MVP] Internal links work and point to live pages.
- [ ] [MVP] 404 page works with the correct status code.
- [ ] [MVP] /fancy-text-generator returns a 301 redirect to /.
- [ ] [MVP] No accidental noindex on pages meant to be indexed.
- [ ] [MVP] No duplicate or placeholder pages.
- [ ] [MVP] Every live tool URL matches the Master Tool Registry.
- [ ] [MVP] Favicon, Open Graph images and web manifest are in place.
- [ ] [MVP] Google Search Console and Bing Webmaster Tools are verified and the sitemap is submitted.

## 23.4 Performance and Testing

- [ ] [MVP] No major console errors.
- [ ] [MVP] No broken buttons or links.
- [ ] [MVP] No unnecessary API calls.
- [ ] [MVP] All Vitest unit tests pass.
- [ ] [MVP] All Playwright E2E tests pass on desktop and mobile viewports.
- [ ] [MVP] Lighthouse CI runs and passes the agreed thresholds.
- [ ] [MVP] Ad slots (when added) have reserved space and cause no layout shift.
- [ ] [MVP] Cloudflare production build is successful.
- [ ] [MVP] All essential features verified in the Cloudflare runtime.

## 23.5 Privacy and Consent

- [ ] [MVP] No user text or generated output is sent to analytics.
- [ ] [MVP] Analytics events do not fire on every keystroke.
- [ ] [MVP] Privacy Policy and Cookie Policy are available.
- [ ] [MVP] Contact page works; if a form exists, it is protected by Turnstile and stores no data.
- [ ] [Before AdSense] Google-certified CMP and Consent Mode v2 tested for first-time visitors, returning visitors, accepted, rejected and changed consent, and regional behavior.
- [ ] [Phase 3+] Favorites and history remain in localStorage only.

---

# 24. CHANGELOG v1.1

This section documents all changes made from PRD Version 1.0 to Version 1.1.

## 24.1 URL and Folder Architecture

- Reworked Section 12.3 using Next.js App Router route groups.
- Added `(tools)`, `(platforms)`, `(gaming)`, `(translators)` and `(static)` groups.
- Ensured route groups do not appear in public URLs.
- Matched the folder structure with Section 10's root-level URLs.
- Preserved the homepage at `/`.

## 24.2 Duplicate Tools Removed

- Removed duplicate URL ownership for Upside Down Text.
- Removed duplicate URL ownership for Mirror Text.
- Removed duplicate URL ownership for Zalgo Text.
- Removed duplicate URL ownership for Glitch Text.
- Removed duplicate URL ownership for Small Text.
- Removed duplicate URL ownership for Vaporwave Text.
- Consolidated Reverse Text Generator and Text Reverser into one tool.
- Established one canonical URL for each transformation.

## 24.3 Main Generator URL Decisions

- Defined `/` as the main Fancy Text Generator page.
- Defined `/fancy-text-generator` as a permanent 301 redirect to `/`.
- Made `/font-generator` conditional on genuinely different search intent and content.
- Made `/stylish-text-generator` conditional on genuinely different search intent and content.
- Required redirects when these pages duplicate the homepage.

## 24.4 Master Tool Registry

- Added a central Master Tool Registry.
- Added the requested columns:
  - Tool name.
  - Final URL.
  - Category.
  - Primary keyword.
  - Phase.
- Assigned one primary keyword to every tool.
- Established the registry as the authoritative source for public tool routes.
- Added rules to prevent keyword cannibalization and duplicate URLs.

## 24.5 Navigation and Theme

- Removed the theme toggle from MVP navigation.
- Deferred light mode and theme toggle together to Phase 6.

## 24.6 Development Phases

- Added Basic SEO to Phase 1.
- Created a dedicated MVP Launch phase.
- Prioritized homepage and 10–15 essential tool pages.
- Added legal pages and Google Search Console setup to MVP Launch.
- Moved platform previews, compatibility checking, gaming tools, custom builder and converters into post-launch phases.
- Rearranged the development order to prioritize an earlier production launch.

## 24.7 Cookie Consent and CMP

- Added a dedicated cookie consent and CMP specification.
- Required a Google-certified CMP for relevant EEA, UK and Switzerland traffic where required.
- Added Google Consent Mode v2.
- Added GA4 and AdSense consent integration.
- Required consent implementation before AdSense application.
- Added a requirement to verify Google's latest consent policies before launch.

## 24.8 Analytics Events

- Removed repeated per-keystroke tracking for `text_input_used` and `style_generated`.
- Established the core interaction events:
  - `style_copied`.
  - `copy_all_used`.
  - `favorite_added`.
  - `tool_opened`.
  - `category_selected`.
- Added a requirement not to send user-entered text or generated output to analytics.

## 24.9 Success Metrics / KPIs

- Added a new Success Metrics / KPIs section.
- Added Month 1, Month 3, Month 6 and Month 12 targets.
- Included:
  - Indexed pages.
  - Search impressions.
  - Search clicks.
  - Top-10 keywords.
  - Monthly users.
  - Copy rate.
  - Core Web Vitals.
  - AdSense status.
- Marked all targets as estimates rather than guarantees.
- Defined the KPI calculation and reporting requirements.

## 24.10 Testing Requirements

- Added Vitest unit testing.
- Required tests for every implemented Unicode style.
- Included uppercase, lowercase, numbers, punctuation, emoji and empty-input cases.
- Added Playwright E2E testing.
- Included type, copy, favorite, category filtering and mobile-view scenarios.
- Added Lighthouse CI checks on every deployment.

## 24.11 Input Limits and Rendering Performance

- Set the main input maximum to 1,000 characters.
- Added a user-facing maximum-length message.
- Limited Zalgo and glitch combining marks to 10 per character.
- Added virtualization/lazy rendering requirements for large result lists.

## 24.12 Header Search

- Added a client-side search specification.
- Required a local index of tool names, style names, categories and keywords.
- Prohibited unnecessary server requests for normal search operations.

## 24.13 Urdu and Arabic Support

- Clarified that bold, cursive and gothic Unicode alphabet transformations primarily support Latin letters.
- Defined Urdu and Arabic functionality as decorative symbols, prefixes, suffixes and borders.
- Deferred full Urdu and Arabic RTL implementation to a future phase.

## 24.14 Missing Pages and Assets

- Added `/cookie-policy`.
- Added favicon requirements.
- Added page-specific Open Graph image requirements.
- Added `manifest.webmanifest`.

## 24.15 Old English Naming Clarification

- Defined Old English Style Converter as a Gothic/Blackletter Unicode visual transformation.
- Explicitly clarified that it is not a historical Anglo-Saxon language translator.
- Required this distinction on the tool page and in FAQs.

## 24.16 Advertisement and CLS

- Disabled AdSense Auto Ads in the product requirements.
- Established manual ad placements only.
- Required reserved ad-slot space using appropriate `min-height`.
- Added layout stability requirements to reduce CLS.

## 24.17 Typography

- Added `next/font` implementation.
- Required self-hosted Inter and Plus Jakarta Sans.
- Limited loaded font weights to those actually required.

## 24.18 Cloudflare Deployment

- Preserved the existing Cloudflare deployment approach.
- Added the vinext beta warning.
- Added `npx vinext check` as an initial compatibility check.
- Specified `@opennextjs/cloudflare` as the fallback if essential functionality is incompatible.

---

# 25. CHANGELOG v1.2

This section documents all changes made from PRD Version 1.1 to Version 1.2.

## 25.1 Acceptance Criteria Restored

- Restored the Acceptance Criteria section from Version 1.0, which had been dropped in Version 1.1 (now Section 23).
- Split the criteria into [MVP], [Phase 3+] and [Before AdSense] items.
- Added new criteria: 1,000-character limit, 10 combining-mark limit, Vitest/Playwright/Lighthouse CI pass, CMP and Consent Mode v2 testing, the 301 redirect from /fancy-text-generator, Master Tool Registry URL match, and no non-working buttons.
- Renumbered the Version 1.1 changelog from Section 23 to Section 24.

## 25.2 Phase Numbers Aligned

- Updated the Master Tool Registry phase column to use the Section 19 phase numbers (Phase 2 = MVP Launch, Phases 3–5 post-launch).
- Morse Code Translator, Pig Latin Translator, Old English Style Converter and Text Reverser moved from "Phase 2" to Phase 5, matching Section 19.
- Small Caps, Zalgo, Glitch, Vaporwave, Monospace, Mirror and Decorated text pages moved from "Phase 2" to Phase 3, matching Section 19.
- Platform and gaming pages set to Phase 4, matching Section 19.
- Binary Text Converter, Unicode Text Converter and Text Repeater moved from "Phase 3" to Phase 5, matching Section 19.
- Added Clan Name Generator to Section 19, Phase 4 (it was missing).
- Added registry rules requiring the registry and Section 19 to always match, and forbidding publication of a page before its phase is delivered.

## 25.3 Favorites, History and Search Scope

- Confirmed that favorites, recent history, header search and style search are Phase 3 features.
- Removed favorite buttons and style search from the MVP homepage right column (Section 3.2).
- Marked Sections 2.6, 4.5 and 4.6 as Phase 3.
- Removed the search item from the MVP navigation; it is added in Phase 3.
- Updated Workflow Step G so it no longer builds these features before launch.
- Added AI Development Instruction 37.

## 25.4 Navigation and Homepage Sections

- Navigation items and homepage sections are now shown only when the pages they link to are live (for example, Gaming Names and Text Translators appear after those tools launch).
- Added AI Development Instruction 38.

## 25.5 Old English URL

- Changed /old-english-translator to /old-english-text-generator in Section 10.6, the Master Tool Registry and the folder structure, so the URL matches the primary keyword and the tool's actual function.

## 25.6 Copy KPI

- Renamed "Copies per visit" to "Visits with at least one copy (%)".
- New formula counts each visit once, so the value cannot exceed 100%.
- Removed the previous estimated targets; targets will be set from the actual Month 1 baseline.

## 25.7 Core Web Vitals Reporting

- Added a low-traffic note: when CrUX field data is not available, Lighthouse lab data is reported under a separate label and is not counted as a Core Web Vitals pass.

## 25.8 Accessibility Warning in MVP

- Moved the accessibility warning and plain-text copy option (Section 5.3) into the MVP.
- Section 5.1 and 5.2 remain post-MVP (Phase 4).

## 25.9 Contact Page

- Added contact page requirements: contact email in the MVP; an optional form through a Cloudflare Worker with Cloudflare Turnstile spam protection and no data storage.

## 25.10 Blog Phases

- Blog structure is built in Phase 2 (MVP).
- First 2–3 articles are published in Phase 3.
- Later articles support tools as they launch.

## 25.11 Brand Deadline

- Added a requirement that the final brand name and logo be approved before Phase 1 is completed.
- Added AI Development Instruction 41.

## 25.12 Development Workflow

- Updated Steps G, I, J, L and M, and added Step N, so the workflow matches the phases in Section 19.
- Added AI Development Instructions 39 and 40.

---

# 26. CHANGELOG v1.3

This section documents the homepage redesign and Generate-on-click behavior updates made from PRD Version 1.2 to Version 1.3.

## 26.1 Generate-on-Click Interaction
- Replaced instant typing generation with explicit Generate-on-click (plus Enter key trigger; Shift+Enter inserts a newline).
- Initial page load shows only the clean input area with `"Type your text and press Generate."` and no pre-rendered style rows.
- Added `"Text changed — press Generate to update"` stale-input notice while preserving existing results until regenerated.
- Updated Clear button to reset both the input text and generated results back to the empty start state.

## 26.2 Centered Single-Column Layout & Clean Row List
- Replaced the two-column card grid with a focused centered single-column layout (`~760px` max width on desktop), single accent color, and no glow/heavy gradient effects.
- Removed the hero badge above H1 and replaced big style cards with a clean one-row-per-style list featuring prominent generated text, muted style name, neutral ghost copy icon (accent on hover/focus/copied), full-row click-to-copy with `"Copied ✓"` feedback, and compact `(i)` compatibility tooltip.
- Added a sticky compact results bar showing shortened input text, an `"Edit"` scroll-back button, and `Copy All`.
- Limited initial visible results to the 15 most popular styles followed by `"Show all styles (N)"` derived from the real style registry.
- Simplified the accessibility notice into one compact muted line under the results with a `"Copy plain text"` action link.
- Simplified below-the-fold SEO sections (How to Use, What Is Unicode Fancy Text?, Compatibility, FAQ) into readable typographic sections without card grids or links to unlive pages.

## 26.3 Analytics & Testing Alignment
- Added `generate_clicked` to Section 15.1 Required Events (strictly privacy-safe — never sends user text).
- Updated Section 16.2 E2E test scenarios and Section 23.1 Acceptance Criteria for the Generate-on-click flow.

---

# 27. CHANGELOG v1.4

This section documents the Light/Dark theme promotion and 2-per-line scroll-animated stylish boxes update made from PRD Version 1.3 to Version 1.4.

## 27.1 Light Mode Default & Header Theme Toggle (Moved to Phase 1)
- Promoted Light Mode (now the default) and the Light/Dark header Theme Toggle from Phase 6 into Phase 1 per explicit product owner approval.
- Defined WCAG AA+ Light Mode tokens alongside the existing Dark Mode tokens, maintaining a single purple accent color (`#8B5CF6` / `#7C3AED`) with no glows or heavy gradients.
- Added safe localStorage persistence with zero-flash initial theme script and private-browsing fallback.

## 27.2 2-Per-Line Stylish Animated Boxes & Scroll-Reveal Loading
- Updated the post-Generate results layout to 2 stylish animated boxes per row on desktop/tablet (`max-width: 1000px`) and 1 per row on mobile, keeping the clean interior layout (muted style name + `(i)` compatibility tooltip, large generated text, neutral copy icon, full-box click to copy with `"Copied ✓"`).
- Added lightweight, `prefers-reduced-motion`-respecting scroll-reveal entrance animations and automatic progressive loading as the user scrolls (12 initial boxes / 6 rows of 2, revealing more batches on scroll plus an accessible fallback button).
- Preserved Generate-on-click behavior, Enter/Shift+Enter shortcuts, `"Text changed — press Generate to update"` notice, Clear full reset, compact sticky bar, 1-line muted accessibility notice, and readable SEO prose sections.

---

# 28. CHANGELOG v1.5

This section documents the premium editorial design-tool visual redesign applied from PRD Version 1.4 to Version 1.5.

## 28.1 Warm Light Visual System & Editorial Typography
- Switched to Light Theme only in MVP (returning the Dark Mode toggle to Phase 6 per Section 19) using warm off-white `#FAFAF7`, deep ink `#0F0F14`, muted slate `#5B5B66`, and single rich violet accent `#6D4AFF` (with one subtle violet/pink 8–12% radial glow behind the hero only and zero gradients on buttons or cards).
- Standardized strictly on 2 self-hosted font families loaded via `next/font/local`: **Plus Jakarta Sans** (UI/body/headings) and **Instrument Serif** (italic H1 accent word + big editorial step numerals).

## 28.2 Hero, Command-Bar Input & Minimalist Row List
- Upgraded the homepage hero with an honest registry-count pill (`45 styles · Free · No signup`), tight editorial display H1 (`Fancy Text Generator — make your text stand out`), and a reduced-motion-safe live demo strip cycling `"Stylish"` through real Unicode styles.
- Redesigned the input into a shadow-layered 20px-radius command bar with `20px` textarea, inline right-aligned `Generate` + `Enter ↵` hint on desktop (full-width on mobile), ghost `Paste`/`Clear`, and frosted glass header and sticky results bar.
- Replaced card boxes with ONE clean rounded white container of hairline-divided rows (muted uppercase label left, large `22–26px` generated text center, ghost copy icon right, `#F3F1FF` hover, quick 150–250ms fade-in, bottom-center `"Copied ✓"` toast), showing the 15 Popular styles first with a `"Show all N styles"` button below.
- Refined below-the-fold sections to a calm `~680px` editorial width, including a 3-step horizontal `"How to Use"` row with large Instrument Serif numerals and a hairline-divided FAQ accordion.

**END OF PRD VERSION 1.5**

---

# 29. CHANGELOG v1.6

This section documents the Tool-First Homepage Structure & MVP Scope Promotion applied from PRD Version 1.5 to Version 1.6.

## 29.1 Instant Live Preview & Tool-First Structure
- Replaced "Generate on click" with instant live preview on page load using the placeholder `"Your Name"` — all styles and Top Nicknames update live as the user types.
- Compacted the hero into a tight accent-colored band (max `~140px` tall) so the live tool is visible above the fold without scrolling, while preserving NovaText's warm off-white `#FAFAF7`, single `#6D4AFF` violet accent, and `Plus Jakarta Sans` + `Instrument Serif` editorial style.
- Updated the `64px` frosted header to enforce single-line non-wrapping navigation links on desktop (`>= 1024px`), collapsing into a mobile menu below `1024px`.
- Added a sticky live input bar (`Type your name or text…`, inline Clear `×`, character counter, and `Copy All`), a 5-item `"Top Nicknames"` box with a `"Generate another"` shuffle button, a two-column desktop workspace (`~240px` sticky `"Browse categories"` sidebar with icons and real registry counts + right content toolbar & results), mobile horizontal category chips, and a floating Back-to-Top button.
- Added `"Aesthetic"` to the central category registry and guaranteed zero horizontal overflow across all viewport widths from `320px` to `1920px`.

## 29.2 MVP Scope Promotion (Favorites, Font Size Slider & Grid/List Toggle)
- Promoted Favorites (`♡` button on every style card/row + `Favorites` category filter), the `"Aa"` preview font-size slider (`14–28px`, default `18px`), and the Grid/List view toggle into Phase 2 (MVP), all persisted safely in `localStorage` with private-browsing fallback.
- Recent history, header/style search, Phase 3–5 tool routes, and published blog posts remain deferred to Phases 3–5.

**END OF PRD VERSION 1.6**

---

# 30. CHANGELOG v1.7

This section documents the **LingoJam (`https://lingojam.online`)** brand approval and merged SaaS + tool-first layout update made from PRD Version 1.6 to Version 1.7.

## 30.1 Brand Approval (`LingoJam` / `https://lingojam.online`)
- Approved final brand name **LingoJam**, canonical domain `https://lingojam.online`, public email `hello@lingojam.online`, original geometric LingoJam monogram logo, updated `manifest.webmanifest`, `favicon.ico`, and all 11 dedicated Open Graph PNGs (superseding the temporary `NovaText` placeholder in `lib/config/brand.ts`).

## 30.2 Merged SaaS & Tool-First Architecture
- Combined the clean purple–indigo gradient SaaS hero (with integrated live text input, character counter, Clear, Copy All, and Recent History chips) with the tool-first Top Nicknames 5-item shuffle box, `Aa` font-size slider (`14–28px`), Grid (3–4 col desktop / 2 tablet / 1 mobile) + List view toggle, and floating Back-to-Top button.
- Expanded the sticky left sidebar (`Browse categories`) to all 20 real registry-backed categories (`All Styles`, `Popular`, `Favorites`, `Bold`, `Italic`, `Cursive`, `Script`, `Gothic`, `Blackletter`, `Bubble`, `Small Text`, `Superscript`, `Subscript`, `Double Struck`, `Monospace`, `Vaporwave`, `Glitch`, `Zalgo`, `Decorative`, `Symbols`) plus mobile scrollable chips and a collapsible mobile category drawer.
- Promoted working client-side **Header Search** (live tools + styles), **Header Favorites shortcut**, and **`localStorage` Recent History** into MVP+, while keeping navigation and footer strictly limited to live working routes (no dead links to unbuilt Gaming/Translator pages).
- Standardized self-hosted typography on **Inter** + **Plus Jakarta Sans** via `next/font/local`.

**END OF PRD VERSION 1.7**

---

# 31. CHANGELOG v1.8

This section documents the full-width homepage cleanup requested by the product owner from PRD Version 1.7 to Version 1.8.

## 31.1 Removal of Category Sidebar & Mobile Category Tabs
- Removed the desktop left `"Browse categories"` sidebar and mobile horizontal category chips / drawer completely (`CategoryNavigation.tsx` deleted) per user request for a cleaner, distraction-free workspace.
- Expanded the style grid to full container width (`4` columns on xl desktop, `3` columns on lg desktop, `2` on tablet, `1` on mobile, 12 initial cards = 3 balanced xl rows + `"Show all N styles"`).
- Retained inline **`Filter styles…`** search (still matching underlying category metadata in `TEXT_STYLES`), the **Header Search modal**, **Header Favorites (`♡`) shortcut** (with a `"Show all styles"` return pill in the toolbar), **Recent History**, **`Aa` font-size slider**, and **Grid/List view toggle**.

**END OF PRD VERSION 1.8**

---

# 32. CHANGELOG v1.9

This section documents the Generator UI Polish (v1.2 spec) applied from PRD Version 1.8 to Version 1.9.

## 32.1 Empty-State Input Flow, Pill Category Navigation & Card Grid Polish
- Empty input now cleanly hides generated results and category pills behind a focused empty-state prompt card; typing instantly reveals category navigation, Top Nicknames, generator toolbar, and live results (and Clear returns to the empty state).
- Added a pill-shaped horizontal category tab bar directly above the generator toolbar (`All Styles`, `Popular`, `Bold`, `Italic`, `Cursive`, `Gothic`, `Bubble`, `Small Text`, `Decorative`, `Symbols`, `Glitch`, `Zalgo`, plus `Favorites` when saved) with live registry counts, wrapping cleanly on desktop and scrolling horizontally on mobile while preserving user input on category switch.
- Refined the responsive card grid to 4 columns on desktop (`>= 1024px`), 2 columns on tablet, and 1–2 columns on mobile with consistent card heights, soft shadows, subtle hover lift animations, and larger centered Unicode previews.

**END OF PRD VERSION 1.9**