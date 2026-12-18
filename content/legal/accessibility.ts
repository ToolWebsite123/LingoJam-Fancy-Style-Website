import type { LegalSection } from "@/components/LegalArticle";

export const accessibilityIntro: string[] = [
  "This statement describes how this website is built for keyboards, screen readers, magnification, and reduced-motion settings — and where styled text itself creates limits no page design can remove.",
  "The short version: the pages aim to be navigable and readable for everyone, while decorative Unicode characters can be skipped or read awkwardly by assistive technology. Understanding that difference helps you choose where styling is harmless fun and where it would shut someone out of information they need. Many generator pages therefore include a Copy plain text option for essential information.",
];

export const accessibilitySections: LegalSection[] = [
  {
    id: "our-approach",
    heading: "Our approach",
    paragraphs: [
      "Accessibility here is treated as part of whether a tool works, not as decoration added afterwards. A generator that cannot be reached by keyboard is broken for the people who rely on one, even if it looks fine.",
      "That approach has two sides. The first is the website itself: headings, labels, focus order, contrast, and motion. The second is the output: styled characters that land in bios and names, where other people's assistive technology must handle them.",
    ],
  },
  {
    id: "navigating-the-site",
    heading: "Navigating the site",
    paragraphs: [
      "Pages use clear headings and landmarks, with a skip link to the main content, so users can move by section. Controls are real buttons, links, and fields with visible labels.",
    ],
    subsections: [
      {
        heading: "Keyboard use",
        paragraphs: [
          "Menus, tool controls, and copy actions are reachable and operable by keyboard, and the focused element is outlined so you can see where you are. Tab order follows the visual order of the page, so moving through a tool should feel predictable rather than jumping between distant parts of the screen without warning. A control that cannot be reached is a bug worth reporting.",
        ],
      },
      {
        heading: "Status announcements",
        paragraphs: [
          "Copying a result announces its confirmation through live regions, and form errors are described in text beside the field.",
        ],
      },
    ],
  },
  {
    id: "reading-comfort",
    heading: "Reading comfort",
    paragraphs: [
      "The site offers light and dark themes. The main text and background colour pairs in both themes, including secondary text and white text on brand-colour buttons, were measured on 18 December 2026 and each measured at least 4.5 to 1, the WCAG AA contrast ratio for normal text; a dark-theme brand colour that measured below that was darkened as part of that check. That is a measurement of those colour pairs, not a claim that every element on every page meets WCAG. Layouts stack on narrow screens instead of forcing sideways scrolling, and tables rearrange into labelled rows.",
      "Motion is restrained, and animations respect the reduced-motion setting in your operating system or browser. Decorative animation should quieten accordingly.",
    ],
    list: {
      title: "Reading features to know about",
      items: [
        "Light and dark themes; main text and button colour pairs measured at 4.5 to 1 or better on 18 December 2026.",
        "Responsive layouts that stack instead of scrolling sideways.",
        "Reduced-motion support for decorative animation.",
        "Visible focus outlines for keyboard navigation.",
      ],
    },
  },
  {
    id: "styled-text-and-screen-readers",
    heading: "Styled text and screen readers",
    paragraphs: [
      "Here is the honest limit. Bold, cursive, gothic, circled, and similar styles are not ordinary letters in a fancy font; they are different Unicode characters. A screen reader may skip them, spell them out, or announce each one's long technical name.",
      "Braille displays and search tools can struggle with the same characters, and voice control may not match a styled name to the words a person speaks. Copying styled text into another app does not solve this, because the characters themselves travel with the words and carry the same reading problems into their new home. Styled text is decoration; meaning should never depend on it.",
    ],
    callout:
      "Treat styled text as decoration: keep names, instructions, dates, prices, and contact details in plain text that every reader can access.",
  },
  {
    id: "the-plain-text-option",
    heading: "The plain text option",
    paragraphs: [
      "Many generator pages include a Copy plain text option alongside the styled results, in the style card menu or beside the output. Use it whenever the words carry information someone needs.",
    ],
    table: {
      caption: "Where each kind of text belongs",
      headers: ["Content", "Safer choice", "Why"],
      rows: [
        ["Headline or decorative divider", "Styled text", "Losing it does not lose information"],
        ["Instructions, dates, and prices", "Plain text", "Everyone must be able to read them"],
        ["Names people search for", "Plain text, styled copy optional", "Search matches ordinary spelling"],
      ],
    },
  },
  {
    id: "image-fonts-and-images",
    heading: "Image fonts and images",
    paragraphs: [
      "Image fonts turn your words into a downloadable PNG or SVG picture. Pictures of text are invisible to screen readers without alternative text, and cannot be searched or copied as text.",
      "Each image font carries a licence label, such as OFL or Apache 2.0, shown with the typeface. That label concerns permission, not accessibility; add a caption or alt text with the same words.",
    ],
    list: {
      title: "Publishing image lettering accessibly",
      items: [
        "Write alt text or a caption containing the same words.",
        "Do not put essential information only inside the image.",
        "Keep a plain-text version wherever the image is shared.",
      ],
    },
  },
  {
    id: "known-limitations",
    heading: "Known limitations",
    paragraphs: [
      "Some decorative symbols, combining marks, and heavily layered styles are inherently hard for assistive technology to interpret, and previews of image fonts cannot convey their lettering to a screen reader beyond their labels. Third-party apps also vary: a style that reads acceptably in one place may be skipped in another.",
      "We would rather name these limits than promise a flawless experience we cannot guarantee. A statement that admits where the problems are lets you plan around them — keeping a plain version, adding alt text, testing in the destination app — instead of discovering them only after an audience has already been excluded. Effort goes where we have control: structure, labels, focus, contrast, motion, and clear warnings.",
    ],
    table: {
      caption: "Limits and the practical workaround",
      headers: ["Limitation", "Workaround"],
      rows: [
        ["Screen readers skip or spell styled letters", "Keep essential wording in plain text"],
        ["Image lettering has no readable text", "Add alt text or a caption with the words"],
        ["Apps render symbols inconsistently", "Test in the destination app before publishing"],
      ],
    },
  },
  {
    id: "testing-status",
    heading: "Testing status, stated plainly",
    paragraphs: [
      "This statement does not claim WCAG conformance, and no formal WCAG audit has been completed. The checks actually run for the 18 December 2026 update were: measuring the main light and dark text, secondary-text, and brand-button colour pairs; automated type, unit, and build checks; and local browser checks of the legal pages, the cookie preferences dialog, and the contact form. Screen readers, voice control, braille displays, and magnification software were not tested in that update, so problems with those tools may exist and are worth reporting.",
    ],
  },
  {
    id: "reporting-a-barrier",
    heading: "Reporting an accessibility barrier",
    paragraphs: [
      "If any page or control blocks you — unreachable by keyboard, unlabelled for a screen reader, unreadable at magnification, or moving despite a reduced-motion setting — please tell us through the feedback form or the contact address shown on the contact page. No account is needed to report a problem.",
      "The most helpful reports name the page, the control, the assistive technology and browser you used, and what you expected to happen. Describing the barrier clearly is enough; you need not diagnose the cause.",
    ],
    subsections: [
      {
        heading: "What happens next",
        paragraphs: [
          "Accessibility reports are handled as defects in the site, not as feature requests. Where a barrier comes from styled output rather than the page itself, we will say so plainly and point to the plain text option instead of pretending the limitation away.",
        ],
      },
    ],
  },
];
