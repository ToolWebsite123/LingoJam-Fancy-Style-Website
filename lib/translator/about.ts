import { countRules, translate, type TranslatorDef } from "./engine";

/**
 * Generated "About" copy for official translators that have no hand-written
 * `def.about`. Produces real, translator-specific text (name, languages,
 * description, example rules with live translations, rule counts) of
 * 300–600 words. The word-count guard at the end pads/trims optional
 * paragraphs so the range holds for any rule set, including empty ones.
 */

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function exampleList(def: TranslatorDef): string {
  const pairs = [...def.phrases, ...def.words]
    .filter(([a, b]) => a.trim() && b.trim())
    .slice(0, 6);
  if (pairs.length === 0) return "";
  const items = pairs.map(([a, b]) => `“${a}” becomes “${b}”`);
  return items.length === 1
    ? items[0]!
    : `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

export function generateOfficialAbout(def: TranslatorDef): string {
  const name = def.name?.trim() || "This translator";
  const lang1 = def.lang1?.trim() || "English";
  const lang2 = def.lang2?.trim() || "the target style";
  const total = countRules(def);
  const examples = exampleList(def);
  const sample = translate("Hello friend, thank you!", def, "forward");
  const hasSample = sample && sample.toLowerCase() !== "hello friend, thank you!";

  const paragraphs: string[] = [
    `The ${name} translator turns ${lang1} into ${lang2} instantly, right in your browser. ` +
      `Type or paste any text into the box above and the ${lang2} version appears as you type — ` +
      `there is nothing to install, no account to create, and no waiting for a server to respond. ` +
      (def.description?.trim()
        ? `${def.description.trim()} `
        : "") +
      `Whether you are writing a chat message, a social media bio, a username, a caption, or just ` +
      `having fun with friends, ${name} gives your words a completely different personality in seconds.`,

    `How does it work? Behind the scenes, ${name} is powered by ${total} hand-picked translation ` +
      `${total === 1 ? "rule" : "rules"} that map ${lang1} words, phrases, and letter patterns onto their ` +
      `${lang2} equivalents. Whole phrases are matched first, so common expressions are converted as a ` +
      `unit, and then individual words and letter patterns are swapped one by one. Capitalisation is ` +
      `preserved where it makes sense, punctuation and spacing are left exactly as you typed them, and ` +
      `any word the translator does not know is passed through unchanged, so your sentence always stays ` +
      `readable even when it mixes everyday language with names, slang, or hashtags.` +
      (examples ? ` For example, in ${name} ${examples}.` : "") +
      (hasSample
        ? ` Try it yourself: typing “Hello friend, thank you!” produces “${sample}”.`
        : ""),

    def.reverse
      ? `Translation works in both directions. Press the “Swap direction” button and the translator ` +
        `flips around, converting ${lang2} back into ${lang1} so you can decode a message someone sent ` +
        `you, check what your own text means, or simply play with the language from the other side. ` +
        `The “Random sentence” button is a quick way to see the translator in action: it fills the box ` +
        `with a sample sentence and translates it immediately, which is perfect for testing how different ` +
        `kinds of sentences — questions, greetings, jokes, and everyday phrases — come out in ${lang2}.`
      : `The “Random sentence” button is a quick way to see the translator in action: it fills the box ` +
        `with a sample sentence and translates it immediately, which is perfect for testing how different ` +
        `kinds of sentences — questions, greetings, jokes, and everyday phrases — come out in ${lang2}. ` +
        `You can also clear the box at any time and start again with fresh text, and everything you type ` +
        `stays on your device while you experiment with different wording.`,

    `People use ${name} for all sorts of things: spicing up Discord and gaming chats, writing ` +
      `eye-catching Instagram and TikTok bios, creating playful usernames and clan tags, sending ` +
      `joke messages to friends, and adding character to comments, captions, and profile names. ` +
      `Because the result is plain Unicode text, you can copy it with the Copy button and paste it ` +
      `almost anywhere — chat apps, social networks, games, documents, and websites — without any ` +
      `special font or app being needed on the other side. If you want to share the translator itself, ` +
      `the Share link button copies this page's address so anyone can open it and start translating ` +
      `straight away.`,

    `A few tips will help you get the best results. Short, everyday sentences usually translate most ` +
      `cleanly, because the rules are tuned for common words and phrases. If a word comes through ` +
      `unchanged, try a simpler synonym or a different spelling — small changes can unlock a much ` +
      `better ${lang2} version. Reading the result out loud is a good test of whether it sounds right, ` +
      `and you can always tweak a word or two by hand after copying. And if you have an idea for a ` +
      `word that should be added, the suggestion box on this page lets you propose new ${lang1} to ` +
      `${lang2} pairs for review.`,

    `Finally, if ${name} inspires you, you can build a translator of your own for free. The Create a ` +
      `Translator page lets you add your own words, phrases, prefixes, and suffixes, test them live as ` +
      `you type, choose a theme, and publish your creation with its own shareable link — publicly, so ` +
      `it appears in the Browse list for everyone, or unlisted, so only people with the link can open ` +
      `it. It is the same system that powers ${name}, and it takes only a few minutes to make something ` +
      `completely your own.`,
  ];

  // Optional padding paragraphs, added only if a very short rule set /
  // missing description leaves the text under the 300-word floor.
  const padding: string[] = [
    `Translators like ${name} are part of a long internet tradition of playful language tools: ` +
      `they take the way people already write to each other and exaggerate it into a style of its own. ` +
      `That is what makes ${lang2} fun to read and even more fun to write — every message becomes a ` +
      `small performance, and ordinary sentences suddenly feel like they belong to a character, a ` +
      `fandom, or an inside joke shared with your friends.`,
    `There is no limit on how much you can translate here. Translate one word, one sentence, or a ` +
      `whole paragraph; come back as often as you like; and use the result wherever plain text is ` +
      `accepted. The translator is free, works on phones, tablets, and computers, and needs no ` +
      `sign-up, so the only thing standing between you and ${lang2} is the text you type into the box.`,
  ];

  const chosen = [...paragraphs];
  let pi = 0;
  while (countWords(chosen.join("\n\n")) < 330 && pi < padding.length) {
    // Insert padding before the closing "create your own" paragraph.
    chosen.splice(chosen.length - 1, 0, padding[pi++]!);
  }
  // Trim optional middle paragraphs if an unusually long description or
  // example list pushes the text past the 600-word ceiling.
  while (countWords(chosen.join("\n\n")) > 580 && chosen.length > 3) {
    chosen.splice(chosen.length - 2, 1);
  }

  return chosen.join("\n\n");
}
