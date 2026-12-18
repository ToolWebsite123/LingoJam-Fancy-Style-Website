import type { LegalSection } from "@/components/LegalArticle";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const privacyIntro: string[] = [
  "This Privacy Policy explains what happens to information when you use our free Unicode text tools. The short version is simple: the words you type, paste, style, and copy are processed in your own browser, and you do not need an account to use the tools.",
  "Running any website still involves some information: preferences stored on your device, standard hosting request metadata, and anything you deliberately send through feedback or a broken-style report. This page separates those cases clearly.",
  "Draft placeholders in square brackets, such as [OPERATOR NAME], still have to be completed and legally reviewed before this policy is published as final. They are shown rather than filled with invented details, and this draft makes no claim of compliance with any particular privacy law.",
];

export const privacySections: LegalSection[] = [
  {
    id: "who-runs-this-website",
    heading: "Who runs this website",
    paragraphs: [
      `This website is operated by [OPERATOR NAME], based in [COUNTRY]. The contact email address for privacy questions is ${CONTACT_EMAIL}, and the contact page also has a feedback form. The operator name and country are placeholders to be completed before publication; no other operator identity is claimed here.`,
      "This is an independent website. It is not lingojam.com, and it is not run by any social network, chat app, or game named in the tool pages.",
    ],
  },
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
        ["Recent texts and last text", "In browser local storage on this device", "Clear in Cookie Preferences or clear site data"],
        ["Recently copied styles", "Style IDs only, in browser local storage", "Clear in Cookie Preferences or clear site data"],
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
        ["lingojam_theme_v1", "Remembers your light or dark appearance choice"],
        ["lingojam_consent_v1", "Remembers your cookie and privacy preferences"],
        ["lingojam-favorites", "Keeps favourite style IDs for quick access"],
        ["lingojam-font-size and lingojam-view-mode", "Remember preview size and grid or list layout"],
        ["lingojam-recent-history", "Up to 6 recent texts you typed, each up to 120 characters"],
        ["lingojam-last-text", "Your last non-empty input, up to 1,000 characters, so previews can restore it"],
        ["lingojam-recently-copied", "Up to 20 recently copied style IDs. It stores which styles you copied, not the copied text itself"],
        ["Other local keys", "Symbol and gaming favourites and recent symbols; the Cookie Policy lists every storage name, type, purpose, and lifetime"],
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
      "Feedback is different because you deliberately submit it. In the contact form your email address is required, so a reply is possible; your name is optional. A category and a message are also required. A broken-style report sends the style identifier and page address needed to identify the affected style.",
      "When you submit, the details are sent to the website server and recorded in a structured server log. If email or webhook forwarding is configured, the submission is also forwarded there; if it is not configured, or forwarding fails, the server log is the only record. A success message therefore means the server accepted the submission, not that an email was necessarily delivered or read.",
      "How long messages are kept, where exactly they are stored, and how quickly deletion requests are completed are not yet settled: [MESSAGE STORAGE/RETENTION]. That placeholder must be replaced with the real storage location, retention period, and deletion process before this policy is published as final.",
      "Only include what helps explain the issue: what you expected, what happened, and which style or page was involved.",
    ],
    list: {
      title: "A submission may include",
      items: [
        "Your required email address, optional name, feedback type, and message",
        "The page address and referring page, where available",
        "Coarse device, operating system, and browser information, plus the browser user-agent string seen by the server",
        "Your IP address as seen by the hosting platform, used for rate limiting and abuse prevention",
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
        "Requesting deletion of a feedback submission where applicable, under the process still to be completed at [MESSAGE STORAGE/RETENTION]",
        "Objecting to, or restricting, certain processing where applicable",
        "Withdrawing consent for optional services at any time",
      ],
    },
  },
  {
    id: "children",
    heading: "Children (draft)",
    paragraphs: [
      "Draft wording for legal review: the tools need no account and collect no profile, but the feedback form does ask for an email address. Children should not send personal information through the form, and a parent or guardian who believes a child has submitted information can contact us to ask for its deletion.",
      "The age threshold, parental-consent approach, and wording required in each country the site serves are open questions for a lawyer; no age limit is claimed in this draft.",
    ],
  },
  {
    id: "legal-basis-and-international-questions",
    heading: "Legal basis and international use: questions for legal review",
    paragraphs: [
      "This draft does not state a legal basis for each kind of processing and does not claim compliance with the GDPR, UK GDPR, CCPA/CPRA, or any other specific law. Those points depend on the completed operator details and must be settled by a qualified lawyer before publication.",
    ],
    list: {
      title: "Open questions for that review include",
      items: [
        "Who is the data controller: [OPERATOR NAME], in [COUNTRY], and is a representative needed in the EEA or UK?",
        "What is the legal basis for feedback handling, hosting logs, rate limiting, and each kind of local browser storage?",
        "Where are feedback messages and server logs stored, for how long, and how are deletion requests completed: [MESSAGE STORAGE/RETENTION]?",
        "Are messages or logs transferred internationally, including through Cloudflare or any email or webhook provider, and under what safeguards?",
        "What age threshold and parental-consent wording applies to children in the countries served?",
        "If analytics or advertising is enabled later, which consent platform, cookie lifetimes, and vendor disclosures are required?",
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
