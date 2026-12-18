import type { LegalSection } from "@/components/LegalArticle";

export const contactIntro: string[] = [
  "Questions, bug reports, and ideas for new styles are all welcome here. This page explains the two ways to reach us — the feedback form and the contact address shown on this page — and what to include.",
  "You do not need an account to contact us, just as you do not need one to use the tools. The form asks for a reply address so we can answer you, and your name is optional.",
];

export const contactSections: LegalSection[] = [
  {
    id: "ways-to-reach-us",
    heading: "Ways to reach us",
    paragraphs: [
      "The feedback form on this page is the simplest route for most messages. It sorts your note into a category as you send it. If you prefer your own mail app, use the contact address displayed on this page instead.",
      "Whichever route you choose, write in plain text where you can. Styled characters can be hard to search or read with assistive technology.",
    ],
    table: {
      caption: "Choosing how to contact us",
      headers: ["Route", "Good for", "Keep in mind"],
      rows: [
        ["Feedback form", "Bugs, suggestions, and general questions", "Email required, name optional; choose a category"],
        ["Contact address on this page", "Longer messages and attachments you control", "Use a clear subject line"],
      ],
    },
  },
  {
    id: "using-the-feedback-form",
    heading: "Using the feedback form",
    paragraphs: [
      "The form has four parts: your name, which is optional; an email address, which is required so we can respond; a category; and your message. Keep the message focused on one topic where possible. The page address, referring page, and coarse device, operating system, and browser information are attached automatically to help reproduce problems.",
    ],
    subsections: [
      {
        heading: "Choosing a category",
        paragraphs: [
          "Pick Bug when something is broken, renders incorrectly, or behaves differently from what the page promises. Pick Suggestion for a new style, symbol set, or feature you would like to see. Everything else — questions, corrections, and general comments — fits under Other.",
        ],
      },
      {
        heading: "After you send",
        paragraphs: [
          "The form confirms on screen once the server has accepted your message. Submissions are recorded in server logs and, if email or webhook forwarding is configured, also forwarded there; a confirmation is not a guarantee that a message has been read or will be answered. Any reply goes to the address you entered, so check it carefully before sending.",
        ],
      },
    ],
  },
  {
    id: "reporting-a-bug",
    heading: "Reporting a bug or rendering problem",
    paragraphs: [
      "Unicode problems are usually specific: one style, one app, one device. A report naming those three things can often be reproduced straight away. The exact text you typed is the most useful detail, because a problem may affect only one letter, one symbol, or one combination of the two. If the result looked right here but changed after pasting, say that too: it points to the destination app rather than the generator, and the fix may be a different style rather than a code change.",
    ],
    list: {
      title: "Details that help most",
      items: [
        "The tool and style name where the problem appeared.",
        "The exact text you typed and the result you copied.",
        "The app or website you pasted into, and what it showed instead.",
        "Your device and browser, especially for boxes or missing symbols.",
        "Whether the same text worked in a different app or browser.",
      ],
    },
  },
  {
    id: "suggesting-a-style",
    heading: "Suggesting a style or feature",
    paragraphs: [
      "Suggestions are most useful when they describe the job, not only the look. Tell us where you would paste the result, what you have tried already, and what fell short. That context decides how a style should be built.",
      "Examples help here too. Please do not ask us to copy another site's branding or content; original styles are what we can add.",
    ],
  },
  {
    id: "accessibility-and-privacy-questions",
    heading: "Accessibility and privacy questions",
    paragraphs: [
      "If a page or control is hard to use with a keyboard, screen reader, or magnification, tell us which page and what happened. Accessibility reports are treated as bugs, not preferences.",
      "Privacy questions are welcome as well. The generators convert text locally in your browser and need no account, while the feedback form sends the details you enter so we can reply. Ask if anything in the privacy or cookie pages is unclear.",
    ],
    callout:
      "Accessibility barriers and privacy questions deserve a clear answer — use the form or the address on this page and say which page you mean.",
  },
  {
    id: "what-not-to-send",
    heading: "What not to send",
    paragraphs: [
      "Never send passwords, payment details, identity documents, or private files through the form or to the contact address. We never need them, and no genuine message from this site will ask for them.",
      "Also avoid sending other people's personal information. If an example contains a real name, handle, or conversation, trim it to the part that shows the problem. A short sample is almost always enough.",
    ],
    list: {
      title: "Keep these out of your message",
      items: [
        "Passwords, sign-in codes, and payment card details.",
        "Identity documents or private files of any kind.",
        "Personal information belonging to someone else.",
      ],
    },
  },
  {
    id: "licence-and-content-questions",
    heading: "Licence and content questions",
    paragraphs: [
      "Questions about image fonts usually turn on the licence label shown beside each typeface, such as OFL or Apache 2.0. Name the font and your intended use; the licence itself governs that use.",
      "If you believe content on this site infringes your rights, or a tool name suggests an affiliation that does not exist, contact us with the page address and the specific material concerned. This is an independent website, not lingojam.com, and platform names in tool titles describe common uses only.",
    ],
    table: {
      caption: "Matching your question to the right detail",
      headers: ["Question", "Include this"],
      rows: [
        ["Image font licence", "The font name, its label, and your intended use"],
        ["Content concern", "The page address and the exact material involved"],
        ["Broken character", "The typed text, the style, the app, and your device"],
      ],
    },
  },
  {
    id: "replies-and-expectations",
    heading: "Replies and expectations",
    paragraphs: [
      "Messages are reviewed where possible, and replies are sent where a reply is needed and a working address was provided, but a reply to every message is not guaranteed. Not every idea can be built, and a lack of change does not mean the message was ignored.",
      "To keep the conversation in one place, reply within the same thread rather than sending a fresh message about the same issue. Add new details to the same thread so the full picture stays together.",
    ],
    subsections: [
      {
        heading: "Before you send",
        paragraphs: [
          "A final check saves time: is the reply address correct, is the example text included, and is anything sensitive still in the message? If those three points are covered, your note is ready to send. Clear, specific messages are also the ones most likely to lead to a visible improvement, because they can be reproduced, tested, and checked again after a fix is made.",
        ],
      },
    ],
  },
];
