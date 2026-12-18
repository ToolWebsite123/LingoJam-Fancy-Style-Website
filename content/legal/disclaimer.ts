import type { LegalSection } from "@/components/LegalArticle";

export const disclaimerIntro: string[] = [
  "This disclaimer explains the limits of what our free text tools can promise. The short version: the tools swap your letters for decorative Unicode characters, but we cannot control how other apps display them, whether a platform accepts them, or what happens after you post them.",
  "Check your result before posting, and keep a plain-text backup of anything important.",
];

export const disclaimerSections: LegalSection[] = [
  {
    id: "general-information-only",
    heading: "General information only",
    paragraphs: [
      "The explanations, examples, and character counts on this website are general information to help you use the tools. They are not professional or legal advice, and may not cover every app or device.",
      "Platform rules change often, so an example accurate when written may later be out of date. For decisions that matter, check current platform or licence rules.",
    ],
  },
  {
    id: "unicode-not-fonts",
    heading: "Styled text is Unicode, not a font",
    paragraphs: [
      "Our copy-and-paste generators do not create, install, or embed fonts. They replace ordinary letters with similar-looking Unicode characters, the standard character set built into phones and computers. Bold, script, and bubble styles are different characters, not a fancy typeface. Image-font tools instead draw your words with a real typeface into a picture.",
      "Because the characters differ, a styled word may not match searches for the plain word, may be read strangely by screen readers, and may be rejected by fields that accept only ordinary letters, such as some username forms.",
    ],
    callout:
      "If a form refuses styled text, the characters are usually being rejected, not your device failing. Try the plain version.",
  },
  {
    id: "rendering-varies",
    heading: "Rendering varies by device and app",
    paragraphs: [
      "Our preview is drawn by your current browser on your current device. On a different phone, system, or app version, built-in fonts may draw the same characters heavier, narrower, or plainer, and unsupported characters may appear as boxes, question marks, or ordinary letters.",
      "We therefore cannot guarantee your text looks the same everywhere. If appearance matters, test it in the actual app, ideally on another device, before relying on it.",
    ],
    table: {
      caption: "Why the same text can look different",
      headers: ["What changes", "What you might see"],
      rows: [
        ["Phone or computer model", "Different built-in fonts change shapes and spacing."],
        ["App or browser version", "Older versions may show boxes for newer characters."],
        ["Platform filters", "Some apps strip, replace, or block decorative characters."],
        ["Dark mode and text size", "Thin styles can become hard to read when small."],
      ],
    },
  },
  {
    id: "scripts-and-languages",
    heading: "Script and language limits",
    paragraphs: [
      "Most decorative Unicode alphabets, including the mathematical alphanumeric alphabets behind bold, italic, and script styles, cover only the basic Latin letters A to Z and a to z, with Greek in some sets. They were designed for mathematics, so there is no styled version of most other characters to convert to. Accented Latin letters such as é, ñ, and ü are not converted by those alphabets and usually pass through unchanged.",
      "Urdu and Arabic text is therefore preserved as typed, not converted or deleted, although some tools can frame it or stretch it with kashida. In a mixed sentence, Latin words are styled while Urdu or Arabic words stay in their original form. That is expected behaviour, and it protects your words from being mangled.",
    ],
    subsections: [
      {
        heading: "Digits, punctuation, and emoji",
        paragraphs: [
          "Some styles include styled digits and some do not. Punctuation and emoji usually pass through unchanged, keeping your text readable instead of dropping characters.",
        ],
      },
    ],
  },
  {
    id: "platform-limits-change",
    heading: "Platform limits change",
    paragraphs: [
      "Instagram, Discord, TikTok, X, games, and other services set limits for names, bios, and messages. They change those limits from time to time, sometimes quietly.",
      "Counts and examples here are guidance, not a promise of acceptance. A name that fits today may be too long tomorrow. Always trust the message shown by the platform itself over general guidance, including ours.",
    ],
    list: {
      title: "Before posting styled text",
      items: [
        "Paste it into the real app and check its preview.",
        "Keep a plain-text version ready in case it is rejected.",
        "Check the name is still readable and searchable.",
        "Re-check important bios after major app updates.",
      ],
    },
  },
  {
    id: "no-affiliation",
    heading: "No affiliation with named platforms",
    paragraphs: [
      "Our pages mention Instagram, Meta, Discord, TikTok, X, and various games because people style text for those places. Naming a platform does not mean we are connected to it. This website is independent and is not affiliated with, endorsed by, or sponsored by any of those companies, platforms, games, or publishers.",
      "We are also not affiliated with lingojam.com, a separate website. For account, username, or removed-post problems on another service, only that service can help; we have no access to their systems.",
    ],
  },
  {
    id: "image-licences",
    heading: "Images and licence guidance",
    paragraphs: [
      "Image-font downloads combine your text with a real typeface. Every image font offered is labelled with its licence: most are under the SIL Open Font License (OFL), and some, such as Yellowtail, Homemade Apple, Luckiest Guy, Chewy, Smokum, and Ultra, are under the Apache License 2.0. Those licences generally allow commercial use of images made with the font, subject to their conditions.",
      "The tools do not supply icons, stock artwork, or licensed characters. Decorative frames are Unicode symbol characters, and colours and backgrounds are settings you choose. We cannot grant rights in wording, names, or trademarks you put into an image, so a download is not automatically cleared for every use.",
    ],
    table: {
      caption: "Checking an image before use",
      headers: ["Question to ask", "Why it matters"],
      rows: [
        ["Which licence is labelled beside the font?", "OFL and Apache 2.0 set different conditions; the label tells you which to read."],
        ["Does your wording use someone else's brand?", "Names, logos, and trademarks belong to their owners, whatever font draws them."],
        ["Are you redistributing the font itself?", "Font files may only be shared as their licence allows; an image of your words is different."],
        ["Does the destination platform restrict images?", "Platform rules apply on top of the font licence."],
      ],
    },
    callout:
      "The licence label is guidance, not legal advice. For an important commercial use, read the font's actual OFL or Apache 2.0 licence first.",
  },
  {
    id: "accuracy-and-availability",
    heading: "Accuracy and availability",
    paragraphs: [
      "Mistakes happen: a letter may map incorrectly, or a described limit may have changed. The site is provided as is, without warranties or a promise of availability.",
      "Tools, styles, and pages may change or be removed without notice.",
    ],
    list: {
      title: "If a result looks wrong",
      items: [
        "Correct it before posting.",
        "Choose another style.",
        "Fall back to plain text.",
      ],
    },
  },
  {
    id: "your-responsibility",
    heading: "Your responsibility and liability",
    paragraphs: [
      "You are responsible for the text and images you create and where you post them. That includes following platform rules and not using styled text for impersonation, spam, harassment, scams, or disguising banned words. Decorative characters exempt no one from those rules.",
      "In plain English, and to the extent the law allows, we are not liable for losses from using this site, such as a rejected username, a restricted account, badly displayed text, or an image licensing dispute. You use the tools at your own risk; checking the final result avoids most problems.",
    ],
    subsections: [
      {
        heading: "A final practical check",
        paragraphs: [
          "Read your styled text as a stranger would: is it readable, does it say what you meant, and would it still make sense if some characters showed as plain letters?",
        ],
      },
    ],
  },
];
