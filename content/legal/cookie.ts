import type { LegalSection } from "@/components/LegalArticle";

export const cookieIntro: string[] = [
  "This Cookie Policy explains cookies and similar browser storage used by our free Unicode text tools. Most of what the site remembers today is practical information on your own device, such as your theme, favourite styles, and consent choice, not advertising data.",
  "Google Analytics 4 and Google AdSense are planned, not described here as active. If enabled later, their cookies or similar identifiers must follow the consent approach below, especially in the European Economic Area, the United Kingdom, and Switzerland.",
];

export const cookieSections: LegalSection[] = [
  {
    id: "cookies-and-similar-storage",
    heading: "Cookies and similar browser storage",
    paragraphs: [
      "Cookies are small pieces of text a website asks your browser to save and send back with later requests. Local storage instead keeps values in your browser for the site to read on your device, without attaching them to every request. A service worker cache stores page files and assets for faster loading or limited offline use.",
    ],
    subsections: [
      {
        heading: "Why this distinction matters",
        paragraphs: [
          "Calling everything a cookie can hide where information goes. A theme in local storage stays in that browser, while a future analytics or advertising identifier could be read by the service that set it. This policy names each storage type and purpose separately.",
        ],
      },
    ],
  },
  {
    id: "storage-used-now",
    heading: "Browser storage used now",
    paragraphs: [
      "The tools use functional browser storage to remember choices you made on the site. These values support the interface and saved items; they are not an account or server-side profile. Clearing them resets this browser only, not another browser or device.",
    ],
    table: {
      caption: "Current storage by purpose",
      headers: ["Type", "Purpose", "If cleared"],
      rows: [
        ["Local storage", "Theme, consent, favourites, font size, and view mode", "Preferences return to their defaults"],
        ["Local storage", "Recent inputs and your last text for convenience", "Recent entries are no longer shown"],
        ["Service worker cache", "Visited pages, scripts, styles, fonts, and images", "Pages download again when you revisit"],
        ["Session storage", "Short-lived recovery information for page loading", "Removed when the browser session ends"],
      ],
    },
  },
  {
    id: "functional-preferences",
    heading: "Functional preferences on your device",
    paragraphs: [
      "Functional storage makes the generators easier to reuse, remembering the interface and styles you wanted close at hand without sign-in. Preferences are read in your browser and are not sent to our servers merely because you opened a tool or generated text.",
    ],
    list: {
      title: "Examples of functional values",
      items: [
        "Light or dark theme selection",
        "Saved favourite styles and symbols",
        "Preview font size and grid or list view",
        "Recent inputs and the last text you were editing",
        "Your cookie and privacy consent choice",
      ],
    },
  },
  {
    id: "consent-choice-storage",
    heading: "How your consent choice is remembered",
    paragraphs: [
      "Your cookie or privacy choice is stored locally in your browser, with the separate analytics and advertising settings you selected, so it can be respected on later visits. Storing the choice is functional: without it, the site could keep asking or fail to honour a rejection.",
      "Clearing site data removes that choice too. The site may then ask again before any future non-essential service is allowed to run.",
    ],
  },
  {
    id: "service-worker-cache",
    heading: "Service worker and offline cache",
    paragraphs: [
      "The site may register a service worker that caches pages and static assets on your device. Core and visited pages can be kept for faster repeat loading or limited offline use, along with scripts, styles, fonts, and images.",
    ],
    subsections: [
      {
        heading: "What the cache is not",
        paragraphs: [
          "The cache is not an account or a server copy of generator activity. Share-link text is not meant to create separate cached copies, and feedback submissions are not cached pages. Browser site-data controls can remove the cache; the next visit downloads fresh files.",
        ],
      },
    ],
  },
  {
    id: "planned-analytics-and-advertising-cookies",
    heading: "Planned analytics and advertising cookies",
    paragraphs: [
      "Google Analytics 4 and Google AdSense are planned services for measuring high-level use and helping keep the tools free. This section describes the intended controls before activation; it is not a claim that either service is currently setting cookies on the site. The live cookie list should be updated if and when that changes.",
    ],
    table: {
      caption: "Planned services and consent status",
      headers: ["Planned service", "Intended purpose", "Consent approach"],
      rows: [
        ["Google Analytics 4", "Understand tool visits and actions such as Copy", "Non-essential; consent where required"],
        ["Google AdSense", "Show advertising that supports free tools", "Advertising choices controlled by consent"],
        ["Consent platform", "Record and communicate visitor choices", "Planned for EEA, UK, and Switzerland"],
      ],
    },
    callout:
      "Your typed, pasted, generated, or copied text must never be placed in analytics events, advertising requests, or cookie values.",
  },
  {
    id: "consent-mode-and-regions",
    heading: "Consent Mode v2 and regional choices",
    paragraphs: [
      "Before advertising or non-essential analytics is enabled for visitors in the European Economic Area, the United Kingdom, or Switzerland, the plan is to present a Google-certified consent management platform integrated with Google Consent Mode v2. That platform would let visitors accept, reject, or customise the relevant purposes and return later to change their minds.",
      "Consent should be specific rather than bundled into using a generator. Choosing a style, copying a result, or continuing to browse must not be treated as agreement to optional analytics or advertising storage.",
    ],
    list: {
      title: "Consent signals may cover",
      items: [
        "Analytics storage for measurement cookies or identifiers",
        "Ad storage for advertising cookies or identifiers",
        "Ad user data sent for advertising purposes",
        "Ad personalisation based on visitor information",
      ],
    },
  },
  {
    id: "how-to-control-storage",
    heading: "How to control or delete storage",
    paragraphs: [
      "You remain in control of storage in your own browser. Use the site's cookie preferences control where available to review optional analytics and advertising choices, and use browser settings to block or delete cookies, local storage, and cached site data. Browser controls vary, but they are usually found under privacy, site settings, or clear browsing data.",
      "Changing a consent choice affects future optional storage; it does not rewrite preferences you saved locally, such as favourites or theme. Clearing all site data is the broader reset and removes both kinds of values from that browser.",
    ],
    list: {
      title: "To reset this site in your browser",
      ordered: true,
      items: [
        "Open your browser's privacy or site-settings area",
        "Find this website in the list of sites with stored data",
        "Clear its cookies, local storage, and cached files",
        "Reload the page and choose your preferences again",
      ],
    },
  },
  {
    id: "rejecting-cookies-and-changes",
    heading: "Rejecting cookies, changes, and questions",
    paragraphs: [
      "Rejecting non-essential cookies, blocking local storage, or clearing the offline cache must not prevent the core text generators from working. You may lose remembered themes, favourites, recent inputs, display settings, or offline copies, but you can still type, generate, and copy styled text without an account.",
      "We may update this policy when browser storage changes or when planned analytics, advertising, or consent tools are activated. The revised version will appear on this page and should describe the services actually in use. Questions about cookies or consent can be sent through the contact page; please do not include passwords or sensitive personal information.",
    ],
  },
];
