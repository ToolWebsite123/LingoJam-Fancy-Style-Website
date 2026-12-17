import type { Phase4GamingSlug } from "@/content/tools/phase4-gaming";

export type GamingArticleBlock =
  | { type: "p" | "h3"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "table"; caption: string; head: string[]; rows: string[][] };

export interface GamingArticle {
  sections: { id: string; heading: string; blocks: GamingArticleBlock[] }[];
  faqHeading: string;
  faq: { question: string; answer: string }[];
  images: { src: string; alt: string }[];
}

export const GAMING_ARTICLES: Record<Phase4GamingSlug, GamingArticle> = {
  "free-fire-stylish-name": {
    "sections": [
      {
        "id": "free-fire-stylish-name-generator",
        "heading": "Free Fire Stylish Name Generator",
        "blocks": [
          {
            "type": "p",
            "text": "A free fire stylish name turns a short nickname into lobby-ready text with styled letters, frames and marks such as 亗, ★ and ꧁ ꧂. This page builds 144 copy and paste styles, each card shows visible length beside its UTF-16 length, and adds a builder for nickname, guild, guild tag and bio text."
          },
          {
            "type": "p",
            "text": "[Back to the generator](#tool)"
          }
        ]
      },
      {
        "id": "generator",
        "heading": "Free Fire Stylish Name Generator: 144 Styles to Copy",
        "blocks": [
          {
            "type": "p",
            "text": "Enter a core word such as Shadow or Luna and the cards restyle it at once. Twenty-four styles sit in each of the Framed, Aesthetic, Cute, Bold, Gothic and Pro groups, so a free fire name generator search and a free fire nickname generator search land on the same tool."
          },
          {
            "type": "p",
            "text": "The Category menu also holds a Safe-only view with 12 plainer styles. Safe here means clean font-only safest names with widely drawn letter shapes, not a promise that Garena accepts every card, because published in-game tests disagree about some alphabets and no official character list was found as of December 2026."
          },
          {
            "type": "p",
            "text": "Below the cards, the panel adds four counted modes, prefix and suffix boxes, a 20-symbol picker, invisible-space buttons, presets and a mock lobby preview. That is where a stylish name generator for free fire becomes practical, checking the string before any rename is paid for."
          }
        ]
      },
      {
        "id": "what-it-is",
        "heading": "What a Stylish FF Name Actually Is",
        "blocks": [
          {
            "type": "p",
            "text": "Free Fire has no nickname font picker, and nothing needs installing on the phone. A styled ff name is ordinary Unicode text: plain letters are swapped for lookalike characters, then symbols are placed around them, so the result pastes into the rename box as text rather than as a picture."
          },
          {
            "type": "p",
            "text": "Bold, italic, script, gothic and double-struck letters sit in Unicode's mathematical alphanumeric range. Small caps, circled, fullwidth and tiny raised letters come from other blocks, so equally fancy names can behave differently in the field."
          },
          {
            "type": "p",
            "text": "Treat copied free fire names as starting points only: a ready-made design can be too long, blocked, or already taken, so test the exact string in your rename screen."
          }
        ]
      },
      {
        "id": "how-to-make",
        "heading": "How to Make Your Name Step by Step",
        "blocks": [
          {
            "type": "p",
            "text": "Short cores work best, because decoration spends the same budget as letters. Four to seven letters leave room for one frame; longer words look cleaner unframed."
          },
          {
            "type": "ol",
            "items": [
              "Type your nickname, guild word or short phrase into the generator box.",
              "Choose a style group, switching Safe-only on for plainer shapes first.",
              "Read both counts on the card and keep the visible total at 12 or below.",
              "Copy the card and paste it into the Free Fire rename box without confirming yet.",
              "Check for boxes, missing symbols or a refusal, and keep a second choice ready."
            ]
          },
          {
            "type": "p",
            "text": "The builder panel helps at step three with mode counters and prefix or suffix symbols. Its auto-trim suggestion removes outer frame marks first, then shortens the core."
          }
        ]
      },
      {
        "id": "character-budget",
        "heading": "The 12-Character Budget and How Counting Works",
        "blocks": [
          {
            "type": "p",
            "text": "Players and guides widely report a nickname ceiling of 12 characters, with some tests also reporting a minimum of three. Garena does not publish the limit or its counting method in the official pages checked, so this page shows two counts instead of pretending one number settles the question."
          },
          {
            "type": "table",
            "caption": "The 12-Character Budget and How Counting Works",
            "head": [
              "Example",
              "Visible characters",
              "UTF-16 units",
              "Reading"
            ],
            "rows": [
              [
                "Shadow",
                "6",
                "6",
                "Plain letters, one unit each"
              ],
              [
                "ꜱʜᴀᴅᴏᴡ",
                "6",
                "6",
                "Small caps stay single-unit"
              ],
              [
                "亗Shadow亗",
                "8",
                "8",
                "Two marks add two slots"
              ],
              [
                "꧁𝐒𝐡𝐚𝐝𝐨𝐰꧂",
                "8",
                "14",
                "Bold math letters store as pairs"
              ],
              [
                "꧁༒☬Rex☬༒꧂",
                "9",
                "9",
                "Short core carries a heavy frame"
              ],
              [
                "×͜×Shadow",
                "9",
                "9",
                "The crossed mark alone uses three"
              ]
            ]
          },
          {
            "type": "p",
            "text": "Free fire stylish name cards badge fit from the visible budget while printing UTF-16 length beside it. When the two counts disagree, the rename screen is the referee: paste first, read its warning, and only then decide whether to spend a card or diamonds."
          },
          {
            "type": "p",
            "text": "Symbols, gaps and combining marks all spend slots, even when they look like one picture. Colour emoji are the riskiest spend of all, because several guides report emoji being refused, stripped, or counted while showing nothing in the nickname field."
          }
        ]
      },
      {
        "id": "style-groups",
        "heading": "Style Groups: Pro, Gothic, Bold, Cute, Aesthetic, Framed",
        "blocks": [
          {
            "type": "p",
            "text": "Each group answers a different free fire name style mood, from hard pro tags to soft cute lettering. The table below uses one core word so the shapes can be compared without decoration hiding the difference."
          },
          {
            "type": "table",
            "caption": "Style Groups: Pro, Gothic, Bold, Cute, Aesthetic, Framed",
            "head": [
              "Group",
              "Example",
              "Best use",
              "Watch out for"
            ],
            "rows": [
              [
                "Pro",
                "亗ꜱʜᴀᴅᴏᴡ亗",
                "Ranked lobbies, squad tags",
                "Heavy frames eat the budget"
              ],
              [
                "Gothic",
                "𝕾𝖍𝖆𝖉𝖔𝖜",
                "Dark, royal, attitude names",
                "Hard to read at kill-feed size"
              ],
              [
                "Bold",
                "𝐒𝐡𝐚𝐝𝐨𝐰",
                "Clear names, guild words",
                "Math letters may count double"
              ],
              [
                "Cute",
                "Ⓢⓗⓐⓓⓞⓦ",
                "Soft profiles, duo names",
                "Circled letters can box on old phones"
              ],
              [
                "Aesthetic",
                "Ｓｈａｄｏｗ",
                "Calm, spaced, minimal names",
                "Wide letters look long quickly"
              ],
              [
                "Framed",
                "『Shadow』",
                "Clan-style brackets and borders",
                "Each bracket side costs one slot"
              ]
            ]
          },
          {
            "type": "p",
            "text": "Acceptance reports conflict in a way every player should know before paying. Some published tests say small caps, bubble, wide and lookalike sets were accepted while bold, italic, script, gothic and double-struck letters were refused as sensitive characters, yet other guides and lobbies show those same math alphabets in use."
          },
          {
            "type": "p",
            "text": "Start with small caps, plain letters plus symbols, bubble or fullwidth when the rename must work first time. Try gothic or script only after the rename screen accepts the paste, keeping the safer version as backup."
          },
          {
            "type": "p",
            "text": "A free fire nickname style should stay readable in one glance for voice callouts and friend searches, so one strong word beats a wall of decoration."
          }
        ]
      },
      {
        "id": "symbols",
        "heading": "Symbols, Frames and Tags That Carry the Look",
        "blocks": [
          {
            "type": "p",
            "text": "The picker labels each symbol with its visible cost and a risk label for boxes. Safer marks include ★, 『 』, ♔, ♕, ✦, × and ❖, while ꧁ ꧂ and ༺ ༻ are higher risk on phones lacking those glyphs."
          },
          {
            "type": "table",
            "caption": "Symbols, Frames and Tags That Carry the Look",
            "head": [
              "Symbol type",
              "Examples",
              "Cost",
              "Good for"
            ],
            "rows": [
              [
                "Frames",
                "꧁ ꧂, 『 』,",
                "2 or more",
                "Wrapping the whole name"
              ],
              [
                "Combat marks",
                "亗, 乂, ☠, ⚡",
                "1 each",
                "Attitude and pro names"
              ],
              [
                "Royal marks",
                "♔, ♕, ☬, ༒",
                "1 each",
                "King, queen and VIP looks"
              ],
              [
                "Soft marks",
                "♡, ✦, ★, 彡",
                "1 each",
                "Cute and aesthetic names"
              ],
              [
                "Tiny tags",
                "ᴾᴿᴼ, ᴳᴼᴰ, ᴷᴵᴺᴳ",
                "1 per letter",
                "Superscript tag names and prefix titles; gun tag designs cost far more"
              ]
            ]
          },
          {
            "type": "p",
            "text": "The symbol palette and favorites idea is simple here: tap a symbol to place it before your styled core, or use its +S button to place it after. One matching pair plus one small extra mark is usually enough, and our [fancy symbols library](https://lingojam.online/fancy-symbols) holds more marks when a name needs a different accent."
          },
          {
            "type": "p",
            "text": "A free fire stylish name built from one frame reads cleaner than three mixed ideas. That restraint is what makes an ff name style stay recognisable in the kill feed, where tiny text and fast movement punish clutter."
          }
        ]
      },
      {
        "id": "invisible-space",
        "heading": "Invisible Space, Blank Names and Two-Word Names",
        "blocks": [
          {
            "type": "p",
            "text": "A normal keyboard space is widely reported to be refused or trimmed in the nickname field. Players therefore paste a blank-looking Unicode character between words, and the panel offers two candidates because reports conflict about which one current builds accept."
          },
          {
            "type": "table",
            "caption": "Invisible Space, Blank Names and Two-Word Names",
            "head": [
              "Character",
              "Code",
              "What reports say"
            ],
            "rows": [
              [
                "Hangul Filler",
                "U+3164",
                "The classic gap character, but several recent guides say it has been refused since the OB43 update"
              ],
              [
                "No-Break Space",
                "U+00A0",
                "A real space character that newer guides report as the working gap, though trimming can remove it at the edges"
              ]
            ]
          },
          {
            "type": "p",
            "text": "Either gap spends one of your 12 slots, so King plus gap plus Ali is seven characters before any frame. Keep the gap between visible marks, not at an edge where trimming can remove it."
          },
          {
            "type": "p",
            "text": "A fully blank nickname can be refused, already taken, or hard for teammates to find. One small visible mark keeps the mystery while staying identifiable."
          }
        ]
      },
      {
        "id": "name-ideas",
        "heading": "Name Ideas for Boys, Girls, Pro Players and Duos",
        "blocks": [
          {
            "type": "p",
            "text": "Preset nicks cover boys, girls and guild styles, and generated presets wrap your word in ready frames. Use them as patterns, not a famous player's exact name."
          },
          {
            "type": "ul",
            "items": [
              "Boys and attitude: 『SHADOW』, 亗Headshot, ★SNIPER★ and 『VIPER』 keep one hard word inside one frame.",
              "Girls and cute: ♡QUEEN♡, 『Mochi』, ★Angel★ and 『Luna』 pair soft marks with short readable cores.",
              "Pro and ranked: a tiny tag plus a plain core, such as ᴾᴿᴼViper, reads fast and leaves budget spare.",
              "Duo and couple: share one frame and similar length, for example ♛Rayyan♛ beside ♕Rania♕, so the pair looks matched in the lobby."
            ]
          },
          {
            "type": "p",
            "text": "A free fire stylish name kept for years, the new name free fire players settle on, usually passes three tests: it can be said aloud, typed by a friend, and recognised after one match. Funny, anime, animal and desi words all work when the core stays short, from Sher and Toofan to Falcon, Sakura and Ghost."
          },
          {
            "type": "p",
            "text": "For a free fire stylish name that is already taken, a nickname for free fire variant helps: change the frame, change the frame before changing the word. Uniqueness applies to the whole decorated string, so ★Viper★, 『Viper』 and 亗Viper亗 are three different names to the game."
          }
        ]
      },
      {
        "id": "guild-and-bio",
        "heading": "Guild Names, Member Tags and Profile Bios",
        "blocks": [
          {
            "type": "p",
            "text": "A guild name sits on the guild profile, while a member tag lives inside each player's nickname. The leader controls the guild name, but every member pays their own rename to wear a shared tag, so agree its exact text once."
          },
          {
            "type": "p",
            "text": "Guides describe a 3 to 12 character guild field, with rename prices reported rather than published by Garena. The panel budgets guild text at 12 and tags at four."
          },
          {
            "type": "p",
            "text": "Keep the member core short either way, because a four-character tag leaves only eight slots for the player's own word."
          },
          {
            "type": "p",
            "text": "The bio helper budgets 50 characters, matching the signature length most guides report, though the repo notes that limit as unverified in-game. Bio colour codes such as [FF0000] for red, [b] for bold and [c] for centre are reported to work only in the signature field, and every bracket counts toward the total. Our [signature drafting page](https://lingojam.online/bio-builder) drafts longer profile text before you paste it."
          }
        ]
      },
      {
        "id": "change-name",
        "heading": "How to Change Your Name in Free Fire",
        "blocks": [
          {
            "type": "p",
            "text": "Copy the finished string first, then follow the same route on Android, iPhone, Free Fire and Free Fire MAX, which share one account for linked profiles."
          },
          {
            "type": "ol",
            "items": [
              "Open Free Fire and tap your profile banner in the top-left of the lobby.",
              "Tap the pencil or edit icon beside your current nickname.",
              "Clear the old name and paste the copied string in one go.",
              "Inspect that preview for boxes, truncation and warnings before confirming.",
              "Confirm with a Name Change Card or the diamond price shown on the button."
            ]
          },
          {
            "type": "p",
            "text": "That free fire name change route is also the answer to how to write nickname in free fire with symbols: the symbols are pasted, never typed from the phone keyboard. If the paste is refused, remove emoji first, then combining marks, then one frame symbol, testing after each removal."
          },
          {
            "type": "p",
            "text": "Rename prices are the least settled fact on this page. Many guides report 390 diamonds, Garena help screenshots for some regions show 800, and a Name Change Card replaces the diamond payment when you hold one, so trust the number printed on your own confirm button."
          },
          {
            "type": "p",
            "text": "Cards are reported from events, rewards and guild-store exchanges, and new accounts often reportedly get one free change. No website can add a card or diamonds, and any page asking for your password or login code is after the account."
          }
        ]
      },
      {
        "id": "other-searches",
        "heading": "Other Ways Players Search for This Tool",
        "blocks": [
          {
            "type": "p",
            "text": "Spanish searches such as creadores de nombres para free fire and creador nombres para free fire mean name creators for the game. Cambio de nombre free fire is the rename itself, and nombre free fire means a Free Fire name, so the steps above apply."
          },
          {
            "type": "p",
            "text": "Shorter searches point here too: ff names, nickname free fire and free fire id name describe the same job. Your UID, level, items and guild stay unchanged after a rename."
          },
          {
            "type": "p",
            "text": "Some searches include a site suffix, such as name com free fire or nickname com free fire. A nickname creator for free fire only makes the text; rename, payment and acceptance happen inside Garena's game."
          },
          {
            "type": "p",
            "text": "A name creator for free fire should never ask you to sign in with your game account. This page needs no sign-up, and an ff name creator that requests credentials is a warning sign, not a feature."
          }
        ]
      },
      {
        "id": "common-problems",
        "heading": "When a Name Will Not Save",
        "blocks": [
          {
            "type": "p",
            "text": "These common problems come from five causes, and the fixes each start with a free test. Fix a refused paste in the rename box before spending a card."
          },
          {
            "type": "ul",
            "items": [
              "Too long: count the finished string, drop the frame first, or switch math letters to small caps.",
              "Boxes or question marks: the viewing phone lacks that glyph, so swap the rarest symbol for ★, ♛ or a bracket pair.",
              "Invalid name: remove emoji, stacked combining marks and normal spaces, then retest one change at a time.",
              "Name already taken: keep the core and change the frame, one letter, or add a short tag.",
              "Paste will not work: copy again, long-press inside the name field itself, and check for a stray space at either end."
            ]
          },
          {
            "type": "p",
            "text": "Send the copied string to a squadmate on a different phone before renaming, since their fonts decide what they see."
          },
          {
            "type": "p",
            "text": "Garena's abuse policy covers the words: hate speech, vulgar language, harassment and impersonation can bring a name reset without notice, and severe cases risk suspension."
          }
        ]
      },
      {
        "id": "image-fonts",
        "heading": "Downloadable Lettering for Posters and Thumbnails",
        "blocks": [
          {
            "type": "p",
            "text": "Twenty-four typefaces sit in the Image Fonts tab for PNG or SVG pictures, suited to thumbnails, guild posters, overlays and banners with no character budget."
          },
          {
            "type": "p",
            "text": "An image can never be pasted into the nickname field, because that field takes text only, so use the copy and paste free fire stylish name cards for the game itself, then reuse the same core word in an image font so your banner and lobby name match."
          },
          {
            "type": "p",
            "text": "For another battle royale, our [PUBG stylish names](https://lingojam.online/pubg-stylish-name) page budgets for that game's longer reported limit."
          }
        ]
      }
    ],
    "faqHeading": "Questions Players Ask Most",
    "faq": [
      {
        "question": "What length can a Free Fire stylish name reach?",
        "answer": "Guides and player tests widely report 12 characters at most, with symbols, gaps and marks included. Garena does not publish the limit, so paste your finished name into the rename box and let its counter confirm before you pay."
      },
      {
        "question": "Which styles are safest to try first?",
        "answer": "Small caps, plain letters with one symbol pair, bubble and fullwidth letters have the strongest acceptance reports. Bold, script and gothic math alphabets are disputed between guides, so test those in the rename screen and keep a safer backup ready."
      },
      {
        "question": "Can I put a space in my nickname?",
        "answer": "A normal space is widely reported to fail, so players paste a blank-looking character instead. Reports conflict between U+3164 and U+00A0 across updates, which is why the panel offers both and why each gap still counts as one character."
      },
      {
        "question": "How much does a rename cost?",
        "answer": "Many guides report 390 diamonds, some regional Garena screenshots show 800, and one Name Change Card can replace the payment. The price on your confirm button is the only figure that applies to your account and server."
      },
      {
        "question": "Does the same name work in Free Fire MAX?",
        "answer": "Linked Free Fire and Free Fire MAX profiles share one account, so one rename shows in both apps. Guest accounts and separate regional accounts can behave differently, so check you are renaming the profile you actually play on."
      },
      {
        "question": "Is this page run by Garena or lingojam.com?",
        "answer": "No, neither Garena nor lingojam.com runs this independent lingojam.online tool. It only creates copyable text; every rename decision stays inside the game."
      }
    ],
    "images": [
      {
        "src": "/images/gaming/free-fire-stylish-name-phone.webp",
        "alt": "Smartphone with a stylish Free Fire nickname, flame and crown, burgundy and pink"
      },
      {
        "src": "/images/gaming/free-fire-guild-tag-cards.webp",
        "alt": "Free Fire guild tag name cards in burgundy and pink"
      }
    ]
  },
  "pubg-stylish-name": {
    "sections": [
      {
        "id": "pubg-name-generator",
        "heading": "PUBG Name Generator",
        "blocks": [
          {
            "type": "p",
            "text": "A pubg name generator turns one short word into lobby-ready lettering with brackets, crowns and clan marks. This page styles a nickname for PUBG Mobile and BGMI in 144 copy and paste designs, checks each card against a 14-character budget, and adds 24 image fonts for profile art."
          },
          {
            "type": "p",
            "text": "[Back to the generator](#tool)"
          }
        ]
      },
      {
        "id": "generator-styles",
        "heading": "PUBG name generator styles on this page",
        "blocks": [
          {
            "type": "p",
            "text": "In this pubg name generator, type a callsign once and every card redraws around it, from heavy pro frames to soft cute lettering. Six groups hold 22 designs each: Pro, Framed, Gothic, Cute, Bold plus Aesthetic."
          },
          {
            "type": "p",
            "text": "Each card shows a visible count, a UTF-16 count and a fits or too-long badge for the 14 budget."
          },
          {
            "type": "p",
            "text": "This pubg name generator box also works as a pubg nickname generator for a fresh account and as a pubg names generator when a squad wants matching variants. It also serves as a pubg name creator for clan trials, because one base word can be compared across every group before anyone spends a card."
          }
        ]
      },
      {
        "id": "what-it-is",
        "heading": "What a stylish PUBG nickname actually is",
        "blocks": [
          {
            "type": "p",
            "text": "A pubg nickname looks styled because its letters are different Unicode characters, not because a font file was installed. Bold, gothic, script and double-struck alphabets mostly sit in the mathematical alphanumeric range of Unicode."
          },
          {
            "type": "p",
            "text": "That swap explains both the appeal and the failures. A copied pubg name style travels as plain text into a rename box, a bio or a chat line. It also means a design can save yet draw as an empty box on a device whose font lacks that character."
          },
          {
            "type": "p",
            "text": "Searches for a pubg font usually mean this character swap, and a mistyped pubg front search points to the same need. No downloadable typeface can be loaded into the nickname field, and the logo lettering of the game cannot become your handle."
          }
        ]
      },
      {
        "id": "how-to-use",
        "heading": "How to use the pubg name generator",
        "blocks": [
          {
            "type": "p",
            "text": "In a pubg name generator, settle the wording first; characters added afterwards stay in plain form. Keep the base word short, ideally four to eight letters, so a frame still leaves room."
          },
          {
            "type": "ol",
            "items": [
              "Enter a nickname, clan word or short bio line in the shared box.",
              "Pick a group, try a recipe, or switch Safe-only on for plainer alphabets.",
              "Read the visible and UTF-16 counts on the card you like.",
              "Press Copy, then paste the result into a notes app or game chat as a drawing check.",
              "Paste it into the rename field and inspect every character before confirming."
            ]
          },
          {
            "type": "p",
            "text": "Decorate adds frames around the word, while Customize mixes alphabets, digit styles and case choices. A name-limit checker on the page includes a PUBG and BGMI setting, and the builder below the cards adds prefix and suffix symbols."
          }
        ]
      },
      {
        "id": "style-groups",
        "heading": "Style groups and when each one fits",
        "blocks": [
          {
            "type": "p",
            "text": "Pro designs lean on thunder, warrior, sniper, crown and shield frames for a competitive lobby presence. Gothic lettering reads dark and formal, Bold stays clear at kill-feed size, and Cute uses bubble forms with hearts and stars. Aesthetic mixes spaced, script and fullwidth shapes, while Framed collects brackets, wings, squared letters and glitch effects."
          },
          {
            "type": "table",
            "caption": "Style groups and when each one fits",
            "head": [
              "Group",
              "Example look",
              "Best use"
            ],
            "rows": [
              [
                "Pro",
                "亗Headshot",
                "Ranked lobbies, clan trials"
              ],
              [
                "Gothic",
                "𝔖𝔥𝔞𝔡𝔬𝔴",
                "Dark squads, leader names"
              ],
              [
                "Bold",
                "𝐒𝐡𝐚𝐝𝐨𝐰",
                "Fast reading in the kill feed"
              ],
              [
                "Cute",
                "♡QUEEN♡",
                "Soft profiles, duo names"
              ],
              [
                "Aesthetic",
                "Ｓｈａｄｏｗ",
                "Bios, calm streamer handles"
              ],
              [
                "Framed",
                "『SHADOW』OP",
                "Clan tags, matched squads"
              ]
            ]
          },
          {
            "type": "p",
            "text": "A pubg nickname style should survive being read at a glance by teammates calling rotations. Heavy frames suit a four-letter word; our [gaming nickname generator](https://lingojam.online/gaming-name-generator) helps choose that word."
          }
        ]
      },
      {
        "id": "character-limit",
        "heading": "The 14-character budget, and why 16 also appears",
        "blocks": [
          {
            "type": "p",
            "text": "PUBG name generator pages disagree on length, so this page budgets to the stricter figure and says so openly. Guides commonly report 14 characters for PUBG Mobile and BGMI, some report 16, and the official help pages checked for this article publish no nickname length at all."
          },
          {
            "type": "p",
            "text": "Counting is the second trap. A mathematical bold letter is one visible character but two UTF-16 units, because it sits above the Basic Multilingual Plane. Small capitals and most bracket symbols are single-unit characters, so they stretch further."
          },
          {
            "type": "table",
            "caption": "The 14-character budget, and why 16 also appears",
            "head": [
              "Layout",
              "Visible cost",
              "Letters left in a 14 budget"
            ],
            "rows": [
              [
                "No decoration",
                "0",
                "14"
              ],
              [
                "One symbol each side",
                "2",
                "12"
              ],
              [
                "Clan tag plus separator",
                "3 to 5",
                "9 to 11"
              ],
              [
                "Double frame each side",
                "4",
                "10"
              ],
              [
                "Invisible gap between words",
                "1",
                "13"
              ]
            ]
          },
          {
            "type": "p",
            "text": "Spend the budget on the word first and decoration second."
          }
        ]
      },
      {
        "id": "symbols",
        "heading": "Symbols, brackets and clan tags",
        "blocks": [
          {
            "type": "p",
            "text": "Pubg symbols do the visual work that letters cannot, marking a clan, a role or a mood in one or two slots. Corner brackets 『 』 and heavy brackets hold a short tag, the crown mark 亗 signals a leader, and 彡 works as a trailing slash of speed. Stars, chess crowns, hearts, skulls and the cross × each add a different tone without changing the spelling."
          },
          {
            "type": "p",
            "text": "The symbol picker on this page lists 20 marks with their visible cost and a box-risk note. Lower-risk marks such as ★, ✦ and 『 』 draw on most devices, while Javanese wings ꧁ ꧂ and Tibetan ornaments ༺ ༻ are more likely to show as boxes in the game font. One pubg name symbol can separate a tag from a word, as in OP×Shadow, saving the slots a full frame would spend."
          },
          {
            "type": "p",
            "text": "For a tag name pubg squads can recognise, agree two to four letters, one bracket pair and one separator before anyone renames. Symbols for pubg username designs should match across the roster; see the [fancy symbol picker](https://lingojam.online/fancy-symbols) for rarer marks."
          }
        ]
      },
      {
        "id": "spaces",
        "heading": "Spaces, invisible gaps and blank-looking names",
        "blocks": [
          {
            "type": "p",
            "text": "Players asking how to give space in pubg name usually hit the same wall: an ordinary keyboard space is refused or trimmed. The common workaround is an invisible Unicode character between words, most often the Hangul Filler U+3164, which looks blank yet counts as a real character."
          },
          {
            "type": "p",
            "text": "That answers how to put space in pubg name without promising a result no website can guarantee. Copy one invisible character, place it between the two parts, and check the rename preview before confirming."
          },
          {
            "type": "p",
            "text": "Fully blank names are riskier than a gap inside a visible word. A single filler may already be taken, may be treated as empty, or may be rejected after an update. Keep at least one visible letter or symbol if you want the name to stay searchable for friends."
          }
        ]
      },
      {
        "id": "name-ideas",
        "heading": "Name ideas for boys, girls and playstyles",
        "blocks": [
          {
            "type": "p",
            "text": "In a pubg name generator, good pubg names start from how you play, then gain one decoration. Snipers suit Scope, Recon and Deadeye; rushers suit Viper, Blaze and Clutch; support players suit Revive, Medic and Cover."
          },
          {
            "type": "p",
            "text": "Among pubg names for boys, short military words with a crown or bracket pair stay readable: 亗LEGEND, 『VIPER』OP and ★SNIPER★. The best pubg names for boys are easy to shout in voice chat; a pubg boy handle should pass that spoken test."
          },
          {
            "type": "p",
            "text": "For a pubg girl name stylish enough for the lobby, soft marks around a firm word balance both sides: ♡QUEEN♡, 『Mochi』 and ★Angel★. Names for pubg duos work best as a matched pair, sharing one frame and differing by one word or symbol."
          },
          {
            "type": "p",
            "text": "Spanish searches follow the same pattern, so nombres para pubg mobile and nombres pubg mobile lead to the same short-word method. Players looking for nombres para pubg mobile para copiar y pegar can copy any card here and paste it into the rename box."
          }
        ]
      },
      {
        "id": "other-versions",
        "heading": "BGMI, New State and PC are separate name systems",
        "blocks": [
          {
            "type": "p",
            "text": "A bgmi name generator result and a PUBG Mobile result look alike, yet the accounts are separate. BGMI is Krafton's India edition with its own help centre and conduct rules, so a name saved in one game does not carry into the other. The same short design can be tried in both rename boxes, but each game decides acceptance and each rename spends that game's card."
          },
          {
            "type": "p",
            "text": "A bgmi name symbol choice follows the same caution as a mobile one: common brackets and stars first, rare wings only after a preview check. When you need a name for bgmi that a squad can copy, plain letters with one shared mark beat a fragile alphabet; the [clan name generator](https://lingojam.online/clan-name-generator) builds that tag."
          },
          {
            "type": "p",
            "text": "Pubg new state nicknames belong to yet another account system, renamed with a Nickname Change Ticket rather than a Rename Card. PC and console names are stricter still, with published rules allowing letters, numbers, hyphens and underscores only. A decorated mobile design should never be assumed to fit those fields, so keep a plain-letter version for cross-platform identity."
          }
        ]
      },
      {
        "id": "rename-card",
        "heading": "Rename Cards: changing the name in game",
        "blocks": [
          {
            "type": "p",
            "text": "How to get rename card in bgmi starts with free sources before the shop. BGMI progress missions at level 3 and level 10 reward a card, and PUBG Mobile gives its first free card through the level 10 Growth Mission."
          },
          {
            "type": "ol",
            "items": [
              "Copy the finished design and keep a simpler backup ready.",
              "Open Inventory in the lobby and find the Rename Card.",
              "Tap Use, clear the old nickname, and paste the new one.",
              "Read the preview for boxes, missing letters and spelling.",
              "Confirm only when the whole string draws correctly."
            ]
          },
          {
            "type": "p",
            "text": "Official help for both mobile games limits renaming to once per day, and each card is single-use. Shop prices are not published on the official pages checked here, although guides commonly report 180 UC. Players asking how to get name tag in pubg usually mean this card."
          }
        ]
      },
      {
        "id": "clan-bio-id",
        "heading": "Clan names, bios and your player ID",
        "blocks": [
          {
            "type": "p",
            "text": "The builder on this page separates four fields: nickname, clan name, clan tag and bio. Helper budgets are set at 14 for the nickname, 20 for a clan name, 6 for a bracketed tag and 50 for a bio line."
          },
          {
            "type": "p",
            "text": "A clan rename is not a personal rename. Guides agree that only the clan leader can rename a clan, with a separate Clan Rename Card, while members keep their own nicknames."
          },
          {
            "type": "p",
            "text": "Your pubg id is different from your nickname: it is the unique numeric Character ID shown under Basic Info on your profile. Renaming changes the display name only, not the ID, rank, friends or inventory. Share the numeric ID when a teammate must find the exact account, since styled spellings are hard to search and easy to mistype."
          }
        ]
      },
      {
        "id": "problems",
        "heading": "Common problems and fixes",
        "blocks": [
          {
            "type": "p",
            "text": "Most failures fall into a few buckets, and each bucket has a different fix."
          },
          {
            "type": "ul",
            "items": [
              "**Too long:** remove one frame symbol, shorten the base word, or switch mathematical letters to small capitals.",
              "**Invalid character:** delete emoji and ordinary spaces first, then swap the rarest symbol for a bracket or star.",
              "**Already taken:** change one letter, add a short tag, or pick a different frame; keep two backups ready.",
              "**Boxes on a friend's phone:** the character saved but that device lacks the glyph, so choose a commoner mark.",
              "**Paste arrived shorter:** some characters were dropped silently, so compare against a notes app copy.",
              "**No rename option:** the card may be unclaimed in mail, or the daily change was already used."
            ]
          },
          {
            "type": "p",
            "text": "A nickname for pubg that fails twice in the same way needs a simpler design, not a third identical attempt. Test the exact string in game chat first, since chat drawing catches many box problems for free."
          }
        ]
      },
      {
        "id": "tips",
        "heading": "Tips for a name that lasts",
        "blocks": [
          {
            "type": "p",
            "text": "Pick a word you will still like after a season of ranked matches, not a joke tied to one update. Avoid copying a famous player, both for originality and because impersonation breaks conduct rules."
          },
          {
            "type": "p",
            "text": "Keep decoration to one idea: a frame, a crown or a separator, rarely all three. Leave two spare slots under the budget so a future clan tag can be added without a full redesign."
          },
          {
            "type": "p",
            "text": "Clean wording matters more than clever symbols. BGMI conduct rules ban offensive, discriminatory and impersonating nicknames, including banned words disguised with extra characters, with penalties up to a 90-day ban and a forced rename. A name for pubg that stays clean in plain letters stays clean when styled, so check the base word before decorating it."
          },
          {
            "type": "p",
            "text": "Players who arrive through a nickfinder com pubg search want what this pubg name generator gives: a short word, a readable style and a safe paste. A pubg name symbol should support that word, not bury it. A nickname creator for pubg or a name creator for pubg cannot check live availability, because no public lookup exists. The game alone confirms whether a design is free, valid and drawable on your account."
          }
        ]
      },
      {
        "id": "image-fonts",
        "heading": "Image fonts for banners and profile art",
        "blocks": [
          {
            "type": "p",
            "text": "Under Image Fonts, your text is drawn in 24 gaming typefaces, from heavy display faces to western and horror styles. These are real font files used to draw a picture, so the result suits clan banners, thumbnails, posters and profile covers. Download the PNG or SVG, then place it wherever an image is accepted."
          },
          {
            "type": "p",
            "text": "An image cannot become a nickname, because the rename field accepts text only. Use the picture for the clan announcement and the Unicode design for the name itself, keeping the same word in both places."
          },
          {
            "type": "p",
            "text": "Try a short word in the image tab before committing to a long clan title. Heavy faces stay legible at thumbnail size, while thin script faces need larger placement."
          }
        ]
      }
    ],
    "faqHeading": "Frequently asked questions",
    "faq": [
      {
        "question": "How many characters can a PUBG Mobile or BGMI nickname have?",
        "answer": "Guides commonly report 14, some report 16, and official help publishes no length. Build to 14 visible characters and let the rename box confirm. Symbols, brackets, tags and invisible gaps all spend from the same budget."
      },
      {
        "question": "Why do boxes appear instead of letters?",
        "answer": "The game font or the viewer's phone lacks that character. Mathematical alphabets and rare ornaments are the usual culprits. Switch to small capitals, plain letters with brackets, or a common star and test again in chat."
      },
      {
        "question": "Can I rename without a Rename Card?",
        "answer": "Official help names the Rename Card as the method for changing an existing nickname. Free cards come from progress or growth missions and some events. A brand-new account chooses its first name during setup."
      },
      {
        "question": "How often can I change my name?",
        "answer": "Once per day in both mobile games, according to official help, and each change consumes one card. Prepare backups before confirming, because a typo cannot be fixed until the next day and needs another card."
      },
      {
        "question": "Is a stylish name allowed, or can it get me banned?",
        "answer": "Styling itself is text entered through the game's own rename feature. Bans attach to offensive, discriminatory or impersonating wording, including disguised banned words. Keep the base word clean and the design readable."
      },
      {
        "question": "What is the difference between my nickname and my ID?",
        "answer": "The nickname is the display name other players see and can be changed with a card. The Character ID is a fixed number for the account, found under Basic Info. Renaming never changes that number."
      }
    ],
    "images": [
      {
        "src": "/images/gaming/pubg-stylish-name-player.webp",
        "alt": "Battle game helmet, backpack and target with player banner, burgundy and pink"
      },
      {
        "src": "/images/gaming/pubg-clan-tag-cards.webp",
        "alt": "PUBG clan tag name cards in burgundy and pink"
      }
    ]
  },
  "roblox-username-generator": {
    "sections": [
      {
        "id": "roblox-username-generator",
        "heading": "Roblox Username Generator",
        "blocks": [
          {
            "type": "p",
            "text": "This roblox username generator builds 30 plain username ideas from your keyword, vibe and length, then checks each idea against the format rules. Alongside it sit 144 styled text versions, a username checker, field counters and a profile preview. Availability is unchecked here, so Roblox sign-up or Settings gives the final answer."
          },
          {
            "type": "p",
            "text": "[Back to the generator](#tool)"
          }
        ]
      },
      {
        "id": "how-to-use",
        "heading": "How to use this Roblox username generator",
        "blocks": [
          {
            "type": "p",
            "text": "Roblox username generator ideas start with one keyword you like, such as Shadow, Mochi or Pixel. Pick a vibe from Cool, Cute, Dark, Aesthetic, Gaming or Minimal, then choose Short (3 to 8), Medium (9 to 14) or Long (15 to 20). Numbers and one underscore can be switched on or off before you generate."
          },
          {
            "type": "ol",
            "items": [
              "Type a keyword and pick a vibe and length.",
              "Press Generate 30 more for a fresh batch of ideas.",
              "Tap Check on an idea to load it into the username checker.",
              "Copy one idea, or copy all 30, then test the exact spelling on Roblox."
            ]
          },
          {
            "type": "p",
            "text": "Roblox username generator output follows the username format, because the tool rejects its own ideas when a rule fails. That still leaves two checks only Roblox can do: whether another account owns the name, and whether its word filter accepts it. Keep three favourites ready instead of falling for one spelling."
          },
          {
            "type": "p",
            "text": "The checker explains a failure in plain words, such as too long, a space, a fancy character or more than one underscore. It also builds a plain version by stripping symbols and extra underscores, which you can copy or load back into the checker. A green format result means rule-valid, never available."
          }
        ]
      },
      {
        "id": "username-vs-display-name",
        "heading": "Username vs display name",
        "blocks": [
          {
            "type": "p",
            "text": "Your @username is the unique account name you sign in with, and no other account can hold the same spelling. Your display name is the public label other players see first, and another player may use the same one. Mixing these two fields causes most rejected names."
          },
          {
            "type": "table",
            "caption": "Username vs display name",
            "head": [
              "Field",
              "Unique",
              "Length",
              "Characters",
              "Changing it"
            ],
            "rows": [
              [
                "Username",
                "Yes",
                "3 to 20",
                "Letters, numbers, one underscore",
                "Costs Robux each time"
              ],
              [
                "Display name",
                "No",
                "3 to 20",
                "Plain letters safest, filter applies",
                "Free, once every 7 days"
              ],
              [
                "Bio / About",
                "No",
                "Up to 1,000 reported",
                "Styled text often works, filter applies",
                "Edit on your profile"
              ],
              [
                "Group / Community",
                "Yes, reported",
                "Up to 50",
                "Plain text safest, filter applies",
                "Rename limit reported"
              ]
            ]
          },
          {
            "type": "p",
            "text": "As of December 2026, Roblox Support describes display name changes as free once every seven days, while each username change requires Robux. The support page checked for this guide does not print a fixed Robux amount, although 1,000 Robux is widely reported. Check the amount shown on your confirmation screen before you press Buy."
          },
          {
            "type": "p",
            "text": "A taken username does not block the same words as a display name. You can keep Moon Atlas as the display name and use a close variant, such as MoonAtlasKai, as the account name underneath. Friends see the display name first, while the @username still identifies the account."
          },
          {
            "type": "p",
            "text": "Previous usernames can remain visible in Settings, on your profile and through People search. A paid change therefore does not hide an old name that gave away personal details. Choose the first username as if it will stay readable for years."
          }
        ]
      },
      {
        "id": "username-rules",
        "heading": "Roblox username rules",
        "blocks": [
          {
            "type": "p",
            "text": "A valid username has 3 to 20 characters and uses letters A to Z, numbers 0 to 9 and at most one underscore. The underscore cannot sit first or last, and spaces, dots and symbols are refused. Capital letters help reading, but they do not make a taken spelling unique."
          },
          {
            "type": "ul",
            "items": [
              "No real first or last names, phone numbers, street names or addresses.",
              "No inappropriate words or phrases, because Roblox filters every name.",
              "No name owned by another account, and no swapping with your own alt account.",
              "No styled Unicode letters, emoji or blank characters in the username."
            ]
          },
          {
            "type": "p",
            "text": "The personal information rule matters more than style. A birth year, school, town or age can follow the account through username history, even after a paid change. Invented words give the same personality without telling strangers anything useful."
          },
          {
            "type": "p",
            "text": "Display name character support is narrower than many font pages claim. Tests reported in October and December 2026 found plain letters, numbers, one space and one underscore passing, while stars, hearts, emoji, accents and styled letters were refused. Japanese characters are described by Roblox as a beta for some accounts, not a general symbol pass."
          },
          {
            "type": "p",
            "text": "That test result changes how you should use the 144 styles on this page. Treat styled output as bio, group, chat preview or other-profile text first, and keep a plain display name ready. If Roblox rejects a styled display name, the plain version is the working name, not a lesser copy."
          }
        ]
      },
      {
        "id": "username-ideas",
        "heading": "Roblox username ideas by vibe",
        "blocks": [
          {
            "type": "p",
            "text": "Strong roblox username generator picks join two clear words, stay easy to say in voice chat and leave room for one small twist. The examples below are original shapes, not availability claims. Run any favourite through the checker, then test it on Roblox."
          },
          {
            "type": "h3",
            "text": "Cool and gaming names"
          },
          {
            "type": "p",
            "text": "Cool names pair a sharp word with a fast ending, such as VoltHarbor, OnyxCircuit, FrostComet7, NeonQuarry, IronMeadow, CobaltDrift, RavenSocket, TurboWillow, PixelSummit and StormBazaar. Gaming names can name the play style instead, such as ClutchMeadow, QuestHarbor, LootLantern, SpawnWillow, TurboQuest9 and PixelRespawn. Avoid tying the permanent name to one experience you may outgrow."
          },
          {
            "type": "h3",
            "text": "Cute and aesthetic names"
          },
          {
            "type": "p",
            "text": "Cute names use soft food, animal and weather words, such as MochiHarbor, PeachyComet, BobaWillow, PuddingPaws, HoneyQuilt, CocoMeadow, BunnyLantern, MilkshakeMoon, PuffySummit and BerryBiscuit. Aesthetic names read quieter, such as lunar_haze, velvetmeadow, paleorbit, dawnwillow, quietquarry, opalharbor, ambermeadow, mossyorbit, sagewillow and cloudquilt. One underscore can separate the two words where a space cannot go."
          },
          {
            "type": "h3",
            "text": "Dark and minimal names"
          },
          {
            "type": "p",
            "text": "Dark names stay readable when the words are familiar, such as VoidHarbor, NightQuarry, GrimWillow, RavenCircuit, ShadowMeadow, OnyxLantern, CryptComet, WolfSummit, EclipseQuilt and MidnightOrbit. Minimal names use fewer parts, such as ItsHarbor, ByWillow, TheQuarry, HarborHQ, WillowCo, OrbitLab, QuiltWorks, MeadowStudio, ItsComet and ByOrbit. Short does not always mean rare, because short real words were claimed early."
          },
          {
            "type": "p",
            "text": "For a wider shortlist beyond one game, a [discord fonts tool](https://lingojam.online/discord-fonts) can test the same root word for a server profile. Bring the best plain spelling back here and check the Roblox rules again. A name that works elsewhere can still break the one underscore rule."
          }
        ]
      },
      {
        "id": "rare-taken-names",
        "heading": "Rare names and taken name fixes",
        "blocks": [
          {
            "type": "p",
            "text": "A rare username generator roblox search usually means a short, clean name with no padding digits. Invented blends are the realistic route now, because dictionary words and obvious pairs were registered years ago. Shapes such as Vyrel, Kaelix, Nyxora, Qwilla, Zephyn, Onyxa, Kryven and Azurix show the pattern without promising that any one is free."
          },
          {
            "type": "p",
            "text": "Rare-looking does not mean valuable or safe to buy. Roblox accounts and usernames are not a safe purchase from a stranger, and a seller asking for login details is a scam risk. Use this roblox username generator to make your own blend, check it on Roblox, and keep the account under your control."
          },
          {
            "type": "table",
            "caption": "Rare names and taken name fixes",
            "head": [
              "Problem",
              "Fix",
              "Example shape"
            ],
            "rows": [
              [
                "Taken pair",
                "Swap one word",
                "VoltHarbor to VoltMeadow"
              ],
              [
                "Taken spelling",
                "Add one middle underscore",
                "Volt_Harbor"
              ],
              [
                "Too plain",
                "Add a short second word",
                "VoltHarborKai"
              ],
              [
                "Too long",
                "Shorten the second word",
                "VoltHarbor to VoltHarb"
              ],
              [
                "Filter refusal",
                "Replace the flagged word",
                "Change the root, not one letter"
              ]
            ]
          },
          {
            "type": "p",
            "text": "Change one part at a time, so the name stays readable. Long digit tails, repeated x letters and swapped symbols make friend search harder and can look like a copied name. One meaningful number or one underscore is enough for most rescues."
          },
          {
            "type": "p",
            "text": "If every username version is taken, use the loved words as your display name. That free field does not need uniqueness, so the public look can stay exact while the @username carries the twist. This is the fastest honest fix, and it costs no Robux."
          }
        ]
      },
      {
        "id": "font-styles",
        "heading": "Roblox font generator styles and display names",
        "blocks": [
          {
            "type": "p",
            "text": "The roblox font generator side of this page styles your text in 144 copy and paste versions across six groups: Aesthetic, Bold, Cute, Framed, Gothic and Pro, each with 24 styles. A Safe only filter narrows the grid to 12 plainer styles. Clicking a card loads that style into the display preview, with prefix and suffix symbols you can add."
          },
          {
            "type": "p",
            "text": "People searching roblox display names copy and paste usually want a decorated label, such as a bracketed or starred name. This page gives six presets from your own text, including corner brackets, stars, hearts, wings, a suffix mark and block frames. Each preset shows its visible length against the 20 character display budget."
          },
          {
            "type": "p",
            "text": "The symbol picker lists 20 symbols with a box risk note, from lower risk stars and brackets to higher risk wing and ornate glyphs. A symbol can look fine here and still show as a box, be filtered, or be refused by Roblox. Test one symbol in the bio before spending a display name change on it."
          },
          {
            "type": "p",
            "text": "A roblox font changer does not change the Roblox app font or your username characters. It swaps plain letters for Unicode lookalikes, so the result is different text that may render differently on each device. The roblox text generator output therefore belongs in fields that accept varied text, with plain names kept for account fields."
          },
          {
            "type": "p",
            "text": "For symbols beyond the picker, the [fancy symbols picker](https://lingojam.online/fancy-symbols) gives more copy and paste marks to test in a bio. Start with one mark, save, then view your profile as another player would. If it hashes out or boxes, remove it rather than stacking more decoration."
          }
        ]
      },
      {
        "id": "bio-group-chat",
        "heading": "Bio, group and chat text",
        "blocks": [
          {
            "type": "p",
            "text": "The field modes count Username, Display Name, Bio and Group text with visible and UTF-16 counts side by side. That dual count matters because Roblox counting for styled characters is not verified here. A line that fits by visible count may still fail if Roblox counts the underlying units."
          },
          {
            "type": "p",
            "text": "Bio text is the roomiest place for roblox text, with a reported 1,000 character About limit and the same word filter as other profile text. Put the styled line, favourite experiences and a short greeting there, but leave out real name, age, school, town and contact details. A public bio can be read by strangers, not only friends."
          },
          {
            "type": "p",
            "text": "Group text uses a 50 character helper budget on this page, matching the reported Community name cap. Roblox guidance reported in December 2026 says a Community name can be updated only once every 90 days, so a group name needs more care than a display name. A [bio builder tool](https://lingojam.online/bio-builder) can help shape the profile lines that sit under a team name."
          },
          {
            "type": "p",
            "text": "The live preview shows display name, @username, bio, group line and a mock chat message together. It is a layout preview only, not a Roblox filter test and not proof that a symbol renders in an experience. Use it to judge length and readability, then confirm inside Roblox."
          }
        ]
      },
      {
        "id": "change-names",
        "heading": "How to change roblox font and names",
        "blocks": [
          {
            "type": "p",
            "text": "Searches for how to change roblox font usually mean changing the visible name style, because players cannot install a font into Roblox. Copy a styled line for the bio, or set a plain display name with capitals, one space or one underscore. The account username itself stays plain letters, numbers and one underscore."
          },
          {
            "type": "ol",
            "items": [
              "Sign in on roblox.com or in the Roblox app.",
              "Open Settings from the gear icon, or More then Settings on mobile.",
              "Open Account Info and choose Change Display Name.",
              "Type the plain display name, read it once, then select Save."
            ]
          },
          {
            "type": "p",
            "text": "Wait seven days before the next display name change, so check spelling before saving. If the field refuses symbols, use the plain version and move decoration to the bio. Refresh your profile to confirm the display name sits above the @username."
          },
          {
            "type": "p",
            "text": "Changing the @username follows the same Settings and Account Info route, then Change Username, the new spelling, your password on Roblox only, and Buy. Each change requires Robux, including returning to an old name or fixing only capital letters. Test the spelling in the change screen before confirming, and stop if the price differs from what you expected."
          }
        ]
      },
      {
        "id": "safety",
        "heading": "Safety: passwords, scams and personal details",
        "blocks": [
          {
            "type": "p",
            "text": "Never enter your Roblox password on this page or any roblox username generator site. A name tool needs only a keyword, and Roblox staff will never ask for your password, security codes or browser cookies. Sign in only on roblox.com or in the official Roblox apps."
          },
          {
            "type": "p",
            "text": "A vague roblox generator promise can hide a Robux, account or rare name scam. The same warning covers any generator for roblox that asks for login details, payment for a free name, or a download before showing ideas. Close the page, report the offer where you found it, and generate names without giving access."
          },
          {
            "type": "p",
            "text": "Keep personal details out of usernames, display names, bios and group text. Real names, birth years, schools, towns, phone numbers and addresses do not belong in public fields. If a name already exposed personal information, contact Roblox Support through official channels."
          },
          {
            "type": "p",
            "text": "Turn on 2-Step Verification and add an email address you or a parent control. Those steps protect the account behind the name, which matters more than a rare spelling. A strong name on a stolen account helps nobody."
          }
        ]
      }
    ],
    "faqHeading": "Frequently Asked Questions",
    "faq": [
      {
        "question": "Is the generator free to use?",
        "answer": "Yes. You can generate batches of 30 ideas, use the checker, copy styles and use the preview without sign-up on this page. Changing your actual @username on Roblox still requires Robux."
      },
      {
        "question": "Does it check if a username is available?",
        "answer": "No. Availability is unchecked here, and a format pass only means the spelling follows the rules. Test the exact name in Roblox sign-up or the Change Username screen."
      },
      {
        "question": "Can I use fancy fonts in my username?",
        "answer": "No. Usernames accept plain letters, numbers and at most one underscore, never first or last. Styled Unicode belongs in bio or other text first, with a plain display name as the safe option."
      },
      {
        "question": "Can symbols work in a display name?",
        "answer": "They may be refused. Recent reported tests found plain letters, numbers, one space and one underscore passing, while stars, hearts, emoji and styled letters failed. Test carefully, because the next display change waits seven days."
      },
      {
        "question": "When can the display name change again?",
        "answer": "Once every seven days, free of charge, through Settings and Account Info. The display name does not need to be unique. A name that breaks Community Standards may be reset to your username."
      },
      {
        "question": "How much does a username change cost?",
        "answer": "Roblox Support says each username change requires Robux, and 1,000 Robux is widely reported as of December 2026. The checked support page does not print a fixed amount. Confirm the price on your own Buy screen."
      },
      {
        "question": "What makes a username look rare?",
        "answer": "Short length, few or no digits and an invented blend rather than a dictionary word. Most short real words are already taken. Generate several blends and test each spelling on Roblox."
      },
      {
        "question": "Should I use my real name or birth year?",
        "answer": "No. Usernames and bios are public, and previous usernames can stay visible after a change. Use invented words that reveal taste, not identity."
      },
      {
        "question": "Is LingoJam part of Roblox?",
        "answer": "No. This is an independent fan-made tool and is not affiliated with or endorsed by Roblox Corporation. Roblox rules, filters and prices can change, so official Roblox pages govern your account."
      },
      {
        "question": "What if my favourite name is taken?",
        "answer": "Swap one word, add one middle underscore, add a short second word, or keep the exact words as your display name. Do not buy a name or account from a stranger. Generate a fresh variant and test it on Roblox."
      }
    ],
    "images": [
      {
        "src": "/images/gaming/roblox-username-block-avatar.webp",
        "alt": "Cute blocky avatar with username nameplate, burgundy and pink"
      },
      {
        "src": "/images/gaming/roblox-display-name-cards.webp",
        "alt": "Roblox display name cards in burgundy and pink"
      }
    ]
  },
  "gaming-name-generator": {
    "sections": [
      {
        "id": "gaming-name-generator",
        "heading": "Gaming Name Generator",
        "blocks": [
          {
            "type": "p",
            "text": "This gaming name generator turns a plain tag into 144 copy and paste styles, then checks each result against a game budget you select. It also has 24 image fonts for banners and thumbnails, and it works without sign-up on lingojam.online, an independent site."
          },
          {
            "type": "p",
            "text": "[Back to the generator](#tool)"
          }
        ]
      },
      {
        "id": "styles-and-budgets",
        "heading": "Gaming name generator styles and game budgets",
        "blocks": [
          {
            "type": "p",
            "text": "Type one base name and every card updates at once, so you compare looks instead of retyping. The six groups hold 24 styles each: Pro, Bold, Gothic, Aesthetic, Cute and Framed, with a Safe only view for widely supported characters."
          },
          {
            "type": "p",
            "text": "Gaming name generator cards carry a fit badge for the game chosen above them: Free Fire 12, PUBG or BGMI 14, Roblox display 20, Discord 32, Xbox 12 or Steam 32. Turn on the fits filter and cards over that budget disappear, which saves counting frames and spaces by hand."
          },
          {
            "type": "table",
            "caption": "Gaming name generator styles and game budgets",
            "head": [
              "Group",
              "Look",
              "Best first use"
            ],
            "rows": [
              [
                "Pro",
                "Sharp bold, brackets, lightning",
                "Ranked and shooter tags"
              ],
              [
                "Gothic",
                "Blackletter, skulls, swords",
                "Dark and fantasy names"
              ],
              [
                "Bold",
                "Heavy clean letters",
                "Kill feeds and scoreboards"
              ],
              [
                "Cute",
                "Bubble letters, hearts, flowers",
                "Friendly and duo names"
              ],
              [
                "Aesthetic",
                "Script, sparkles, soft frames",
                "Profiles and bios"
              ],
              [
                "Framed",
                "Wings, crowns, corner brackets",
                "A short name that needs a border"
              ]
            ]
          },
          {
            "type": "p",
            "text": "Search filters the cards by style name, and the heart saves a style to Favorites for the next visit. Copy takes one result, Copy All takes the visible set, and Share sends a link with your text and chosen style."
          },
          {
            "type": "p",
            "text": "Try presets and recipe chips load examples such as Shadow Wolf, Viper OP and Mochi. A random example button, paste and clear controls, recent inputs and a fancy to plain text converter sit in the same tool card."
          }
        ]
      },
      {
        "id": "how-to-use",
        "heading": "How to use this name maker",
        "blocks": [
          {
            "type": "p",
            "text": "Start with the plain wording, because styling cannot rescue a tag that is hard to say or spell. A username generator with name input works best when that name is short, personal and already close to the identity you want."
          },
          {
            "type": "ol",
            "items": [
              "Enter your base name, or tap a Try preset to see the cards move.",
              "Pick your game above the cards so badges use the right budget.",
              "Choose a group, search for a look, or switch on Safe only.",
              "Press Copy on one card, then paste it into the game or profile field.",
              "Save the name only after checking the preview, lobby and a friend view."
            ]
          },
          {
            "type": "p",
            "text": "The menu also copies an invisible space for fields that refuse an ordinary gap. Treat that character as a real character in the count, and test it before spending anything on a rename."
          },
          {
            "type": "p",
            "text": "This gaming name generator is a styling name maker and nickname maker, not an availability checker. It cannot see whether another player owns a tag, and no result here reserves a name on any platform."
          }
        ]
      },
      {
        "id": "name-types",
        "heading": "Username, nickname, gamertag and display name",
        "blocks": [
          {
            "type": "p",
            "text": "Four labels get mixed up, and each field follows different rules. A username generator usually makes the unique handle people type to find you, while a nickname generator makes the label shown in a lobby, party or chat."
          },
          {
            "type": "table",
            "caption": "Username, nickname, gamertag and display name",
            "head": [
              "Field",
              "Unique?",
              "Styling room",
              "Example rule"
            ],
            "rows": [
              [
                "Username or online ID",
                "Usually yes",
                "Plain letters, digits, few marks",
                "PlayStation: 3 to 16, letter first"
              ],
              [
                "Gamertag",
                "Xbox can add a suffix",
                "Plain text, spaces allowed",
                "Xbox: 12, or 15 if unique and Latin"
              ],
              [
                "Display name",
                "Often no",
                "Widest, sometimes symbols",
                "Discord: 1 to 32, emoji allowed"
              ],
              [
                "In-game nickname",
                "Varies by game",
                "Frames may work, filters vary",
                "Free Fire budget here: 12"
              ]
            ]
          },
          {
            "type": "p",
            "text": "A gamertag generator or username maker result therefore needs a plain version for console fields, even if a framed version suits Discord. Keep both forms saved: the readable core for sign-in fields, and the decorated form for display fields that accept it."
          },
          {
            "type": "p",
            "text": "That split also explains failed pastes. The name was not too ugly or too long in every case; it was simply built for a freer field than the one receiving it."
          }
        ]
      },
      {
        "id": "build-a-name",
        "heading": "Build a cool name from two seed words",
        "blocks": [
          {
            "type": "p",
            "text": "When no base name exists yet, use this game name generator approach and write down seed words from your role, animal, weather, food, colour, place or favourite object. A cool name generator pattern then joins two seeds, such as Frost plus Viper, Mochi plus Paws, or Quiet plus Harbor."
          },
          {
            "type": "ul",
            "items": [
              "Cool and clean: LunarNomad, SteelSpecter, NovaRider, SilentFalcon.",
              "Dark and stealthy: GrimHollow, RavenFang, VoidRunner, NightCipher.",
              "Cute and friendly: PeachyBunny, MochiBean, TinyOtter, CocoPaws.",
              "Funny and light: LagGoblin, PotatoAim, SirLagALot, WaffleBandit.",
              "Short and punchy: Vex, Nyx, Onyx, Havoc, Cipher, Zenith.",
              "Fantasy and RPG: Ashenveil, Thornwick, IronMedic, VelvetRune."
            ]
          },
          {
            "type": "p",
            "text": "A cute username generator style pairs soft food or animal words, while a cute name generator result can stay plain for strict fields and gain hearts later. A cool username generator style usually does the opposite: hard sounds, one image, no filler digits."
          },
          {
            "type": "p",
            "text": "Genre changes the recipe: shooter and battle royale names reward short callouts, RPG names can carry a surname feel, racing and sandbox tags can stay playful, and anime, Japanese, sci-fi or cyber words suit players who want that world in the tag. Worked examples help here: aggressive, stealth and funny vibe lists show how one keyword changes with tone."
          },
          {
            "type": "p",
            "text": "Say each finalist aloud three times, then type it from memory. If a teammate would spell it wrong in voice chat, simplify the spelling before adding any frame or symbol."
          }
        ]
      },
      {
        "id": "platform-limits",
        "heading": "Platform limits that decide the final name",
        "blocks": [
          {
            "type": "p",
            "text": "Limits below were checked against official or primary pages where those exist, as of December 2026. Mobile game budgets marked reported have no full official character list, so the rename preview in your own account is the final test."
          },
          {
            "type": "table",
            "caption": "Platform limits that decide the final name",
            "head": [
              "Platform or game",
              "Budget used or published rule",
              "Plain or styled?"
            ],
            "rows": [
              [
                "Free Fire",
                "12 reported, symbols count",
                "Styled often works, test boxes"
              ],
              [
                "PUBG Mobile or BGMI",
                "14 reported, symbols count",
                "Styled often works, filter varies"
              ],
              [
                "Roblox username",
                "3 to 20, letters, digits, one underscore",
                "Plain only"
              ],
              [
                "Roblox display name",
                "3-20 characters, free weekly change",
                "Plain is safest"
              ],
              [
                "Discord username",
                "2 to 32, lowercase, underscore or period",
                "Plain only"
              ],
              [
                "Discord display name",
                "1 to 32, spaces and emoji allowed",
                "Styled works"
              ],
              [
                "Xbox gamertag",
                "12, or 15 for unique Latin names",
                "Plain only"
              ],
              [
                "PlayStation online ID",
                "3 to 16, letter first, hyphen or underscore",
                "Plain only"
              ],
              [
                "Steam profile name",
                "32 UTF-16 units, 128 UTF-8 bytes",
                "Styled works, counts double"
              ],
              [
                "Epic display name",
                "3 to 16, change once every two weeks",
                "Plain is safest"
              ]
            ]
          },
          {
            "type": "p",
            "text": "A gaming name generator has to respect counting method, and Steam shows why: a mathematical bold letter looks like one character but uses two UTF-16 units. About 16 fully styled letters can fill a 32 unit profile name, even though the visible name looks shorter."
          },
          {
            "type": "p",
            "text": "Xbox changed its ceiling in 2026 for unique Latin gamertags, while suffixed or non-Latin names stayed at 12. Designing for 12 keeps one core tag portable to stricter fields, and the extra room becomes a bonus rather than a requirement."
          }
        ]
      },
      {
        "id": "fancy-names-and-symbols",
        "heading": "Fancy names, symbols and nickname style",
        "blocks": [
          {
            "type": "p",
            "text": "A fancy name generator swaps ordinary letters for Unicode lookalikes, such as bold, script, Fraktur, bubble or small capitals. Those fancy names are characters, not a font file, so they paste into fields that would strip real formatting."
          },
          {
            "type": "p",
            "text": "Frames add a second layer: wings, crowns, stars, corner brackets or a clan style border. Each symbol and space spends budget, so a six letter core inside a wide frame can fail a 12 character field."
          },
          {
            "type": "p",
            "text": "Choose one nickname style and stop there. Gothic letters plus skulls plus wings plus a number compete with each other, and the core word becomes the hardest part to read at lobby size."
          },
          {
            "type": "p",
            "text": "Simple marks such as a star, heart outline or bracket pair survive more fonts than rare ornaments. If a symbol shows as an empty box, the receiving game font lacks that glyph, and other players may see the same box."
          },
          {
            "type": "p",
            "text": "For a wider symbol set, the [fancy text generator](https://lingojam.online/fancy-text-generator) styles longer lines beyond gaming tags. Keep the gaming version shorter than a bio version, because name fields truncate sooner."
          }
        ]
      },
      {
        "id": "fortnite-and-mobile",
        "heading": "Fortnite names and mobile game names",
        "blocks": [
          {
            "type": "p",
            "text": "Fortnite names are Epic account display names, not a separate in-game nickname. Epic publishes a 3 to 16 character rule, a two week change wait, and bans on vulgarity, impersonation and private details, so plain fortnite usernames are the safe default."
          },
          {
            "type": "p",
            "text": "That cooldown changes the workflow: shortlist first, check spelling twice, then save once. A joke that feels fresh today still has to sit in every lobby until the next change window opens."
          },
          {
            "type": "p",
            "text": "Mobile shooters allow more decoration, but rename costs make testing matter. Paste into the rename box, read the preview at small size, and only confirm when every letter and symbol renders inside the game."
          },
          {
            "type": "p",
            "text": "Dedicated pages keep those rules separate from this general tool. Use the [free fire stylish name](https://lingojam.online/free-fire-stylish-name) page for that 12 character budget, rather than forcing one framed result into every game."
          }
        ]
      },
      {
        "id": "clan-and-squads",
        "heading": "Clan tags, squads and matching names",
        "blocks": [
          {
            "type": "p",
            "text": "A squad looks organised when members share one frame, one symbol or one short prefix, while each core name stays distinct. Matching the border is enough; identical cores make callouts and friend lists confusing."
          },
          {
            "type": "p",
            "text": "Keep the shared part to two or three characters in tight games. A long clan prefix steals the space that makes each member recognisable in a kill feed."
          },
          {
            "type": "p",
            "text": "For the team name itself, the [clan name generator](https://lingojam.online/clan-name-generator) is the separate tool built for guild and squad labels. This page then styles each player tag to sit beside that team identity."
          },
          {
            "type": "p",
            "text": "Duo and couple names follow the same rule in softer form: ToastBean with JamBean, or MochiPaws with CocoPaws. The shared ending links the pair without hiding who is who."
          }
        ]
      },
      {
        "id": "when-taken",
        "heading": "When a name is taken",
        "blocks": [
          {
            "type": "p",
            "text": "Single dictionary words were claimed years ago on large platforms, so a taken result is normal rather than a dead end. Add a meaningful second word first, such as a role, animal or place, before reaching for random digits."
          },
          {
            "type": "p",
            "text": "An awesome name maker trick is blending: Ash plus Wraith becomes Ashraith, and Frost plus Falcon can shorten to Frostfal. Blends keep the sound personal while moving into a less crowded exact string."
          },
          {
            "type": "p",
            "text": "Numbers work when they mean something and stay short, such as a jersey number. Number suffixes, leetspeak swaps and xX wrappers are extras, not identity, and long digit strings look like a default suggestion."
          },
          {
            "type": "p",
            "text": "A gaming name generator or game nickname creator cannot promise uniqueness across services, and neither can this page. Check the exact spelling in each platform editor, starting with the account you care about most."
          },
          {
            "type": "p",
            "text": "People also search for a jimpix username generator or other branded name generators when a first choice fails. This independent page is not that service; it styles your own wording and leaves availability checks to each platform."
          }
        ]
      },
      {
        "id": "image-fonts",
        "heading": "Image fonts for banners and thumbnails",
        "blocks": [
          {
            "type": "p",
            "text": "In the image tab, your wording is drawn across 24 gaming typefaces and downloads it as PNG or SVG. White on dark is the default, which suits clan banners, stream overlays, thumbnails and logos."
          },
          {
            "type": "p",
            "text": "An image cannot be pasted into a nickname field, because that field needs text. Use the copy and paste cards for the name itself, then use the same wording as artwork where a picture belongs."
          },
          {
            "type": "p",
            "text": "Keep thumbnail wording to two or three words. A full framed nickname shrinks into noise at small sizes, while a short core word stays readable on a phone feed."
          }
        ]
      },
      {
        "id": "common-problems",
        "heading": "Common problems and fixes",
        "blocks": [
          {
            "type": "p",
            "text": "**Why does my name show boxes or question marks?** The game or phone font has no drawing for one character, a problem often called tofu. Swap rare wings or stacked marks for Safe only styles, then test again inside the game."
          },
          {
            "type": "p",
            "text": "**Why was the name rejected?** Check length, allowed characters and banned words in that order. Roblox, PlayStation and Discord usernames reject most symbols even when a display name on the same service accepts them."
          },
          {
            "type": "p",
            "text": "**Why did the pasted name get shorter?** A filter may strip emoji, spaces or combining marks during save. Compare the saved result letter by letter, and keep a plain backup ready before confirming a paid rename."
          },
          {
            "type": "p",
            "text": "**Why can friends not find me?** Search usually matches plain spelling, not styled lookalikes. Share the plain core beside the decorated version, especially for friend requests and team invites."
          },
          {
            "type": "p",
            "text": "**Why does the name look cut off?** Scoreboards and kill feeds truncate long tags even when the profile field accepted them. Shorten the core or remove the frame until the full tag survives at lobby size."
          }
        ]
      },
      {
        "id": "tips",
        "heading": "Keeping a tag readable for years",
        "blocks": [
          {
            "type": "p",
            "text": "Gaming name generator copies work best when the core was designed for the strictest platform you actually use, then decorated for freer fields. Famous gamers and esports teams keep one recognisable tag for creator growth, and one portable core beats five unrelated names."
          },
          {
            "type": "p",
            "text": "Avoid lookalike traps such as lowercase l beside capital I, zero beside capital O, and rn beside m. Those pairs blur in small text and make a tag hard to type from a screenshot."
          },
          {
            "type": "p",
            "text": "Skip real full names, school names, phone fragments and exact birth dates. A gamer name generator result should identify your play style, not your private life."
          },
          {
            "type": "p",
            "text": "Screen readers may announce each styled letter under its Unicode label, turning a short tag into a long announcement. Keep decoration on the display copy, and keep chat, bios and instructions in plain text."
          },
          {
            "type": "p",
            "text": "Test on a second screen when you can, ideally a friend phone or a smaller window. A name that only works on your own bright display has not finished its checks."
          }
        ]
      }
    ],
    "faqHeading": "Frequently asked questions",
    "faq": [
      {
        "question": "How to make stylish name text for a game?",
        "answer": "Type the plain name, pick the game budget, choose a group such as Gothic or Framed, then copy one card. Paste it into the rename preview and confirm only if every character renders."
      },
      {
        "question": "How to write stylish name letters without a keyboard?",
        "answer": "You do not type them letter by letter; the generator swaps each plain letter for a Unicode lookalike. Copy the finished result, because a normal keyboard cannot produce most of those characters directly."
      },
      {
        "question": "Username versus nickname: what actually differs?",
        "answer": "A username is usually the unique handle used to find or sign in to an account. A nickname is the display label in a lobby or chat, and it may not need to be unique."
      },
      {
        "question": "Can this tool check if a name is available?",
        "answer": "No, because platforms do not publish a shared availability check for outside tools. Try the exact name in the platform editor, which is the only source that can confirm it."
      },
      {
        "question": "How long should a gaming name be?",
        "answer": "Aim for a core that fits 12 characters when you play across console and mobile fields. Longer display names can work on Discord or Steam, but they truncate sooner in matches."
      },
      {
        "question": "Are symbols allowed in every game name?",
        "answer": "No, because each field publishes or enforces its own character set. Symbols suit many display names and mobile nicknames, while usernames on Roblox, PlayStation and Discord stay plain."
      },
      {
        "question": "What makes a cool name instead of a generic one?",
        "answer": "One clear image, easy spelling and a sound that matches your role. A cool name reads fast in a kill feed and still sounds right when a teammate says it aloud."
      },
      {
        "question": "Is this gaming name generator free to use?",
        "answer": "Yes, styles, badges, favorites and downloads here need no sign-up. Rename costs inside a game, such as cards or currency, are set by that game and are separate."
      }
    ],
    "images": [
      {
        "src": "/images/gaming/gaming-nickname-controller.webp",
        "alt": "Gaming controller in burgundy and pink"
      },
      {
        "src": "/images/gaming/gaming-nickname-idea-cards.webp",
        "alt": "Gaming nickname idea cards in burgundy and pink"
      }
    ]
  },
  "clan-name-generator": {
    "sections": [
      {
        "id": "clan-name-generator",
        "heading": "Clan Name Generator",
        "blocks": [
          {
            "type": "p",
            "text": "This gaming clan name generator builds a full clan identity, not just a pretty name, with 144 copy and paste styles, 30 name ideas at once, a matching tag, mottos and member roster formats. Pick a vibe, add your keyword, then copy the version that fits your game budget. The page also covers formulas, historical styles, character limits and what to do when a name is already taken."
          },
          {
            "type": "p",
            "text": "[Back to the generator](#tool)"
          }
        ]
      },
      {
        "id": "what-makes-a-good-clan-name",
        "heading": "What makes a good clan name",
        "blocks": [
          {
            "type": "p",
            "text": "A good clan name survives three tests. Members can say it in voice chat without spelling it, strangers can read it in a lobby list, and its initials still make sense as a short tag. Two or three words usually pass all three, while a long title fails at least one."
          },
          {
            "type": "p",
            "text": "The 144 copy and paste styles on this page only help after tone is settled. Tone matters as much as sound. A ranked shooter squad reads differently from a relaxed friend group, and a fantasy guild should not sound like a tax firm. Decide whether your clan is tactical, elite, dark, royal, funny or cute before you generate anything."
          },
          {
            "type": "p",
            "text": "Privacy and integrity notes belong in the same check. Keep personal details, real names and contact information out of the clan name, and do not copy a known esports team or creator group. A borrowed identity causes confusion and can break game rules on impersonation."
          }
        ]
      },
      {
        "id": "how-to-use",
        "heading": "How to use this clan generator",
        "blocks": [
          {
            "type": "p",
            "text": "The tool above styles the name you type and invents fresh options from your keyword. No account is needed, and results update while you work."
          },
          {
            "type": "ol",
            "items": [
              "Type your clan name or keyword, then scan the 144 style cards in the Elite, Gothic, Bold, Cute, Aesthetic and Framed groups.",
              "Turn on Safe only if your game rejects fancy letters, then copy the style that stays readable at small sizes.",
              "In the idea generator, enter a keyword, choose one of six vibes and press Generate 30 more for a fresh batch.",
              "Pick a tag suggestion, add a motto, check the roster formats and download the shortlist as a CSV file."
            ]
          },
          {
            "type": "p",
            "text": "Clan name generator results from the idea section always contain your keyword, so a mascot, founder name or home town stays in every option. Shuffle again for another 30, and copy single ideas or the whole list for a member vote. Every idea shows a badge against the game budget you selected."
          }
        ]
      },
      {
        "id": "formulas-and-styles",
        "heading": "Clan name formulas and styles",
        "blocks": [
          {
            "type": "p",
            "text": "Most strong names follow a small set of formulas, and every idea contains your keyword when you use the builder. How clan names get built is simple once the shapes are visible, and the generator controls explained below are keyword, vibe, tag and budget. Features such as CSV export and the profile preview sit after those choices. A clan names generator shuffles word banks through these shapes, and understanding the shapes helps you fix a nearly right result by hand."
          },
          {
            "type": "table",
            "caption": "Clan name formulas and styles",
            "head": [
              "Formula",
              "Example",
              "Best for"
            ],
            "rows": [
              [
                "Adjective + creature",
                "Iron Wolves",
                "Short competitive names"
              ],
              [
                "The + adjective + group word",
                "The Crimson Legion",
                "Ranked squads"
              ],
              [
                "Group word + of + element",
                "Order of Ash",
                "Fantasy guilds"
              ],
              [
                "House + your word",
                "House Kane",
                "Friend groups"
              ],
              [
                "Your word + group word",
                "Atlas Syndicate",
                "Easy recruiting"
              ],
              [
                "Two clashing nouns",
                "Toaster Warlords",
                "Funny clans"
              ],
              [
                "Compound core",
                "Emberfang",
                "Banners and logos"
              ]
            ]
          },
          {
            "type": "p",
            "text": "A random clan name generator breaks a blank page, but output still needs your filter. The best clan names generator result is rarely first, and the cool clan names generator, good clan names generator and name generator for clans searches all describe this same job. Using the generator well means respecting rules to respect: pronounceable, readable, clean tag."
          }
        ]
      },
      {
        "id": "fantasy-viking-historical",
        "heading": "Fantasy, Viking and historical clan names",
        "blocks": [
          {
            "type": "p",
            "text": "Historical styles borrow real naming logic, so a little accuracy makes them feel settled instead of random. The table below summarises the main traditions behind the keyword styles people search for."
          },
          {
            "type": "table",
            "caption": "Fantasy, Viking and historical clan names",
            "head": [
              "Tradition",
              "Naming logic",
              "Example shape"
            ],
            "rows": [
              [
                "Scottish highland",
                "Clan plus place, or Mac plus founder",
                "Clan Dunmarrow"
              ],
              [
                "Fantasy",
                "Trait, craft or totem in one compound",
                "Clan Stonebeard"
              ],
              [
                "Norse kindred",
                "Founder or place with a family ending",
                "Ravenfeeders"
              ],
              [
                "Samurai house",
                "Place based surname, family name first",
                "Takeda"
              ],
              [
                "Mongol clan",
                "Lineage name carried across generations",
                "Borjigin"
              ]
            ]
          },
          {
            "type": "p",
            "text": "A fantasy clan name generator joins a describing word to a noun, such as Ashen Vanguard. Keep the main word short, because it still has to fit a tag and banner. Clan, Kin, Order and House set the tone first."
          },
          {
            "type": "p",
            "text": "A viking clan name generator draws on Norse kindred patterns, and viking clan names generator searches expect hard sounds and family endings. Real Norse families used patronymics and bynames, so saga style clan names are a gaming convenience. English epithets such as The Ravenfeeders read faster in lobbies."
          },
          {
            "type": "p",
            "text": "A japanese clan name generator points at samurai house surnames, and a samurai clan names generator mixes real houses with invented surname style names. Those surnames come from places and landscape words. Family name comes first in Japanese order. A mongol clan name generator touches real lineage names such as Borjigin, so invent a steppe flavoured name instead of claiming one, just as Mac means son of in Scottish names."
          }
        ]
      },
      {
        "id": "short-clan-tags",
        "heading": "Short clan tags: 3, 4, 5 and 6 letter names",
        "blocks": [
          {
            "type": "p",
            "text": "The tag is what other players actually see, so short names deserve their own pass. How the tags are made matters: initials based tag suggestions on this page turn Shadow Wolves into SW, SWLV, SHDW and similar options, and you can edit the tag by hand afterwards."
          },
          {
            "type": "table",
            "caption": "Short clan tags: 3, 4, 5 and 6 letter names",
            "head": [
              "Length",
              "Shape",
              "Example",
              "Watch out for"
            ],
            "rows": [
              [
                "3 letters",
                "Initials or a short word",
                "VEX, RAV, ZEN",
                "Many combinations are taken"
              ],
              [
                "4 letters",
                "Consonant skeleton",
                "SHDW, TMPS",
                "Can look like a typo"
              ],
              [
                "5 letters",
                "Short word kept whole",
                "WOLFS, EMBER",
                "Needs a longer name field"
              ],
              [
                "6 letters",
                "Compound or word plus number",
                "RAVEN7, IRON07",
                "Reads as a username"
              ]
            ]
          },
          {
            "type": "p",
            "text": "A 3 letter clan names generator and a 3 letter clan name generator serve the same need, because three letters balance beside a nickname without crowding it. A 3-letter clan names generator result should still be pronounceable, since members will say the tag aloud. A 3 letter clan names generator with meaning goes one step further and gives each letter a word, such as AIM for Accuracy In Motion."
          },
          {
            "type": "p",
            "text": "A 4 letter clan names generator and a 4 letter clan name generator suit squads that want a readable word rather than initials. Dropping vowels from a longer name is the classic route, so Tempest becomes TMPS and Shadow becomes SHDW. Read the result aloud to catch accidental rude readings before you register it."
          },
          {
            "type": "p",
            "text": "A 5 letter clan names generator keeps a short word whole, which helps when the clan name itself is one word. A 6 letter clan names generator adds room for a number or a compound, but every extra letter costs space in tight nickname fields. Keep a backup tag one letter shorter in case your first choice does not fit."
          }
        ]
      },
      {
        "id": "gaming-video-game",
        "heading": "Gaming and video game clan names",
        "blocks": [
          {
            "type": "p",
            "text": "A video game clan name generator has to work in two places at once. The full name sits on the clan profile, Discord server and recruitment post, while the tag sits beside every member name in matches. Choose both together instead of shortening the name as an afterthought."
          },
          {
            "type": "p",
            "text": "Sports crews differ again: a 2k clan names generator search expects basketball words carry the 2K flavour, such as Court Kings or Lockdown Crew. Members can style handles with a [gaming nickname tool](https://lingojam.online/gaming-name-generator), keeping the tag plain."
          },
          {
            "type": "ul",
            "items": [
              "Competitive shooter: Null Sector, Zero Recoil, Cold Front",
              "Battle royale: Last Circle, Hot Drop Society, Storm Chasers",
              "RPG and MMO: Ashen Covenant, Iron Tithe, Long Winter",
              "Funny friend group: Lag Is Real, Couch Command, Respawn Enjoyers",
              "Cute casual crew: Mochi Club, Boba Paws, Panda Family"
            ]
          }
        ]
      },
      {
        "id": "tags-mottos-roster",
        "heading": "Clan tags, mottos and member roster formats",
        "blocks": [
          {
            "type": "table",
            "caption": "Clan tags, mottos and member roster formats",
            "head": [
              "Roster format",
              "Example",
              "Best for"
            ],
            "rows": [
              [
                "Bracket",
                "[SW] Shadow",
                "PC shooters"
              ],
              [
                "Lenticular",
                "『SW』Shadow",
                "Mobile games"
              ],
              [
                "Emblem",
                "亗SW Shadow",
                "Guild profiles"
              ],
              [
                "Dot",
                "SW·Shadow",
                "Minimal rosters"
              ],
              [
                "Cross",
                "SW×Shadow",
                "Compact lists"
              ],
              [
                "Pipe",
                "SW \\",
                "Shadow",
                "Discord nicknames"
              ],
              [
                "Suffix",
                "Shadow『SW』",
                "Name first fields"
              ],
              [
                "Plain",
                "Shadow",
                "Strict filters"
              ]
            ]
          },
          {
            "type": "p",
            "text": "Eight roster formats cover most games, and you can copy one line or the whole set. Mottos follow the same vibe, with six options per shuffle. For a Discord home, the [Discord fonts page](https://lingojam.online/discord-fonts) styles server names to match, while the plain spelling stays searchable."
          }
        ]
      },
      {
        "id": "character-limits",
        "heading": "Character limits by game",
        "blocks": [
          {
            "type": "p",
            "text": "Limits decide more names than taste does. The table separates published rules from helper budgets, because mixing the two is how players waste rename items."
          },
          {
            "type": "table",
            "caption": "Character limits by game",
            "head": [
              "Game or platform",
              "Name limit",
              "Status"
            ],
            "rows": [
              [
                "Clash Royale clan",
                "2 to 15 characters",
                "Supercell Support, name cannot change"
              ],
              [
                "Riot ID game name",
                "3 to 16 alphanumeric",
                "Riot Support, tagline 3 to 5"
              ],
              [
                "Discord server",
                "2 to 100 characters",
                "Developer documentation summaries"
              ],
              [
                "Steam group tag",
                "Up to 12 characters",
                "Steamworks documentation"
              ],
              [
                "Free Fire guild",
                "12 on this page",
                "Helper budget, unverified in-game"
              ],
              [
                "PUBG and BGMI clan",
                "20 on this page",
                "Helper budget, unverified in-game"
              ],
              [
                "Generic clan",
                "32 on this page",
                "Conservative all-game budget"
              ]
            ]
          },
          {
            "type": "p",
            "text": "Supercell says a Clash Royale clan name cannot be changed and advises against emoji and non-Latin letters. Riot allows a shared game name when the full Riot ID is free. Both reward checking the creation screen first."
          },
          {
            "type": "p",
            "text": "Styled letters complicate counting. Many mathematical letters are stored as two UTF-16 units, so a ten letter styled name can cost twenty against a limit. The dual counter on this page shows visible characters and UTF-16 units side by side, with a fits strip for every budget."
          }
        ]
      },
      {
        "id": "name-taken",
        "heading": "What to do if your clan name is taken",
        "blocks": [
          {
            "type": "p",
            "text": "Availability is not checked by this page, and no generator can see a game registry. Forums repeat the same story: short tags are taken, inactive clans hold names, and duplicates confuse recruits. When a name is taken, swap the group word or image, add a place, or use a founder reference."
          },
          {
            "type": "ol",
            "items": [
              "Search the exact name and tag in the game clan finder.",
              "Search the same name on Discord and the social platforms you will use.",
              "Run a quick web search to spot an established team or brand.",
              "Keep two backup names that pass the same length and tag tests.",
              "Claim the game name and main handles on the same day."
            ]
          }
        ]
      },
      {
        "id": "clan-vs-guild",
        "heading": "Clan name vs guild name",
        "blocks": [
          {
            "type": "p",
            "text": "Clan and guild mostly describe the same organised group, and the same naming approach works for both. The word your game uses should match the tone you pick."
          },
          {
            "type": "table",
            "caption": "Clan name vs guild name",
            "head": [
              "Point",
              "Clan",
              "Guild"
            ],
            "rows": [
              [
                "Common in",
                "Shooters, mobile strategy, battle royale",
                "MMOs, RPGs, fantasy games"
              ],
              [
                "Tone",
                "Competitive, kinship, warband",
                "Professional order, craft, raid team"
              ],
              [
                "Group words",
                "Legion, Squad, Wolves, Pact",
                "Order, Covenant, Company, Hall"
              ],
              [
                "Tag use",
                "Beside member names in matches",
                "On banners, tabards and rosters"
              ],
              [
                "Naming logic",
                "Image plus group word",
                "Rank, craft or oath plus group word"
              ]
            ]
          }
        ]
      },
      {
        "id": "common-problems",
        "heading": "Common clan naming problems",
        "blocks": [
          {
            "type": "h3",
            "text": "Why does my clan name show as boxes?"
          },
          {
            "type": "p",
            "text": "The viewing device has no font covering those characters, so it draws an empty box instead. Ornate frames, rare symbols and some gothic letters fail first, especially in games with their own font. Switch to Safe only styles and test on a second phone before paying for a rename."
          },
          {
            "type": "h3",
            "text": "Why can search not find my clan?"
          },
          {
            "type": "p",
            "text": "Search boxes match ordinary spelling, and styled letters are different characters from plain ones. A clan called with mathematical letters may not appear when recruits type the plain name. Keep an unstyled spelling in the description, server name or recruitment post."
          },
          {
            "type": "h3",
            "text": "Do screen readers read styled clan names?"
          },
          {
            "type": "p",
            "text": "Often not as words, because each styled letter may be announced by its Unicode name or skipped. Keep joining instructions, rules and schedules in plain text. Use decoration for the banner, not for information members must hear."
          },
          {
            "type": "h3",
            "text": "Why was my name rejected by a filter?"
          },
          {
            "type": "p",
            "text": "Games filter profanity, impersonation and personal information, and innocent words can trip a filter where two words join. Supercell may replace an inappropriate clan name with a default that cannot be changed back. Read the joined name and tag aloud, then try a synonym if the filter objects."
          }
        ]
      },
      {
        "id": "tips",
        "heading": "Tips for choosing a name members keep",
        "blocks": [
          {
            "type": "p",
            "text": "Common mistakes and mistakes to avoid start with rushing. A shortlist process prevents the five minute name that everyone wants to change next season. Use these checks before the vote."
          },
          {
            "type": "ul",
            "items": [
              "Say each finalist aloud in a callout, then type it from hearing it once.",
              "Picture the tag beside the longest and shortest member names.",
              "Vote on three finalists that already pass length and availability checks.",
              "Avoid in-jokes, current meta references and one game titles if the clan may move.",
              "Skip heavy character swaps, because they break search and spelling.",
              "Claim matching Discord and social handles before announcing the winner.",
              "Add one accent from the [fancy symbols collection](https://lingojam.online/fancy-symbols), then recheck the counter."
            ]
          }
        ]
      },
      {
        "id": "related-tools",
        "heading": "Related tools",
        "blocks": [
          {
            "type": "p",
            "text": "For individual handles, the gaming nickname tool linked above styles member names to sit beside your tag. For a community home, the Discord fonts page covers server and display names. Each tool keeps the same copy and paste routine, so a clan identity can stay consistent across game, chat and social profiles."
          }
        ]
      }
    ],
    "faqHeading": "Frequently asked questions",
    "faq": [
      {
        "question": "FAQ: is this an ai clan name generator?",
        "answer": "No. Ideas come from keyword and vibe word banks combined by fixed patterns in your browser, not from a language model. That keeps every result tied to your keyword and your chosen tone."
      },
      {
        "question": "How many clan names can I generate?",
        "answer": "Each shuffle gives 30 ideas, and Generate 30 more deals a fresh batch from the same keyword and vibe. The style cards separately show 144 styled versions of the name you type. Copy one idea, copy all 30, or download the list as CSV with tag and motto."
      },
      {
        "question": "Can I build names around my own word?",
        "answer": "Yes. Enter a mascot, place, founder name or inside joke as the keyword and every idea contains it. Short keywords leave more room for group words, so one strong word works best."
      },
      {
        "question": "How long should a clan tag be?",
        "answer": "Two to five letters covers most games, with three or four the common sweet spot. Shorter tags leave more room for member names in tight fields. Check your game limit, because some tags are assigned by the game and cannot be chosen."
      },
      {
        "question": "Can two clans have the same name?",
        "answer": "It depends on the game, so check its creation screen. Duplicate names may be separated by an ID in one title and blocked in another. Search before you commit either way, because duplicates confuse recruits."
      },
      {
        "question": "Can I change my clan name later?",
        "answer": "Sometimes, and sometimes never. Supercell clan names are permanent once created, while other games sell rename items or allow edits by the founder. Treat the first choice as permanent until your game proves otherwise."
      },
      {
        "question": "Are the generated names free to use?",
        "answer": "Yes, for your clan, guild, Discord server, story or stream, with no account and no watermark. Generated combinations may still match an existing group somewhere. Search the name in your game before printing banners or ordering merchandise."
      },
      {
        "question": "Is this site connected to lingojam.com?",
        "answer": "No. This site, LingoJam Online, is an independent site at lingojam.online and has no affiliation with lingojam.com. Names and styles here are generated on this page only."
      },
      {
        "question": "Does this page store the names I type?",
        "answer": "Styles and ideas are generated locally in your browser while you type. Availability in any game is not checked, and no name is reserved for you. Never enter passwords or private details into online name tools."
      }
    ],
    "images": [
      {
        "src": "/images/gaming/clan-name-shield-emblem.webp",
        "alt": "Clan shield emblem with crown and controller, burgundy and pink"
      },
      {
        "src": "/images/gaming/clan-roster-tag-cards.webp",
        "alt": "Clan roster tag cards in burgundy and pink"
      }
    ]
  }
};
