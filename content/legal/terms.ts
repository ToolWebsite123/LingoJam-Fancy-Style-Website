import type { LegalSection } from "@/components/LegalArticle";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const termsIntro: string[] = [
  "These terms explain, in plain English, what you can expect from this website and what we expect from you. Our tools are free in your browser: type text, choose a style, and copy the result. No account, nothing to install.",
  "Please read these terms before using the tools. If you do not agree with them, do not use the website. Using a tool or copying its output means you accept the rules below.",
  "Draft placeholders in square brackets, such as [OPERATOR NAME] and [GOVERNING LAW], still have to be completed and legally reviewed before these terms are published as final.",
];

export const termsSections: LegalSection[] = [
  {
    id: "who-operates-this-site",
    heading: "Who operates this site",
    paragraphs: [
      `This website is operated by [OPERATOR NAME], based in [COUNTRY]. You can contact the operator at ${CONTACT_EMAIL} or through the contact page. These terms are governed by [GOVERNING LAW], which is a placeholder to be completed after legal review; no governing law or court is claimed in this draft.`,
    ],
  },
  {
    id: "what-this-site-offers",
    heading: "What this site offers",
    paragraphs: [
      "This website provides free online text tools, including fancy text generators, symbol pickers, and related utilities for names, bios, usernames, and messages, such as styling a profile name.",
      "Free does not mean guaranteed. We may add, change, or remove tools and styles at any time.",
    ],
    list: {
      title: "In short, you may",
      items: [
        "Use the tools free of charge, without an account.",
        "Copy the text and symbols produced and paste them into other apps.",
        "Use the styled text you create in personal and commercial projects, including profiles, posts, messages, branding, and products, subject to the limits below.",
        "Share links to our tool pages.",
      ],
    },
  },
  {
    id: "acceptable-use",
    heading: "Acceptable use",
    paragraphs: [
      "Styled text is still text, and you are responsible for what you write. Decorative letters do not hide a message from platform rules.",
    ],
    list: {
      title: "You must not use this site or its output to",
      items: [
        "Impersonate another person, brand, team, or official account, or create a name meant to be mistaken for someone else.",
        "Send spam or bulk unsolicited messages, or help others do so.",
        "Harass, threaten, bully, or target another person or group.",
        "Post scams, phishing links, or fake giveaways dressed up in styled text.",
        "Evade a platform ban or filter by disguising banned words in decorative characters.",
        "Break the law, infringe someone else's rights, or interfere with this website.",
      ],
    },
    callout:
      "A good test: if the plain version of your text would break a rule, styling it does not make it acceptable.",
  },
  {
    id: "commercial-use",
    heading: "Commercial use, exactly",
    paragraphs: [
      "You may use the styled Unicode text you create with these tools commercially, for example in a business profile, advertisement, logo wording, packaging, or merchandise. We claim no ownership of the words you type or of the styled text you copy, and no fee or credit to this site is required for that text.",
      "That permission covers the text output only. It does not give you rights in anyone else's name, trademark, logo, or wording, it does not override the rules of the platform where you post, and it does not clear a use that the acceptable-use rules above forbid. Image downloads are covered separately below because real typefaces are involved.",
    ],
  },
  {
    id: "unicode-not-fonts",
    heading: "Unicode characters, not fonts",
    paragraphs: [
      "Most copy-and-paste styles do not install or embed a font. They replace ordinary letters with look-alike characters that already exist in Unicode, the shared character standard used by phones and computers. You are copying different characters, not a typeface. Image-font tools are the exception: they draw your words with a real typeface into a picture.",
      "Each device and app draws them with its own fonts, so shape and spacing can change, and unsupported characters may show as boxes. We cannot control other apps' display.",
    ],
    subsections: [
      {
        heading: "Search and screen readers",
        paragraphs: [
          "Search may not find styled characters, and screen readers may read them oddly. For important information, plain text is safer.",
        ],
      },
    ],
  },
  {
    id: "scripts-and-languages",
    heading: "Scripts and languages",
    paragraphs: [
      "Many decorative styles come from the mathematical alphanumeric alphabets in Unicode. Those alphabets cover only the basic Latin letters A to Z and a to z (and Greek in some sets), so such styles transform only those letters and, sometimes, digits. Accented Latin letters such as é, ñ, and ü have no equivalent in those alphabets and are not converted by them; they usually pass through unchanged, as do other scripts.",
      "Urdu and Arabic text is preserved as you typed it, not converted or removed, although some tools can frame it or stretch it with kashida. In a mixed sentence, Latin words are styled while Urdu or Arabic words stay intact. Punctuation and emoji may also pass through unchanged.",
    ],
    table: {
      caption: "How different text is treated",
      headers: ["Text you type", "What usually happens"],
      rows: [
        ["Latin letters (A–Z, a–z)", "Converted into your chosen style, where that style exists."],
        ["Digits (0–9)", "Converted in some styles; unchanged where no styled digits exist."],
        ["Urdu and Arabic script", "Preserved as typed; decorative alphabets cover basic Latin letters, and some tools only frame or stretch Urdu text."],
        ["Punctuation and emoji", "Usually passed through unchanged."],
      ],
    },
  },
  {
    id: "no-affiliation",
    heading: "No affiliation with other platforms",
    paragraphs: [
      "Some pages mention other services so you can find the right tool. Mentioning a name is not a partnership. This website is independent and is not affiliated with, endorsed by, or sponsored by Instagram, Meta, Discord, TikTok, X, or any game or gaming platform mentioned here.",
      "We are also not affiliated with lingojam.com, a separate website. Platform and game names belong to their owners, and using our tools gives you no right to use those names or logos as your own.",
    ],
    table: {
      caption: "Names you may see mentioned",
      headers: ["Name mentioned", "What it means here"],
      rows: [
        ["Instagram, Meta, Discord, TikTok, X", "Places people paste styled text; we do not run them."],
        ["Games and gaming platforms", "Places people use styled usernames; we have no connection with them."],
        ["lingojam.com", "A separate website; it is not us."],
      ],
    },
  },
  {
    id: "platform-rules-and-limits",
    heading: "Platform rules and limits",
    paragraphs: [
      "Every platform sets rules for names, bios, and messages, including allowed characters and length. Those limits change, sometimes without notice.",
      "A style that works today may be rejected or displayed differently tomorrow. Check the preview in the app where you paste your text, and keep a plain version of important names. We cannot guarantee any platform will accept a particular style.",
    ],
  },
  {
    id: "image-tools",
    heading: "Image tools and licences",
    paragraphs: [
      "Image-font tools draw your words with a real typeface and let you download a PNG or SVG. Every image font offered is labelled with its licence: most are under the SIL Open Font License (OFL), and some, such as Yellowtail, Luckiest Guy, Chewy, Smokum, and Ultra, are under the Apache License 2.0. Those licences generally allow commercial use of images made with the font, but the licence shown beside the font is what governs, so check it for your intended use.",
      "The image tools do not supply icons, stock artwork, or characters: the picture is your text, the chosen typeface, and any colours, background, or decorative Unicode frame characters you selected. If your wording itself uses someone else's trademark or logo, that remains your responsibility. Do not sell or redistribute the font files themselves except as the font's licence allows.",
    ],
    list: {
      title: "Before using a generated image, check",
      items: [
        "The licence label beside the font, OFL or Apache 2.0, and any conditions it sets.",
        "Whether your wording includes a name, logo, or trademark owned by someone else.",
        "Whether the posting platform has its own rules for such images.",
      ],
    },
    callout:
      "The licence label is a summary, not legal advice. If a commercial use matters, read the font's actual licence first.",
  },
  {
    id: "availability-and-changes",
    heading: "Availability and changes",
    paragraphs: [
      "We do not promise the site will always be available or error-free. Pages may be down, or tools removed, without notice.",
      "These terms may be updated as the tools change. The version published on this page is the version that applies, so re-read it from time to time if you use the site often.",
    ],
  },
  {
    id: "as-is-and-liability",
    heading: "Provided as is: liability in plain English",
    paragraphs: [
      "The tools are provided as is, without warranties of any kind. We do not guarantee a style will display correctly everywhere, that a platform will accept it, or that the site will never make a mistake.",
      "To the extent the law allows, we are not liable for losses from using the site, such as a rejected username or locked account. You use the tools at your own risk.",
    ],
    subsections: [
      {
        heading: "Your legal rights",
        paragraphs: [
          "These terms do not remove rights you have under the law that applies to you. If part of them cannot be enforced, the rest still stands.",
        ],
      },
    ],
  },
];
