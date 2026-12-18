import type { LegalSection } from "@/components/LegalArticle";

export const aboutIntro: string[] = [
  "This website is a collection of free fancy-text tools. You type ordinary words, choose a style you like, copy the result, and paste it into a profile, caption, chat, game name, or document. There is no account to create and nothing to install: the tools run in the browser you are already using.",
  "This page explains who runs the site, what it does, how its two kinds of output differ, and where its limits are.",
];

export const aboutSections: LegalSection[] = [
  {
    id: "who-runs-this-site",
    heading: "Who runs this site, and why",
    paragraphs: [
      "This website is operated by [OPERATOR NAME], based in [COUNTRY]. Those details are placeholders to be completed by the operator before publication; no operator identity is claimed until they are filled in.",
      "Why the site was built: [WHY THE SITE WAS BUILT]. That explanation is also still to be written by the operator rather than invented here. What can be said from the site itself is what it does, described below.",
    ],
  },
  {
    id: "what-this-site-does",
    heading: "What this site does",
    paragraphs: [
      "Most tools here take plain text and restyle it. A word typed in ordinary letters can come back bold, cursive, circled, small-capped, upside down, or decorated with symbols, ready to copy into apps that never offered those styles.",
      "Alongside the general generators, there are focused pages for particular uses, such as social profiles, chat servers, and gaming names. Those pages gather the styles that suit that setting.",
    ],
  },
  {
    id: "independent-website",
    heading: "An independent website",
    paragraphs: [
      "This is an independent fancy-text tool website. It is not lingojam.com, and it does not claim any affiliation with that website. If you arrived here looking for the services offered there, you are in a different place.",
      "The same applies to the social networks, chat apps, and games named in tool titles. Those names describe where people commonly paste the results; they do not mean the companies behind them run, endorse, or partner with this site. Each platform sets its own rules.",
    ],
    callout:
      "In short: this site is independent, it is not lingojam.com, and mentions of other platforms describe common uses rather than any partnership.",
  },
  {
    id: "how-unicode-styling-works",
    heading: "How Unicode styling works",
    paragraphs: [
      "Copy-and-paste styles are not fonts. A font changes how the same letters are drawn, and it only works where that font is available. Unicode styling instead swaps each letter for a different character that already looks bold, script-like, or enclosed. The characters themselves carry the appearance, so the style survives pasting elsewhere.",
      "That trick has limits. Not every letter exists in every decorative set, so some styles cover only part of the alphabet, and characters outside the set may stay plain or be replaced with a close match. An older phone may also show boxes where a newer one shows the intended glyph.",
    ],
    table: {
      caption: "The two kinds of output on this site",
      headers: ["Output", "What you get", "Best for"],
      rows: [
        ["Unicode text", "Styled characters you copy and paste", "Bios, captions, chats, and names"],
        ["Image fonts", "A downloaded PNG or SVG picture of your words", "Posters, thumbnails, logos, and print"],
      ],
    },
  },
  {
    id: "browser-local-tools",
    heading: "Browser-local tools, no account",
    paragraphs: [
      "Text conversion happens locally in your browser. The mapping from plain letters to styled characters runs on your own device, without sending your words away to be processed.",
    ],
    subsections: [
      {
        heading: "No sign-up, no profile",
        paragraphs: [
          "You do not need an account, a username, or a password to use the generators. Open a tool, type, and copy. There is no personal library stored for you here, so save results you want to keep.",
        ],
      },
      {
        heading: "What still leaves your device",
        paragraphs: [
          "Loading the pages themselves involves ordinary web requests, and the feedback form sends what you choose to write in it. The distinction matters: using a generator is a local action, while contacting us is a deliberate one. Our privacy and cookie pages describe the site-level details.",
        ],
      },
    ],
  },
  {
    id: "what-you-can-make",
    heading: "What you can make",
    paragraphs: [
      "People use these tools for short pieces of text that need to stand out: a display name, a heading in a bio, a caption opener, or a decorative divider. Short text works best; heavily styled paragraphs are tiring and can confuse search and screen readers.",
    ],
    list: {
      title: "Common uses",
      items: [
        "Profile names and bios that need a distinctive look without an image.",
        "Captions and posts where one styled line acts as a headline.",
        "Gaming and chat names built from letters, symbols, and spacing.",
        "Decorative dividers and symbol rows for announcements and profiles.",
        "Image lettering for posters, thumbnails, and other graphics.",
      ],
    },
  },
  {
    id: "image-fonts-and-licences",
    heading: "Image fonts and licence labels",
    paragraphs: [
      "Some pages offer image fonts: real typefaces rendered as pictures of your words. You can download the result as a PNG for direct use in graphics, or as an SVG where a scalable file is more useful. Unlike Unicode text, an image cannot be pasted into a bio or name field.",
      "Each image font is shown with a licence label, such as OFL or Apache 2.0, naming the open licence that applies to that typeface. Check the label's terms before using a download in a project, especially a commercial one.",
    ],
    table: {
      caption: "Choosing a download format",
      headers: ["Format", "Strength", "Watch out for"],
      rows: [
        ["PNG", "Ready to drop into most graphics tools and posts", "Fixed size, so enlarging can soften the edges"],
        ["SVG", "Scales cleanly for print and large designs", "Not every app accepts SVG uploads"],
      ],
    },
  },
  {
    id: "honest-limits",
    heading: "Honest limits",
    paragraphs: [
      "No styled text works everywhere. Apps can strip unusual characters, limit name length, or render a style differently from the preview here. Testing the final text in the destination app is the only reliable check.",
      "Accessibility is the other limit. Screen readers may skip styled characters or read them out as long technical names, so important information such as instructions, prices, dates, and contact details should stay in plain text. Many generator pages include a Copy plain text option to make that easy.",
    ],
    list: {
      title: "Good habits when styling text",
      items: [
        "Style the decorative line, and keep the essential information plain.",
        "Check the pasted result in the real app before publishing it.",
        "Keep an unstyled copy of names you may need to search for later.",
      ],
    },
  },
  {
    id: "feedback-and-improvements",
    heading: "Feedback and improvements",
    paragraphs: [
      "Tools like these improve through reports from the people using them: a character that renders as a box, a style an app has started rejecting, or a missing symbol you expected to find. The contact page has a feedback form for exactly that.",
      "When you report a rendering problem, the style name, the app you pasted into, and the device you saw it on are the details that make the report useful. A short example of the exact text helps too.",
    ],
    callout:
      "If something looks broken, tell us through the feedback form on the contact page — specific examples are the fastest route to a fix.",
  },
];
