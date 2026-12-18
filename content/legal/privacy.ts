import type { LegalSection } from "@/components/LegalArticle";

export const privacyIntro: string[] = [
  "This Privacy Policy explains what happens to information when you use our free Unicode text tools. The short version is simple: the words you type, paste, style, and copy are processed in your own browser, and you do not need an account to use the tools.",
  "Running any website still involves some information: preferences stored on your device, standard hosting request metadata, and anything you deliberately send through feedback or a broken-style report. This page separates those cases clearly.",
];

export const privacySections: LegalSection[] = [
  {
    id: "privacy-at-a-glance",
    heading: "Privacy at a glance",
    paragraphs: [
      "Most activity on this site never leaves your device. This table summarises each category, where it is handled, and your control over it.",
    ],
    table: {
      caption: "How information is handled",
      headers: ["Category", "Where it is handled", "Your control"],
      rows: [
        ["Text you type or generate", "In your browser only", "Edit, clear, or close the page"],
        ["Theme, favourites, and settings", "In browser local storage", "Change settings or clear site data"],
        ["Feedback and style reports", "Sent to the website server", "Only when you submit or report"],
        ["Hosting request metadata", "Processed by Cloudflare", "Limited by browser and network settings"],
        ["Planned analytics and advertising", "Planned, not described as active", "Consent before activation where required"],
      ],
    },
  },
  {
    id: "your-text-stays-in-your-browser",
    heading: "Your text stays in your browser",
    paragraphs: [
      "Fancy text, gaming names, symbols, and other Unicode transformations run locally in your browser. The page converts characters on your device and displays the results there. We do not send that text to our servers for conversion or keep a server-side copy of your output.",
    ],
    subsections: [
      {
        heading: "Copying and sharing are your choice",
        paragraphs: [
          "Copying places a result on your device clipboard. If you use a share option, the destination app or service receives the selected text, and a share link may contain that text in the link itself. Only share wording you are comfortable sending there, because the receiving service then handles it under its own rules.",
        ],
      },
    ],
    callout:
      "Typed and generated text is never included in analytics events or advertising requests. That rule also applies to the planned services described below.",
  },
  {
    id: "no-account-needed",
    heading: "No account is needed",
    paragraphs: [
      "The tools are available without signing up. We do not ask for a username, password, profile, or payment details to generate and copy styled text. Without an account, favourites and preferences cannot follow you between browsers or devices; they belong to the browser where you saved them.",
    ],
    list: {
      title: "We do not require",
      items: [
        "An account, username, or password",
        "Your real name to use a generator",
        "Payment information for the free tools",
        "Access to your contacts, photos, or files",
      ],
    },
  },
  {
    id: "local-browser-storage",
    heading: "Local browser storage",
    paragraphs: [
      "For repeat visits, the site saves a small set of preferences in your browser's local storage. These values stay on your device and are not sent to our servers when you use a generator. The tools still work if local storage is blocked, although preferences may not be remembered.",
    ],
    table: {
      caption: "Preferences stored on your device",
      headers: ["Stored item", "Purpose"],
      rows: [
        ["Theme", "Remembers your light or dark appearance choice"],
        ["Consent choice", "Remembers your cookie and privacy preferences"],
        ["Favourites", "Keeps styles and symbols you marked for quick access"],
        ["Font size and view", "Remembers preview size and grid or list layout"],
        ["Recent inputs", "Shows recent entries and restores your last text locally"],
      ],
    },
    subsections: [
      {
        heading: "Offline cache",
        paragraphs: [
          "A service worker may also cache visited pages and static assets, such as scripts, styles, fonts, and images, on your device. This helps pages load faster or work with a poor connection, and clearing site data removes the cache.",
        ],
      },
    ],
  },
  {
    id: "feedback-and-reports",
    heading: "Feedback and broken-style reports",
    paragraphs: [
      "Feedback is different because you deliberately submit it. Contact-form details you provide are sent to the website server so the message can be reviewed and, where an email address is supplied, answered. A broken-style report sends the information needed to identify the affected style and page.",
      "Only include what helps explain the issue: what you expected, what happened, and which style or page was involved.",
    ],
    list: {
      title: "A submission may include",
      items: [
        "Your optional name, email address, feedback type, and message",
        "The page address and referring page, where available",
        "Coarse device, operating system, and browser information",
        "For a style report, the style identifier and page address",
      ],
    },
  },
  {
    id: "hosting-and-server-logs",
    heading: "Hosting and Cloudflare logs",
    paragraphs: [
      "The website is delivered through Cloudflare, which processes standard network request metadata when your browser requests a page or file. This can include your IP address, browser user agent, and requested URL path, supporting delivery, reliability, abuse prevention, and protection against attacks.",
      "This metadata concerns the page request, not generator contents, and does not turn typed text into a server record. This policy does not claim a specific retention period for provider logs.",
    ],
  },
  {
    id: "planned-analytics-and-advertising",
    heading: "Planned analytics and advertising",
    paragraphs: [
      "Google Analytics 4 and Google AdSense are planned services, described here before they are enabled. This is not a claim that either is currently active. If that changes, this policy and the Cookie Policy should be updated to match the live setup.",
    ],
    subsections: [
      {
        heading: "What analytics would measure",
        paragraphs: [
          "Planned analytics would measure high-level use, such as tool pages opened and actions like Copy or Generate. It would not receive text you typed, pasted, generated, or copied, and event design must keep user wording out of analytics parameters.",
        ],
      },
      {
        heading: "Consent before non-essential use",
        paragraphs: [
          "Before advertising or non-essential analytics is enabled for visitors in the European Economic Area, the United Kingdom, or Switzerland, a Google-certified consent management platform is planned, working with Google Consent Mode v2. Visitors could accept, reject, or update their choices, and rejecting must not stop the generators working.",
        ],
      },
    ],
  },
  {
    id: "your-choices-and-rights",
    heading: "Your choices and rights",
    paragraphs: [
      "You can clear local storage, cookies, and cached site data through browser settings at any time. This removes preferences, favourites, recent inputs, and your stored consent choice from that browser, so some choices may be asked again. Depending where you live, privacy law may give you rights over information you submitted.",
    ],
    list: {
      title: "Depending on your location, rights may include",
      items: [
        "Asking what submitted information we hold about you",
        "Requesting correction of inaccurate submitted details",
        "Requesting deletion of a feedback submission where applicable",
        "Objecting to, or restricting, certain processing where applicable",
        "Withdrawing consent for optional services at any time",
      ],
    },
  },
  {
    id: "changes-and-questions",
    heading: "Changes and privacy questions",
    paragraphs: [
      "We may update this policy when the tools, hosting, feedback handling, or planned analytics and advertising arrangements change. Updates will be published here, and material changes should be reflected before a new non-essential service is switched on. Never include passwords or payment details in feedback.",
      "For a privacy question or a right over submitted information, use the contact page with enough detail to understand the request. Generator text and local preferences are not held on our servers, so we cannot retrieve or delete browser-only copies; clearing site data handles those.",
    ],
  },
];
