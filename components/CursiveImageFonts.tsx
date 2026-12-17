"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, ImageDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { arrayBufferToBase64, buildSvg } from "@/lib/image/svgExport";
import { buildDecorated, DECOR_FRAMES } from "@/lib/decorated/decorated";

/**
 * Real-font "Image Fonts" mode for the cursive page — the biggest feature
 * of the top cursive competitors (cursivegeneratoronline / cursive-kit):
 * genuine handwriting typefaces rendered to PNG for invitations, logos,
 * tattoos and print, where copy-paste Unicode cannot go.
 *
 * Fonts are open-licence (OFL), self-hosted as woff2 and fetched only
 * when this tab is opened so the rest of the site pays nothing for them.
 */
export interface CursiveImageFont {
  name: string;
  family: string;
  /** Self-hosted woff2 under /public/fonts/cursive/<slug>.woff2 */
  slug: string;
  weight: number;
  licence: string;
  /** Font style for @font-face/canvas (default normal) */
  style?: "italic" | "normal";
  /** Override public/fonts subfolder for mixed sets (default: fontDir prop) */
  dir?: string;
}

export const CURSIVE_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Great Vibes", family: "Great Vibes", slug: "great-vibes", weight: 400, licence: "OFL" },
  { name: "Dancing Script", family: "Dancing Script", slug: "dancing-script", weight: 600, licence: "OFL" },
  { name: "Pacifico", family: "Pacifico", slug: "pacifico", weight: 400, licence: "OFL" },
  { name: "Allura", family: "Allura", slug: "allura", weight: 400, licence: "OFL" },
  { name: "Alex Brush", family: "Alex Brush", slug: "alex-brush", weight: 400, licence: "OFL" },
  { name: "Parisienne", family: "Parisienne", slug: "parisienne", weight: 400, licence: "OFL" },
  { name: "Sacramento", family: "Sacramento", slug: "sacramento", weight: 400, licence: "OFL" },
  { name: "Satisfy", family: "Satisfy", slug: "satisfy", weight: 400, licence: "OFL" },
  { name: "Pinyon Script", family: "Pinyon Script", slug: "pinyon-script", weight: 400, licence: "OFL" },
  { name: "Caveat", family: "Caveat", slug: "caveat", weight: 600, licence: "OFL" },
  { name: "Kaushan Script", family: "Kaushan Script", slug: "kaushan-script", weight: 400, licence: "OFL" },
  { name: "Cookie", family: "Cookie", slug: "cookie", weight: 400, licence: "OFL" },
  { name: "Tangerine", family: "Tangerine", slug: "tangerine", weight: 700, licence: "OFL" },
  { name: "Yellowtail", family: "Yellowtail", slug: "yellowtail", weight: 400, licence: "Apache 2.0" },
  { name: "Italianno", family: "Italianno", slug: "italianno", weight: 400, licence: "OFL" },
  { name: "Rochester", family: "Rochester", slug: "rochester", weight: 400, licence: "OFL" },
  { name: "Herr Von Muellerhoff", family: "Herr Von Muellerhoff", slug: "herr-von-muellerhoff", weight: 400, licence: "OFL" },
  { name: "Mrs Saint Delafield", family: "Mrs Saint Delafield", slug: "mrs-saint-delafield", weight: 400, licence: "OFL" },
  { name: "Monsieur La Doulaise", family: "Monsieur La Doulaise", slug: "monsieur-la-doulaise", weight: 400, licence: "OFL" },
  { name: "Mr Dafoe", family: "Mr Dafoe", slug: "mr-dafoe", weight: 400, licence: "OFL" },
  { name: "Shadows Into Light", family: "Shadows Into Light", slug: "shadows-into-light", weight: 400, licence: "OFL" },
  { name: "Kalam", family: "Kalam", slug: "kalam", weight: 400, licence: "OFL" },
  { name: "Patrick Hand", family: "Patrick Hand", slug: "patrick-hand", weight: 400, licence: "OFL" },
  { name: "Homemade Apple", family: "Homemade Apple", slug: "homemade-apple", weight: 400, licence: "Apache 2.0" },
] as const;

/**
 * Fancy/display image fonts for the fancy page — each page's image fonts
 * relate to that page: bold, decorative display lettering here, handwriting
 * on the cursive page. All OFL except Luckiest Guy / Chewy (Apache 2.0),
 * verified against the google/fonts repo licence folders.
 */
export const FANCY_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Playfair Display", family: "Playfair Display", slug: "playfair-display", weight: 800, licence: "OFL" },
  { name: "Cinzel", family: "Cinzel", slug: "cinzel", weight: 700, licence: "OFL" },
  { name: "Bebas Neue", family: "Bebas Neue", slug: "bebas-neue", weight: 400, licence: "OFL" },
  { name: "Anton", family: "Anton", slug: "anton", weight: 400, licence: "OFL" },
  { name: "Righteous", family: "Righteous", slug: "righteous", weight: 400, licence: "OFL" },
  { name: "Fredoka", family: "Fredoka", slug: "fredoka", weight: 600, licence: "OFL" },
  { name: "Luckiest Guy", family: "Luckiest Guy", slug: "luckiest-guy", weight: 400, licence: "Apache 2.0" },
  { name: "Bungee", family: "Bungee", slug: "bungee", weight: 400, licence: "OFL" },
  { name: "Monoton", family: "Monoton", slug: "monoton", weight: 400, licence: "OFL" },
  { name: "Lobster", family: "Lobster", slug: "lobster", weight: 400, licence: "OFL" },
  { name: "Alfa Slab One", family: "Alfa Slab One", slug: "alfa-slab-one", weight: 400, licence: "OFL" },
  { name: "Archivo Black", family: "Archivo Black", slug: "archivo-black", weight: 400, licence: "OFL" },
  { name: "Poppins ExtraBold", family: "Poppins", slug: "poppins", weight: 800, licence: "OFL" },
  { name: "Montserrat ExtraBold", family: "Montserrat", slug: "montserrat", weight: 800, licence: "OFL" },
  { name: "Oswald", family: "Oswald", slug: "oswald", weight: 600, licence: "OFL" },
  { name: "Russo One", family: "Russo One", slug: "russo-one", weight: 400, licence: "OFL" },
  { name: "Audiowide", family: "Audiowide", slug: "audiowide", weight: 400, licence: "OFL" },
  { name: "Orbitron", family: "Orbitron", slug: "orbitron", weight: 700, licence: "OFL" },
  { name: "Bangers", family: "Bangers", slug: "bangers", weight: 400, licence: "OFL" },
  { name: "Chewy", family: "Chewy", slug: "chewy", weight: 400, licence: "Apache 2.0" },
  { name: "Titan One", family: "Titan One", slug: "titan-one", weight: 400, licence: "OFL" },
  { name: "Paytone One", family: "Paytone One", slug: "paytone-one", weight: 400, licence: "OFL" },
  { name: "Changa One", family: "Changa One", slug: "changa-one", weight: 400, licence: "OFL" },
  { name: "Black Ops One", family: "Black Ops One", slug: "black-ops-one", weight: 400, licence: "OFL" },
] as const;

/** Bold/heavy image fonts for the bold page (OFL; Luckiest Guy Apache 2.0). */
export const BOLD_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Archivo Black", family: "Archivo Black", slug: "archivo-black", weight: 400, licence: "OFL" },
  { name: "Anton", family: "Anton", slug: "anton", weight: 400, licence: "OFL" },
  { name: "Bebas Neue", family: "Bebas Neue", slug: "bebas-neue", weight: 400, licence: "OFL" },
  { name: "Montserrat Black", family: "Montserrat", slug: "montserrat", weight: 900, licence: "OFL" },
  { name: "Poppins ExtraBold", family: "Poppins", slug: "poppins", weight: 800, licence: "OFL" },
  { name: "Inter Black", family: "Inter", slug: "inter", weight: 900, licence: "OFL" },
  { name: "Roboto Black", family: "Roboto", slug: "roboto", weight: 900, licence: "OFL" },
  { name: "Oswald Bold", family: "Oswald", slug: "oswald", weight: 700, licence: "OFL" },
  { name: "Playfair Display Black", family: "Playfair Display", slug: "playfair-display", weight: 900, licence: "OFL" },
  { name: "Alfa Slab One", family: "Alfa Slab One", slug: "alfa-slab-one", weight: 400, licence: "OFL" },
  { name: "Russo One", family: "Russo One", slug: "russo-one", weight: 400, licence: "OFL" },
  { name: "Titan One", family: "Titan One", slug: "titan-one", weight: 400, licence: "OFL" },
  { name: "Paytone One", family: "Paytone One", slug: "paytone-one", weight: 400, licence: "OFL" },
  { name: "Changa One", family: "Changa One", slug: "changa-one", weight: 400, licence: "OFL" },
  { name: "Black Ops One", family: "Black Ops One", slug: "black-ops-one", weight: 400, licence: "OFL" },
  { name: "Bungee", family: "Bungee", slug: "bungee", weight: 400, licence: "OFL" },
  { name: "Luckiest Guy", family: "Luckiest Guy", slug: "luckiest-guy", weight: 400, licence: "Apache 2.0" },
  { name: "Bangers", family: "Bangers", slug: "bangers", weight: 400, licence: "OFL" },
  { name: "Righteous", family: "Righteous", slug: "righteous", weight: 400, licence: "OFL" },
  { name: "Fredoka Bold", family: "Fredoka", slug: "fredoka", weight: 700, licence: "OFL" },
  { name: "Nunito Black", family: "Nunito", slug: "nunito", weight: 900, licence: "OFL" },
  { name: "Work Sans Black", family: "Work Sans", slug: "work-sans", weight: 900, licence: "OFL" },
  { name: "Rubik Black", family: "Rubik", slug: "rubik", weight: 900, licence: "OFL" },
  { name: "Barlow ExtraBold", family: "Barlow", slug: "barlow", weight: 800, licence: "OFL" },
] as const;

/** Italic image fonts for the italic page — real serif/sans italics (OFL). */
export const ITALIC_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Playfair Display Italic", family: "Playfair Display", slug: "playfair-display", weight: 700, licence: "OFL", style: "italic" },
  { name: "EB Garamond Italic", family: "EB Garamond", slug: "eb-garamond", weight: 600, licence: "OFL", style: "italic" },
  { name: "Lora Italic", family: "Lora", slug: "lora", weight: 600, licence: "OFL", style: "italic" },
  { name: "Merriweather Italic", family: "Merriweather", slug: "merriweather", weight: 700, licence: "OFL", style: "italic" },
  { name: "PT Serif Italic", family: "PT Serif", slug: "pt-serif", weight: 700, licence: "OFL", style: "italic" },
  { name: "Crimson Pro Italic", family: "Crimson Pro", slug: "crimson-pro", weight: 600, licence: "OFL", style: "italic" },
  { name: "Libre Baskerville Italic", family: "Libre Baskerville", slug: "libre-baskerville", weight: 400, licence: "OFL", style: "italic" },
  { name: "Cormorant Garamond Italic", family: "Cormorant Garamond", slug: "cormorant-garamond", weight: 600, licence: "OFL", style: "italic" },
  { name: "Spectral Italic", family: "Spectral", slug: "spectral", weight: 600, licence: "OFL", style: "italic" },
  { name: "Source Serif Italic", family: "Source Serif 4", slug: "source-serif-4", weight: 600, licence: "OFL", style: "italic" },
  { name: "Inter Italic", family: "Inter", slug: "inter", weight: 700, licence: "OFL", style: "italic" },
  { name: "Roboto Italic", family: "Roboto", slug: "roboto", weight: 700, licence: "OFL", style: "italic" },
  { name: "Open Sans Italic", family: "Open Sans", slug: "open-sans", weight: 700, licence: "OFL", style: "italic" },
  { name: "Lato Italic", family: "Lato", slug: "lato", weight: 700, licence: "OFL", style: "italic" },
  { name: "Montserrat Italic", family: "Montserrat", slug: "montserrat", weight: 700, licence: "OFL", style: "italic" },
  { name: "Poppins Italic", family: "Poppins", slug: "poppins", weight: 600, licence: "OFL", style: "italic" },
  { name: "Nunito Italic", family: "Nunito", slug: "nunito", weight: 700, licence: "OFL", style: "italic" },
  { name: "Work Sans Italic", family: "Work Sans", slug: "work-sans", weight: 700, licence: "OFL", style: "italic" },
  { name: "Rubik Italic", family: "Rubik", slug: "rubik", weight: 700, licence: "OFL", style: "italic" },
  { name: "Barlow Italic", family: "Barlow", slug: "barlow", weight: 600, licence: "OFL", style: "italic" },
  { name: "Archivo Italic", family: "Archivo", slug: "archivo", weight: 700, licence: "OFL", style: "italic" },
  { name: "Fira Sans Italic", family: "Fira Sans", slug: "fira-sans", weight: 600, licence: "OFL", style: "italic" },
  { name: "PT Sans Italic", family: "PT Sans", slug: "pt-sans", weight: 700, licence: "OFL", style: "italic" },
  { name: "DM Sans Italic", family: "DM Sans", slug: "dm-sans", weight: 700, licence: "OFL", style: "italic" },
] as const;


/** Gothic/blackletter/medieval image fonts for the gothic page (OFL;
 * Smokum Apache 2.0 — verified against google/fonts licence folders). */
export const GOTHIC_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "UnifrakturMaguntia", family: "UnifrakturMaguntia", slug: "unifrakturmaguntia", weight: 400, licence: "OFL" },
  { name: "UnifrakturCook", family: "UnifrakturCook", slug: "unifrakturcook", weight: 700, licence: "OFL" },
  { name: "Pirata One", family: "Pirata One", slug: "pirata-one", weight: 400, licence: "OFL" },
  { name: "Cinzel Decorative", family: "Cinzel Decorative", slug: "cinzel-decorative", weight: 700, licence: "OFL" },
  { name: "IM Fell English", family: "IM Fell English", slug: "im-fell-english", weight: 400, licence: "OFL" },
  { name: "MedievalSharp", family: "MedievalSharp", slug: "medievalsharp", weight: 400, licence: "OFL" },
  { name: "Grenze Gotisch", family: "Grenze Gotisch", slug: "grenze-gotisch", weight: 700, licence: "OFL" },
  { name: "Jacquard 12", family: "Jacquard 12", slug: "jacquard-12", weight: 400, licence: "OFL" },
  { name: "Jacquard 24", family: "Jacquard 24", slug: "jacquard-24", weight: 400, licence: "OFL" },
  { name: "Ewert", family: "Ewert", slug: "ewert", weight: 400, licence: "OFL" },
  { name: "Rye", family: "Rye", slug: "rye", weight: 400, licence: "OFL" },
  { name: "Smokum", family: "Smokum", slug: "smokum", weight: 400, licence: "Apache 2.0" },
  { name: "Sancreek", family: "Sancreek", slug: "sancreek", weight: 400, licence: "OFL" },
  { name: "Bigelow Rules", family: "Bigelow Rules", slug: "bigelow-rules", weight: 400, licence: "OFL" },
  { name: "Astloch", family: "Astloch", slug: "astloch", weight: 700, licence: "OFL" },
  { name: "Frijole", family: "Frijole", slug: "frijole", weight: 400, licence: "OFL" },
  { name: "New Rocker", family: "New Rocker", slug: "new-rocker", weight: 400, licence: "OFL" },
  { name: "Metal Mania", family: "Metal Mania", slug: "metal-mania", weight: 400, licence: "OFL" },
  { name: "Trade Winds", family: "Trade Winds", slug: "trade-winds", weight: 400, licence: "OFL" },
  { name: "Ribeye Marrow", family: "Ribeye Marrow", slug: "ribeye-marrow", weight: 400, licence: "OFL" },
  { name: "Eater", family: "Eater", slug: "eater", weight: 400, licence: "OFL" },
  { name: "Nosifer", family: "Nosifer", slug: "nosifer", weight: 400, licence: "OFL" },
  { name: "Butcherman", family: "Butcherman", slug: "butcherman", weight: 400, licence: "OFL" },
  { name: "Creepster", family: "Creepster", slug: "creepster", weight: 400, licence: "OFL" },
] as const;

/** Bubble/rounded/cute image fonts for the bubble page (OFL; Chewy,
 * Luckiest Guy and Ultra Apache 2.0 — verified against google/fonts). */
export const BUBBLE_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Baloo 2", family: "Baloo 2", slug: "baloo-2", weight: 700, licence: "OFL" },
  { name: "Fredoka", family: "Fredoka", slug: "fredoka", weight: 600, licence: "OFL" },
  { name: "Chewy", family: "Chewy", slug: "chewy", weight: 400, licence: "Apache 2.0" },
  { name: "Luckiest Guy", family: "Luckiest Guy", slug: "luckiest-guy", weight: 400, licence: "Apache 2.0" },
  { name: "Titan One", family: "Titan One", slug: "titan-one", weight: 400, licence: "OFL" },
  { name: "Bungee", family: "Bungee", slug: "bungee", weight: 400, licence: "OFL" },
  { name: "Bangers", family: "Bangers", slug: "bangers", weight: 400, licence: "OFL" },
  { name: "Comic Neue", family: "Comic Neue", slug: "comic-neue", weight: 700, licence: "OFL" },
  { name: "Patrick Hand", family: "Patrick Hand", slug: "patrick-hand", weight: 400, licence: "OFL" },
  { name: "Quicksand", family: "Quicksand", slug: "quicksand", weight: 700, licence: "OFL" },
  { name: "Nunito", family: "Nunito", slug: "nunito", weight: 900, licence: "OFL" },
  { name: "Comfortaa", family: "Comfortaa", slug: "comfortaa", weight: 700, licence: "OFL" },
  { name: "Righteous", family: "Righteous", slug: "righteous", weight: 400, licence: "OFL" },
  { name: "Paytone One", family: "Paytone One", slug: "paytone-one", weight: 400, licence: "OFL" },
  { name: "Changa One", family: "Changa One", slug: "changa-one", weight: 400, licence: "OFL" },
  { name: "Sigmar", family: "Sigmar", slug: "sigmar", weight: 400, licence: "OFL" },
  { name: "Lilita One", family: "Lilita One", slug: "lilita-one", weight: 400, licence: "OFL" },
  { name: "Bowlby One", family: "Bowlby One", slug: "bowlby-one", weight: 400, licence: "OFL" },
  { name: "Cherry Bomb One", family: "Cherry Bomb One", slug: "cherry-bomb-one", weight: 400, licence: "OFL" },
  { name: "Darumadrop One", family: "Darumadrop One", slug: "darumadrop-one", weight: 400, licence: "OFL" },
  { name: "Mochiy Pop One", family: "Mochiy Pop One", slug: "mochiy-pop-one", weight: 400, licence: "OFL" },
  { name: "Shrikhand", family: "Shrikhand", slug: "shrikhand", weight: 400, licence: "OFL" },
  { name: "Ultra", family: "Ultra", slug: "ultra", weight: 400, licence: "Apache 2.0" },
  { name: "Caprasimo", family: "Caprasimo", slug: "caprasimo", weight: 400, licence: "OFL" },
] as const;

/** Small/minimal/clean image fonts for the small text page — regular and
 * medium weights that stay legible at truly small PNG sizes (all OFL,
 * verified against google/fonts METADATA.pb licence fields). */
export const SMALL_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Inter", family: "Inter", slug: "inter", weight: 400, licence: "OFL" },
  { name: "Roboto", family: "Roboto", slug: "roboto", weight: 400, licence: "OFL" },
  { name: "Open Sans", family: "Open Sans", slug: "open-sans", weight: 400, licence: "OFL" },
  { name: "Lato", family: "Lato", slug: "lato", weight: 400, licence: "OFL" },
  { name: "Montserrat Medium", family: "Montserrat", slug: "montserrat", weight: 500, licence: "OFL" },
  { name: "Poppins", family: "Poppins", slug: "poppins", weight: 400, licence: "OFL" },
  { name: "Nunito SemiBold", family: "Nunito", slug: "nunito", weight: 600, licence: "OFL" },
  { name: "Quicksand Medium", family: "Quicksand", slug: "quicksand", weight: 500, licence: "OFL" },
  { name: "Comfortaa Medium", family: "Comfortaa", slug: "comfortaa", weight: 500, licence: "OFL" },
  { name: "Work Sans", family: "Work Sans", slug: "work-sans", weight: 400, licence: "OFL" },
  { name: "Rubik", family: "Rubik", slug: "rubik", weight: 400, licence: "OFL" },
  { name: "Barlow", family: "Barlow", slug: "barlow", weight: 400, licence: "OFL" },
  { name: "Archivo", family: "Archivo", slug: "archivo", weight: 400, licence: "OFL" },
  { name: "Fira Sans", family: "Fira Sans", slug: "fira-sans", weight: 400, licence: "OFL" },
  { name: "PT Sans", family: "PT Sans", slug: "pt-sans", weight: 400, licence: "OFL" },
  { name: "DM Sans", family: "DM Sans", slug: "dm-sans", weight: 400, licence: "OFL" },
  { name: "Source Sans 3", family: "Source Sans 3", slug: "source-sans-3", weight: 400, licence: "OFL" },
  { name: "IBM Plex Sans", family: "IBM Plex Sans", slug: "ibm-plex-sans", weight: 400, licence: "OFL" },
  { name: "Karla", family: "Karla", slug: "karla", weight: 400, licence: "OFL" },
  { name: "Mulish", family: "Mulish", slug: "mulish", weight: 400, licence: "OFL" },
  { name: "Manrope Medium", family: "Manrope", slug: "manrope", weight: 500, licence: "OFL" },
  { name: "Public Sans", family: "Public Sans", slug: "public-sans", weight: 400, licence: "OFL" },
  { name: "Outfit", family: "Outfit", slug: "outfit", weight: 400, licence: "OFL" },
  { name: "Plus Jakarta Sans", family: "Plus Jakarta Sans", slug: "plus-jakarta-sans", weight: 400, licence: "OFL" },
] as const;

/** Caps/elegant serif+display image fonts for the small caps page — real
 * capitals and refined serifs that give the small-caps look in print (all
 * OFL, verified against google/fonts METADATA.pb licence fields). */
export const SMALL_CAPS_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Cinzel", family: "Cinzel", slug: "cinzel", weight: 700, licence: "OFL" },
  { name: "Marcellus", family: "Marcellus", slug: "marcellus", weight: 400, licence: "OFL" },
  { name: "Cormorant Garamond", family: "Cormorant Garamond", slug: "cormorant-garamond", weight: 600, licence: "OFL" },
  { name: "Playfair Display", family: "Playfair Display", slug: "playfair-display", weight: 700, licence: "OFL" },
  { name: "EB Garamond", family: "EB Garamond", slug: "eb-garamond", weight: 600, licence: "OFL" },
  { name: "Libre Baskerville", family: "Libre Baskerville", slug: "libre-baskerville", weight: 700, licence: "OFL" },
  { name: "Lora", family: "Lora", slug: "lora", weight: 600, licence: "OFL" },
  { name: "Merriweather", family: "Merriweather", slug: "merriweather", weight: 700, licence: "OFL" },
  { name: "PT Serif", family: "PT Serif", slug: "pt-serif", weight: 700, licence: "OFL" },
  { name: "Crimson Pro", family: "Crimson Pro", slug: "crimson-pro", weight: 600, licence: "OFL" },
  { name: "Spectral", family: "Spectral", slug: "spectral", weight: 600, licence: "OFL" },
  { name: "Fraunces", family: "Fraunces", slug: "fraunces", weight: 600, licence: "OFL" },
  { name: "Bodoni Moda", family: "Bodoni Moda", slug: "bodoni-moda", weight: 700, licence: "OFL" },
  { name: "Italiana", family: "Italiana", slug: "italiana", weight: 400, licence: "OFL" },
  { name: "Tenor Sans", family: "Tenor Sans", slug: "tenor-sans", weight: 400, licence: "OFL" },
  { name: "Jost", family: "Jost", slug: "jost", weight: 500, licence: "OFL" },
  { name: "Montserrat", family: "Montserrat", slug: "montserrat", weight: 600, licence: "OFL" },
  { name: "Raleway", family: "Raleway", slug: "raleway", weight: 600, licence: "OFL" },
  { name: "Oswald", family: "Oswald", slug: "oswald", weight: 500, licence: "OFL" },
  { name: "Bebas Neue", family: "Bebas Neue", slug: "bebas-neue", weight: 400, licence: "OFL" },
  { name: "Archivo", family: "Archivo", slug: "archivo", weight: 600, licence: "OFL" },
  { name: "Barlow Condensed", family: "Barlow Condensed", slug: "barlow-condensed", weight: 600, licence: "OFL" },
  { name: "Cinzel Decorative", family: "Cinzel Decorative", slug: "cinzel-decorative", weight: 700, licence: "OFL" },
  { name: "IM Fell English", family: "IM Fell English", slug: "im-fell-english", weight: 400, licence: "OFL" },
] as const;

/** Real monospace image fonts for the monospace page — genuine fixed-width
 * typefaces (all OFL, verified against google/fonts METADATA.pb licence
 * fields; Ubuntu Mono UFL deliberately excluded). */
export const MONOSPACE_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "JetBrains Mono", family: "JetBrains Mono", slug: "jetbrains-mono", weight: 400, licence: "OFL" },
  { name: "Fira Code", family: "Fira Code", slug: "fira-code", weight: 400, licence: "OFL" },
  { name: "Source Code Pro", family: "Source Code Pro", slug: "source-code-pro", weight: 400, licence: "OFL" },
  { name: "IBM Plex Mono", family: "IBM Plex Mono", slug: "ibm-plex-mono", weight: 400, licence: "OFL" },
  { name: "Roboto Mono", family: "Roboto Mono", slug: "roboto-mono", weight: 400, licence: "OFL" },
  { name: "Space Mono", family: "Space Mono", slug: "space-mono", weight: 400, licence: "OFL" },
  { name: "PT Mono", family: "PT Mono", slug: "pt-mono", weight: 400, licence: "OFL" },
  { name: "DM Mono", family: "DM Mono", slug: "dm-mono", weight: 400, licence: "OFL" },
  { name: "Inconsolata", family: "Inconsolata", slug: "inconsolata", weight: 400, licence: "OFL" },
  { name: "Courier Prime", family: "Courier Prime", slug: "courier-prime", weight: 400, licence: "OFL" },
  { name: "Cutive Mono", family: "Cutive Mono", slug: "cutive-mono", weight: 400, licence: "OFL" },
  { name: "Anonymous Pro", family: "Anonymous Pro", slug: "anonymous-pro", weight: 400, licence: "OFL" },
  { name: "Cousine", family: "Cousine", slug: "cousine", weight: 400, licence: "OFL" },
  { name: "Noto Sans Mono", family: "Noto Sans Mono", slug: "noto-sans-mono", weight: 400, licence: "OFL" },
  { name: "Overpass Mono", family: "Overpass Mono", slug: "overpass-mono", weight: 400, licence: "OFL" },
  { name: "Red Hat Mono", family: "Red Hat Mono", slug: "red-hat-mono", weight: 400, licence: "OFL" },
  { name: "Victor Mono", family: "Victor Mono", slug: "victor-mono", weight: 400, licence: "OFL" },
  { name: "Share Tech Mono", family: "Share Tech Mono", slug: "share-tech-mono", weight: 400, licence: "OFL" },
  { name: "VT323", family: "VT323", slug: "vt323", weight: 400, licence: "OFL" },
  { name: "Major Mono Display", family: "Major Mono Display", slug: "major-mono-display", weight: 400, licence: "OFL" },
  { name: "Nova Mono", family: "Nova Mono", slug: "nova-mono", weight: 400, licence: "OFL" },
  { name: "Kode Mono", family: "Kode Mono", slug: "kode-mono", weight: 400, licence: "OFL" },
  { name: "Azeret Mono", family: "Azeret Mono", slug: "azeret-mono", weight: 400, licence: "OFL" },
  { name: "Chivo Mono", family: "Chivo Mono", slug: "chivo-mono", weight: 400, licence: "OFL" },
] as const;

/** Aesthetic/script/display image fonts for the Instagram page —
 * the look creators use for highlight covers, quote posts and logos.
 * Same verified OFL/Apache files as the cursive/fancy sets. */
export const INSTAGRAM_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Great Vibes", family: "Great Vibes", slug: "great-vibes", weight: 400, licence: "OFL" },
  { name: "Dancing Script", family: "Dancing Script", slug: "dancing-script", weight: 600, licence: "OFL" },
  { name: "Pacifico", family: "Pacifico", slug: "pacifico", weight: 400, licence: "OFL" },
  { name: "Allura", family: "Allura", slug: "allura", weight: 400, licence: "OFL" },
  { name: "Parisienne", family: "Parisienne", slug: "parisienne", weight: 400, licence: "OFL" },
  { name: "Sacramento", family: "Sacramento", slug: "sacramento", weight: 400, licence: "OFL" },
  { name: "Caveat", family: "Caveat", slug: "caveat", weight: 600, licence: "OFL" },
  { name: "Kaushan Script", family: "Kaushan Script", slug: "kaushan-script", weight: 400, licence: "OFL" },
  { name: "Cookie", family: "Cookie", slug: "cookie", weight: 400, licence: "OFL" },
  { name: "Lobster", family: "Lobster", slug: "lobster", weight: 400, licence: "OFL" },
  { name: "Playfair Display", family: "Playfair Display", slug: "playfair-display", weight: 800, licence: "OFL" },
  { name: "Cinzel", family: "Cinzel", slug: "cinzel", weight: 700, licence: "OFL" },
  { name: "Bebas Neue", family: "Bebas Neue", slug: "bebas-neue", weight: 400, licence: "OFL" },
  { name: "Anton", family: "Anton", slug: "anton", weight: 400, licence: "OFL" },
  { name: "Righteous", family: "Righteous", slug: "righteous", weight: 400, licence: "OFL" },
  { name: "Fredoka", family: "Fredoka", slug: "fredoka", weight: 600, licence: "OFL" },
  { name: "Poppins ExtraBold", family: "Poppins", slug: "poppins", weight: 800, licence: "OFL" },
  { name: "Montserrat ExtraBold", family: "Montserrat", slug: "montserrat", weight: 800, licence: "OFL" },
  { name: "Oswald", family: "Oswald", slug: "oswald", weight: 600, licence: "OFL" },
  { name: "Bangers", family: "Bangers", slug: "bangers", weight: 400, licence: "OFL" },
  { name: "Chewy", family: "Chewy", slug: "chewy", weight: 400, licence: "Apache 2.0" },
  { name: "Titan One", family: "Titan One", slug: "titan-one", weight: 400, licence: "OFL" },
  { name: "Paytone One", family: "Paytone One", slug: "paytone-one", weight: 400, licence: "OFL" },
  { name: "Luckiest Guy", family: "Luckiest Guy", slug: "luckiest-guy", weight: 400, licence: "Apache 2.0" },
] as const;

/** Status-friendly display/script image fonts for the WhatsApp page —
 * same verified OFL/Apache files as the Instagram set. */
export const WHATSAPP_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Great Vibes", family: "Great Vibes", slug: "great-vibes", weight: 400, licence: "OFL" },
  { name: "Dancing Script", family: "Dancing Script", slug: "dancing-script", weight: 600, licence: "OFL" },
  { name: "Pacifico", family: "Pacifico", slug: "pacifico", weight: 400, licence: "OFL" },
  { name: "Allura", family: "Allura", slug: "allura", weight: 400, licence: "OFL" },
  { name: "Parisienne", family: "Parisienne", slug: "parisienne", weight: 400, licence: "OFL" },
  { name: "Sacramento", family: "Sacramento", slug: "sacramento", weight: 400, licence: "OFL" },
  { name: "Caveat", family: "Caveat", slug: "caveat", weight: 600, licence: "OFL" },
  { name: "Kaushan Script", family: "Kaushan Script", slug: "kaushan-script", weight: 400, licence: "OFL" },
  { name: "Cookie", family: "Cookie", slug: "cookie", weight: 400, licence: "OFL" },
  { name: "Lobster", family: "Lobster", slug: "lobster", weight: 400, licence: "OFL" },
  { name: "Playfair Display", family: "Playfair Display", slug: "playfair-display", weight: 800, licence: "OFL" },
  { name: "Cinzel", family: "Cinzel", slug: "cinzel", weight: 700, licence: "OFL" },
  { name: "Bebas Neue", family: "Bebas Neue", slug: "bebas-neue", weight: 400, licence: "OFL" },
  { name: "Anton", family: "Anton", slug: "anton", weight: 400, licence: "OFL" },
  { name: "Righteous", family: "Righteous", slug: "righteous", weight: 400, licence: "OFL" },
  { name: "Fredoka", family: "Fredoka", slug: "fredoka", weight: 600, licence: "OFL" },
  { name: "Poppins ExtraBold", family: "Poppins", slug: "poppins", weight: 800, licence: "OFL" },
  { name: "Montserrat ExtraBold", family: "Montserrat", slug: "montserrat", weight: 800, licence: "OFL" },
  { name: "Oswald", family: "Oswald", slug: "oswald", weight: 600, licence: "OFL" },
  { name: "Bangers", family: "Bangers", slug: "bangers", weight: 400, licence: "OFL" },
  { name: "Chewy", family: "Chewy", slug: "chewy", weight: 400, licence: "Apache 2.0" },
  { name: "Titan One", family: "Titan One", slug: "titan-one", weight: 400, licence: "OFL" },
  { name: "Paytone One", family: "Paytone One", slug: "paytone-one", weight: 400, licence: "OFL" },
  { name: "Luckiest Guy", family: "Luckiest Guy", slug: "luckiest-guy", weight: 400, licence: "Apache 2.0" },
] as const;

/** Display/script image fonts for the Facebook page — post images,
 * covers and greetings. Same verified OFL/Apache files as Instagram. */
export const FACEBOOK_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Great Vibes", family: "Great Vibes", slug: "great-vibes", weight: 400, licence: "OFL" },
  { name: "Dancing Script", family: "Dancing Script", slug: "dancing-script", weight: 600, licence: "OFL" },
  { name: "Pacifico", family: "Pacifico", slug: "pacifico", weight: 400, licence: "OFL" },
  { name: "Allura", family: "Allura", slug: "allura", weight: 400, licence: "OFL" },
  { name: "Parisienne", family: "Parisienne", slug: "parisienne", weight: 400, licence: "OFL" },
  { name: "Sacramento", family: "Sacramento", slug: "sacramento", weight: 400, licence: "OFL" },
  { name: "Caveat", family: "Caveat", slug: "caveat", weight: 600, licence: "OFL" },
  { name: "Kaushan Script", family: "Kaushan Script", slug: "kaushan-script", weight: 400, licence: "OFL" },
  { name: "Cookie", family: "Cookie", slug: "cookie", weight: 400, licence: "OFL" },
  { name: "Lobster", family: "Lobster", slug: "lobster", weight: 400, licence: "OFL" },
  { name: "Playfair Display", family: "Playfair Display", slug: "playfair-display", weight: 800, licence: "OFL" },
  { name: "Cinzel", family: "Cinzel", slug: "cinzel", weight: 700, licence: "OFL" },
  { name: "Bebas Neue", family: "Bebas Neue", slug: "bebas-neue", weight: 400, licence: "OFL" },
  { name: "Anton", family: "Anton", slug: "anton", weight: 400, licence: "OFL" },
  { name: "Righteous", family: "Righteous", slug: "righteous", weight: 400, licence: "OFL" },
  { name: "Fredoka", family: "Fredoka", slug: "fredoka", weight: 600, licence: "OFL" },
  { name: "Poppins ExtraBold", family: "Poppins", slug: "poppins", weight: 800, licence: "OFL" },
  { name: "Montserrat ExtraBold", family: "Montserrat", slug: "montserrat", weight: 800, licence: "OFL" },
  { name: "Oswald", family: "Oswald", slug: "oswald", weight: 600, licence: "OFL" },
  { name: "Bangers", family: "Bangers", slug: "bangers", weight: 400, licence: "OFL" },
  { name: "Chewy", family: "Chewy", slug: "chewy", weight: 400, licence: "Apache 2.0" },
  { name: "Titan One", family: "Titan One", slug: "titan-one", weight: 400, licence: "OFL" },
  { name: "Paytone One", family: "Paytone One", slug: "paytone-one", weight: 400, licence: "OFL" },
  { name: "Luckiest Guy", family: "Luckiest Guy", slug: "luckiest-guy", weight: 400, licence: "Apache 2.0" },
] as const;

/** Bold/display image fonts for the X page — post images, headers
 * and logos. Same verified OFL/Apache files as the Discord set. */
export const X_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Black Ops One", family: "Black Ops One", slug: "black-ops-one", weight: 400, licence: "OFL" },
  { name: "Russo One", family: "Russo One", slug: "russo-one", weight: 400, licence: "OFL" },
  { name: "Bungee", family: "Bungee", slug: "bungee", weight: 400, licence: "OFL" },
  { name: "Changa One", family: "Changa One", slug: "changa-one", weight: 400, licence: "OFL" },
  { name: "Alfa Slab One", family: "Alfa Slab One", slug: "alfa-slab-one", weight: 400, licence: "OFL" },
  { name: "Archivo Black", family: "Archivo Black", slug: "archivo-black", weight: 400, licence: "OFL" },
  { name: "Anton", family: "Anton", slug: "anton", weight: 400, licence: "OFL" },
  { name: "Bebas Neue", family: "Bebas Neue", slug: "bebas-neue", weight: 400, licence: "OFL" },
  { name: "Bangers", family: "Bangers", slug: "bangers", weight: 400, licence: "OFL" },
  { name: "Titan One", family: "Titan One", slug: "titan-one", weight: 400, licence: "OFL" },
  { name: "Paytone One", family: "Paytone One", slug: "paytone-one", weight: 400, licence: "OFL" },
  { name: "Righteous", family: "Righteous", slug: "righteous", weight: 400, licence: "OFL" },
  { name: "Luckiest Guy", family: "Luckiest Guy", slug: "luckiest-guy", weight: 400, licence: "Apache 2.0" },
  { name: "Fredoka Bold", family: "Fredoka", slug: "fredoka", weight: 700, licence: "OFL" },
  { name: "Oswald Bold", family: "Oswald", slug: "oswald", weight: 700, licence: "OFL" },
  { name: "Montserrat Black", family: "Montserrat", slug: "montserrat", weight: 900, licence: "OFL" },
  { name: "Poppins ExtraBold", family: "Poppins", slug: "poppins", weight: 800, licence: "OFL" },
  { name: "Metal Mania", family: "Metal Mania", slug: "metal-mania", weight: 400, licence: "OFL" },
  { name: "New Rocker", family: "New Rocker", slug: "new-rocker", weight: 400, licence: "OFL" },
  { name: "Pirata One", family: "Pirata One", slug: "pirata-one", weight: 400, licence: "OFL" },
  { name: "Creepster", family: "Creepster", slug: "creepster", weight: 400, licence: "OFL" },
  { name: "Frijole", family: "Frijole", slug: "frijole", weight: 400, licence: "OFL" },
  { name: "Trade Winds", family: "Trade Winds", slug: "trade-winds", weight: 400, licence: "OFL" },
  { name: "Rye", family: "Rye", slug: "rye", weight: 400, licence: "OFL" },
] as const;

/** Gaming/bold/display image fonts for the Discord page — server
 * banners, role icons, stream overlays. Same verified OFL/Apache
 * files as the bold/gothic sets. */
export const DISCORD_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Black Ops One", family: "Black Ops One", slug: "black-ops-one", weight: 400, licence: "OFL" },
  { name: "Russo One", family: "Russo One", slug: "russo-one", weight: 400, licence: "OFL" },
  { name: "Bungee", family: "Bungee", slug: "bungee", weight: 400, licence: "OFL" },
  { name: "Changa One", family: "Changa One", slug: "changa-one", weight: 400, licence: "OFL" },
  { name: "Alfa Slab One", family: "Alfa Slab One", slug: "alfa-slab-one", weight: 400, licence: "OFL" },
  { name: "Archivo Black", family: "Archivo Black", slug: "archivo-black", weight: 400, licence: "OFL" },
  { name: "Anton", family: "Anton", slug: "anton", weight: 400, licence: "OFL" },
  { name: "Bebas Neue", family: "Bebas Neue", slug: "bebas-neue", weight: 400, licence: "OFL" },
  { name: "Bangers", family: "Bangers", slug: "bangers", weight: 400, licence: "OFL" },
  { name: "Titan One", family: "Titan One", slug: "titan-one", weight: 400, licence: "OFL" },
  { name: "Paytone One", family: "Paytone One", slug: "paytone-one", weight: 400, licence: "OFL" },
  { name: "Righteous", family: "Righteous", slug: "righteous", weight: 400, licence: "OFL" },
  { name: "Luckiest Guy", family: "Luckiest Guy", slug: "luckiest-guy", weight: 400, licence: "Apache 2.0" },
  { name: "Fredoka Bold", family: "Fredoka", slug: "fredoka", weight: 700, licence: "OFL" },
  { name: "Oswald Bold", family: "Oswald", slug: "oswald", weight: 700, licence: "OFL" },
  { name: "Montserrat Black", family: "Montserrat", slug: "montserrat", weight: 900, licence: "OFL" },
  { name: "Poppins ExtraBold", family: "Poppins", slug: "poppins", weight: 800, licence: "OFL" },
  { name: "Metal Mania", family: "Metal Mania", slug: "metal-mania", weight: 400, licence: "OFL" },
  { name: "New Rocker", family: "New Rocker", slug: "new-rocker", weight: 400, licence: "OFL" },
  { name: "Pirata One", family: "Pirata One", slug: "pirata-one", weight: 400, licence: "OFL" },
  { name: "Creepster", family: "Creepster", slug: "creepster", weight: 400, licence: "OFL" },
  { name: "Frijole", family: "Frijole", slug: "frijole", weight: 400, licence: "OFL" },
  { name: "Trade Winds", family: "Trade Winds", slug: "trade-winds", weight: 400, licence: "OFL" },
  { name: "Rye", family: "Rye", slug: "rye", weight: 400, licence: "OFL" },
] as const;

/** Gaming image fonts for the Free Fire page — same verified
 * OFL/Apache files as the discord set. */
/** Gaming/blocky image fonts for the Roblox page — same verified
 * OFL/Apache files as the bubble set, self-hosted in fonts/roblox. */
export const ROBLOX_IMAGE_FONTS: readonly CursiveImageFont[] = BUBBLE_IMAGE_FONTS;

/** Fun/display image fonts for the Pig Latin page (same verified OFL/Apache
 * bubble set, self-hosted under public/fonts/piglatin/). */
export const PIGLATIN_IMAGE_FONTS: readonly CursiveImageFont[] = BUBBLE_IMAGE_FONTS;

/** Fun/display image fonts for the Upside Down page (same verified
 * OFL/Apache bubble set, self-hosted under public/fonts/upsidedown/). */
export const UPSIDE_DOWN_IMAGE_FONTS: readonly CursiveImageFont[] = BUBBLE_IMAGE_FONTS;

/** Horror/display image fonts for the Zalgo page (same verified OFL/Apache
 * blackletter+horror set as gothic, self-hosted under public/fonts/zalgo/). */
export const ZALGO_IMAGE_FONTS: readonly CursiveImageFont[] = GOTHIC_IMAGE_FONTS;

/** Fun/display image fonts for the Text Repeater page (same verified
 * OFL/Apache bubble set, self-hosted under public/fonts/repeater/). */
export const REPEATER_IMAGE_FONTS: readonly CursiveImageFont[] = BUBBLE_IMAGE_FONTS;

/** Display image fonts for the Fancy Symbols page (same verified
 * OFL/Apache bubble set, self-hosted under public/fonts/symbols/). */
export const SYMBOLS_IMAGE_FONTS: readonly CursiveImageFont[] = BUBBLE_IMAGE_FONTS;

/** Mono/tech image fonts for the Binary page (same verified OFL monospace
 * set, self-hosted under public/fonts/binary/). */
export const BINARY_IMAGE_FONTS: readonly CursiveImageFont[] = MONOSPACE_IMAGE_FONTS;

/** Retro/display image fonts for the Vaporwave page (same verified
 * OFL/Apache set as fancy — Monoton/Audiowide/Orbitron included —
 * self-hosted under public/fonts/vaporwave/). */
export const VAPORWAVE_IMAGE_FONTS: readonly CursiveImageFont[] = FANCY_IMAGE_FONTS;

/** Display image fonts for the Mirror page (same verified OFL/Apache
 * set as fancy, self-hosted under public/fonts/mirror/). */
export const MIRROR_IMAGE_FONTS: readonly CursiveImageFont[] = FANCY_IMAGE_FONTS;

/** Display image fonts for the Decorated page (same verified OFL/Apache
 * set as fancy, self-hosted under public/fonts/decorated/). */
export const DECORATED_IMAGE_FONTS: readonly CursiveImageFont[] = FANCY_IMAGE_FONTS;

/** Mixed display image fonts for the Custom Style page — a page-specific
 * cross-family set (script, gothic, bubble, bold, mono, caps, display)
 * reusing the same verified OFL/Apache files from their home folders via
 * each entry's dir, so no font file is duplicated. */
export const CUSTOM_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Great Vibes", family: "Great Vibes", slug: "great-vibes", weight: 400, licence: "OFL", dir: "cursive" },
  { name: "Pacifico", family: "Pacifico", slug: "pacifico", weight: 400, licence: "OFL", dir: "cursive" },
  { name: "Dancing Script", family: "Dancing Script", slug: "dancing-script", weight: 600, licence: "OFL", dir: "cursive" },
  { name: "Caveat", family: "Caveat", slug: "caveat", weight: 600, licence: "OFL", dir: "cursive" },
  { name: "UnifrakturMaguntia", family: "UnifrakturMaguntia", slug: "unifrakturmaguntia", weight: 400, licence: "OFL", dir: "gothic" },
  { name: "Pirata One", family: "Pirata One", slug: "pirata-one", weight: 400, licence: "OFL", dir: "gothic" },
  { name: "Cinzel Decorative", family: "Cinzel Decorative", slug: "cinzel-decorative", weight: 700, licence: "OFL", dir: "gothic" },
  { name: "MedievalSharp", family: "MedievalSharp", slug: "medievalsharp", weight: 400, licence: "OFL", dir: "gothic" },
  { name: "Baloo 2", family: "Baloo 2", slug: "baloo-2", weight: 700, licence: "OFL", dir: "bubble" },
  { name: "Chewy", family: "Chewy", slug: "chewy", weight: 400, licence: "Apache 2.0", dir: "bubble" },
  { name: "Cherry Bomb One", family: "Cherry Bomb One", slug: "cherry-bomb-one", weight: 400, licence: "OFL", dir: "bubble" },
  { name: "Comfortaa", family: "Comfortaa", slug: "comfortaa", weight: 700, licence: "OFL", dir: "bubble" },
  { name: "Anton", family: "Anton", slug: "anton", weight: 400, licence: "OFL", dir: "bold" },
  { name: "Archivo Black", family: "Archivo Black", slug: "archivo-black", weight: 400, licence: "OFL", dir: "bold" },
  { name: "Bebas Neue", family: "Bebas Neue", slug: "bebas-neue", weight: 400, licence: "OFL", dir: "bold" },
  { name: "Righteous", family: "Righteous", slug: "righteous", weight: 400, licence: "OFL", dir: "fancy" },
  { name: "JetBrains Mono", family: "JetBrains Mono", slug: "jetbrains-mono", weight: 400, licence: "OFL", dir: "monospace" },
  { name: "Space Mono", family: "Space Mono", slug: "space-mono", weight: 400, licence: "OFL", dir: "monospace" },
  { name: "VT323", family: "VT323", slug: "vt323", weight: 400, licence: "OFL", dir: "monospace" },
  { name: "Cinzel", family: "Cinzel", slug: "cinzel", weight: 700, licence: "OFL", dir: "small-caps" },
  { name: "Playfair Display", family: "Playfair Display", slug: "playfair-display", weight: 700, licence: "OFL", dir: "small-caps" },
  { name: "Marcellus", family: "Marcellus", slug: "marcellus", weight: 400, licence: "OFL", dir: "small-caps" },
  { name: "Monoton", family: "Monoton", slug: "monoton", weight: 400, licence: "OFL", dir: "fancy" },
  { name: "Lobster", family: "Lobster", slug: "lobster", weight: 400, licence: "OFL", dir: "fancy" },
] as const;


export const FREEFIRE_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Black Ops One", family: "Black Ops One", slug: "black-ops-one", weight: 400, licence: "OFL" },
  { name: "Russo One", family: "Russo One", slug: "russo-one", weight: 400, licence: "OFL" },
  { name: "Bungee", family: "Bungee", slug: "bungee", weight: 400, licence: "OFL" },
  { name: "Changa One", family: "Changa One", slug: "changa-one", weight: 400, licence: "OFL" },
  { name: "Alfa Slab One", family: "Alfa Slab One", slug: "alfa-slab-one", weight: 400, licence: "OFL" },
  { name: "Archivo Black", family: "Archivo Black", slug: "archivo-black", weight: 400, licence: "OFL" },
  { name: "Anton", family: "Anton", slug: "anton", weight: 400, licence: "OFL" },
  { name: "Bebas Neue", family: "Bebas Neue", slug: "bebas-neue", weight: 400, licence: "OFL" },
  { name: "Bangers", family: "Bangers", slug: "bangers", weight: 400, licence: "OFL" },
  { name: "Titan One", family: "Titan One", slug: "titan-one", weight: 400, licence: "OFL" },
  { name: "Paytone One", family: "Paytone One", slug: "paytone-one", weight: 400, licence: "OFL" },
  { name: "Righteous", family: "Righteous", slug: "righteous", weight: 400, licence: "OFL" },
  { name: "Luckiest Guy", family: "Luckiest Guy", slug: "luckiest-guy", weight: 400, licence: "Apache 2.0" },
  { name: "Fredoka Bold", family: "Fredoka", slug: "fredoka", weight: 700, licence: "OFL" },
  { name: "Oswald Bold", family: "Oswald", slug: "oswald", weight: 700, licence: "OFL" },
  { name: "Montserrat Black", family: "Montserrat", slug: "montserrat", weight: 900, licence: "OFL" },
  { name: "Poppins ExtraBold", family: "Poppins", slug: "poppins", weight: 800, licence: "OFL" },
  { name: "Metal Mania", family: "Metal Mania", slug: "metal-mania", weight: 400, licence: "OFL" },
  { name: "New Rocker", family: "New Rocker", slug: "new-rocker", weight: 400, licence: "OFL" },
  { name: "Pirata One", family: "Pirata One", slug: "pirata-one", weight: 400, licence: "OFL" },
  { name: "Creepster", family: "Creepster", slug: "creepster", weight: 400, licence: "OFL" },
  { name: "Frijole", family: "Frijole", slug: "frijole", weight: 400, licence: "OFL" },
  { name: "Trade Winds", family: "Trade Winds", slug: "trade-winds", weight: 400, licence: "OFL" },
  { name: "Rye", family: "Rye", slug: "rye", weight: 400, licence: "OFL" },
] as const;

/** Gaming image fonts for the PUBG & BGMI page — same verified
* OFL/Apache files as the Free Fire set, self-hosted in fonts/pubg. */
export const PUBG_IMAGE_FONTS: readonly CursiveImageFont[] = FREEFIRE_IMAGE_FONTS;

/** Gaming image fonts for the Gaming Nickname page — same verified
 * OFL/Apache files as the Free Fire set, self-hosted in fonts/gamingnick. */
export const GAMINGNICK_IMAGE_FONTS: readonly CursiveImageFont[] = FREEFIRE_IMAGE_FONTS;

/** Gaming logo image fonts for the Clan page — same verified
 * OFL/Apache files as the Free Fire set, self-hosted in fonts/clan. */
export const CLAN_IMAGE_FONTS: readonly CursiveImageFont[] = FREEFIRE_IMAGE_FONTS;

/** Bold/aesthetic/display image fonts for the TikTok page — video
 * overlays, cover text, logos. Same verified OFL/Apache files as the
 * instagram/discord sets. */
export const TIKTOK_IMAGE_FONTS: readonly CursiveImageFont[] = [
  { name: "Anton", family: "Anton", slug: "anton", weight: 400, licence: "OFL" },
  { name: "Bebas Neue", family: "Bebas Neue", slug: "bebas-neue", weight: 400, licence: "OFL" },
  { name: "Bangers", family: "Bangers", slug: "bangers", weight: 400, licence: "OFL" },
  { name: "Titan One", family: "Titan One", slug: "titan-one", weight: 400, licence: "OFL" },
  { name: "Paytone One", family: "Paytone One", slug: "paytone-one", weight: 400, licence: "OFL" },
  { name: "Righteous", family: "Righteous", slug: "righteous", weight: 400, licence: "OFL" },
  { name: "Fredoka", family: "Fredoka", slug: "fredoka", weight: 600, licence: "OFL" },
  { name: "Oswald", family: "Oswald", slug: "oswald", weight: 600, licence: "OFL" },
  { name: "Montserrat ExtraBold", family: "Montserrat", slug: "montserrat", weight: 800, licence: "OFL" },
  { name: "Poppins ExtraBold", family: "Poppins", slug: "poppins", weight: 800, licence: "OFL" },
  { name: "Luckiest Guy", family: "Luckiest Guy", slug: "luckiest-guy", weight: 400, licence: "Apache 2.0" },
  { name: "Chewy", family: "Chewy", slug: "chewy", weight: 400, licence: "Apache 2.0" },
  { name: "Great Vibes", family: "Great Vibes", slug: "great-vibes", weight: 400, licence: "OFL" },
  { name: "Dancing Script", family: "Dancing Script", slug: "dancing-script", weight: 600, licence: "OFL" },
  { name: "Pacifico", family: "Pacifico", slug: "pacifico", weight: 400, licence: "OFL" },
  { name: "Caveat", family: "Caveat", slug: "caveat", weight: 600, licence: "OFL" },
  { name: "Lobster", family: "Lobster", slug: "lobster", weight: 400, licence: "OFL" },
  { name: "Playfair Display", family: "Playfair Display", slug: "playfair-display", weight: 800, licence: "OFL" },
  { name: "Cinzel", family: "Cinzel", slug: "cinzel", weight: 700, licence: "OFL" },
  { name: "Black Ops One", family: "Black Ops One", slug: "black-ops-one", weight: 400, licence: "OFL" },
  { name: "Russo One", family: "Russo One", slug: "russo-one", weight: 400, licence: "OFL" },
  { name: "Bungee", family: "Bungee", slug: "bungee", weight: 400, licence: "OFL" },
  { name: "Archivo Black", family: "Archivo Black", slug: "archivo-black", weight: 400, licence: "OFL" },
  { name: "Alfa Slab One", family: "Alfa Slab One", slug: "alfa-slab-one", weight: 400, licence: "OFL" },
] as const;

const COLOR_PRESETS = [
  { id: "black", label: "Black", value: "#1a1a1a" },
  { id: "maroon", label: "Maroon", value: "#800F3A" },
  { id: "rose", label: "Rose", value: "#D94678" },
  { id: "gold", label: "Gold", value: "#B8860B" },
  { id: "blue", label: "Blue", value: "#1D4ED8" },
  { id: "terminal", label: "Terminal Green", value: "#4ADE80" },
] as const;

const BACKGROUNDS = [
  { id: "transparent", label: "Transparent", value: null },
  { id: "white", label: "White", value: "#ffffff" },
  { id: "cream", label: "Cream", value: "#FFF8FB" },
  { id: "dark", label: "Dark", value: "#1f1220" },
] as const;

type BackgroundId = (typeof BACKGROUNDS)[number]["id"] | "sunset-gradient" | "neon-gradient";

const GRADIENT_BACKGROUNDS = [
  { id: "sunset-gradient", label: "Sunset Gradient", value: null, gradient: ["#2b1055", "#ff9a9e"] as const, css: "linear-gradient(135deg,#2b1055,#7597de,#ff9a9e)" },
  { id: "neon-gradient", label: "Neon Gradient", value: null, gradient: ["#0f2027", "#ff71ce"] as const, css: "linear-gradient(135deg,#0f2027,#01cdfe,#ff71ce)" },
] as const;

const TEXT_GRADIENT = ["#ff71ce", "#01cdfe"] as const;

const EXPORT_SCALE = 3;
const MAX_EXPORT_WIDTH = 3000;

interface CursiveImageFontsProps {
  text: string;
  /** Download filename prefix, e.g. "lingojam-fancy" */
  filePrefix?: string;
  ariaLabel?: string;
  /** Preview text shown when the shared input is empty */
  fallbackText?: string;
  /** Explainer line above the font cards */
  note?: string;
  /** Font list for this page (default: cursive handwriting fonts) */
  fonts?: readonly CursiveImageFont[];
  /** Public folder holding the woff2 files, e.g. "fancy" */
  fontDir?: string;
  /** CSS generic fallback family */
  genericFamily?: string;
  /** Smallest PNG size the slider allows (small page: truly small) */
  minSize?: number;
  /** Initial slider size */
  defaultSize?: number;
  /** Initial text colour (monospace page: terminal green) */
  initialColor?: string;
  /** Initial background (monospace page: terminal dark) */
  initialBackgroundId?: BackgroundId;
  /** Show a rotate-180 toggle (upside-down page), starting rotated */
  allowRotate?: boolean;
  /** Vaporwave gradient backgrounds + gradient text (vaporwave page) */
  allowGradient?: boolean;
  /** Show a flip-horizontal toggle (mirror page), starting flipped */
  allowFlip?: boolean;
  /** Show a frame picker wrapping the image text (decorated page) */
  allowFrame?: boolean;
}

export function CursiveImageFonts({
  text,
  filePrefix = "lingojam-cursive",
  ariaLabel = "Cursive image fonts",
  fallbackText = "Hello Beautiful",
  note = "Real handwriting fonts as images — for invitations, logos, tattoos and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures.",
  fonts = CURSIVE_IMAGE_FONTS,
  fontDir = "cursive",
  genericFamily = "cursive",
  minSize = 28,
  defaultSize = 48,
  initialColor = "#800F3A",
  initialBackgroundId = "transparent",
  allowRotate = false,
  allowGradient = false,
  allowFlip = false,
  allowFrame = false,
}: CursiveImageFontsProps) {
  const fontFaceCss = fonts
    .map(
      (font) =>
        `@font-face{font-family:"${font.family}";src:url(/fonts/${font.dir ?? fontDir}/${font.slug}.woff2) format("woff2");font-weight:${font.weight};font-style:${font.style ?? "normal"};font-display:swap;}`,
    )
    .join("\n");
  const [color, setColor] = useState<string>(initialColor);
  const [size, setSize] = useState<number>(defaultSize);
  const [backgroundId, setBackgroundId] =
    useState<BackgroundId>(initialBackgroundId);
  const [loadedFontKeys, setLoadedFontKeys] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const fontsReady = loadedFontKeys.size >= fonts.length;
  const fontKey = (font: CursiveImageFont) => `${font.dir ?? fontDir}/${font.slug}`;
  const [rotated, setRotated] = useState<boolean>(allowRotate);
  const [textGradient, setTextGradient] = useState<boolean>(allowGradient);
  const [flipped, setFlipped] = useState<boolean>(allowFlip);
  const [frameId, setFrameId] = useState<string>("royal-wings");
  const frame = DECOR_FRAMES.find((f) => f.id === frameId);
  const framedText = useMemo(
    () =>
      allowFrame && frame
        ? buildDecorated(text.trim(), frame.prefix, frame.suffix)
        : text,
    [allowFrame, frame, text],
  );
  const gradientBg = GRADIENT_BACKGROUNDS.find((bg) => bg.id === backgroundId);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fonts are self-hosted (OFL woff2) and only fetched when this tab
  // renders. Part A item 7: preload the first 4 visible fonts first, then
  // load the rest; each card shows a skeleton until its own
  // document.fonts.load resolves.
  useEffect(() => {
    let cancelled = false;
    const loadOne = (font: CursiveImageFont) =>
      document.fonts
        .load(
          `${font.style ?? "normal"} ${font.weight} 48px "${font.family}"`,
          text || "Hello",
        )
        .catch(() => [])
        .then(() => {
          if (!cancelled) {
            setLoadedFontKeys((prev) => {
              const next = new Set(prev);
              next.add(`${font.dir ?? fontDir}/${font.slug}`);
              return next;
            });
          }
        });
    const firstVisible = fonts.slice(0, 4);
    const rest = fonts.slice(4);
    void Promise.all(firstVisible.map(loadOne)).then(() => {
      if (cancelled) return;
      const loadRest = () => {
        if (!cancelled) rest.forEach((font) => void loadOne(font));
      };
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(loadRest, { timeout: 800 });
      } else {
        window.setTimeout(loadRest, 120);
      }
    });
    return () => {
      cancelled = true;
    };
    // Load once on mount; text changes do not need a reload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showFeedback = useCallback((message: string) => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    setFeedback(message);
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), 2200);
  }, []);

  const renderPngBlob = useCallback(
    async (font: CursiveImageFont): Promise<Blob | null> => {
      const value = framedText.trim();
      if (!value) {
        return null;
      }
      try {
        await document.fonts.load(
          `${font.style ?? "normal"} ${font.weight} ${size}px "${font.family}"`,
          value,
        );
      } catch {
        // Fall through and render with whatever is available.
      }
      const measure = document.createElement("canvas").getContext("2d");
      if (!measure) {
        return null;
      }
      let fontSize = size * EXPORT_SCALE;
      const setMeasureFont = () => {
        measure.font = `${font.style ?? "normal"} ${font.weight} ${fontSize}px "${font.family}", ${genericFamily}`;
      };
      setMeasureFont();
      const padding = Math.round(fontSize * 0.6);
      let textWidth = measure.measureText(value).width;
      while (textWidth + padding * 2 > MAX_EXPORT_WIDTH && fontSize > 36) {
        fontSize -= 6;
        setMeasureFont();
        textWidth = measure.measureText(value).width;
      }
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(textWidth + padding * 2);
      canvas.height = Math.ceil(fontSize * 1.9);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        return null;
      }
      const background = BACKGROUNDS.find((bg) => bg.id === backgroundId);
      const gradBg = GRADIENT_BACKGROUNDS.find((bg) => bg.id === backgroundId);
      if (gradBg) {
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, gradBg.gradient[0]);
        grad.addColorStop(1, gradBg.gradient[1]);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (background?.value) {
        ctx.fillStyle = background.value;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.font = `${font.style ?? "normal"} ${font.weight} ${fontSize}px "${font.family}", ${genericFamily}`;
      if (textGradient) {
        const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
        grad.addColorStop(0, TEXT_GRADIENT[0]);
        grad.addColorStop(1, TEXT_GRADIENT[1]);
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = color;
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (flipped) {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.scale(-1, 1);
        ctx.fillText(value, 0, 0);
      } else if (rotated) {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(Math.PI);
        ctx.fillText(value, 0, 0);
      } else {
        ctx.fillText(value, canvas.width / 2, canvas.height / 2);
      }
      return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    },
    [framedText, size, color, backgroundId, genericFamily, rotated, textGradient, flipped],
  );

  const handleDownload = useCallback(
    async (font: CursiveImageFont) => {
      const blob = await renderPngBlob(font);
      if (!blob) {
        showFeedback("Type some text first");
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `${filePrefix}-${font.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      showFeedback(`Downloaded ${font.name} PNG ✓`);
    },
    [renderPngBlob, showFeedback, filePrefix],
  );

  const fontBase64CacheRef = useRef<Map<string, string>>(new Map());

  const handleDownloadSvg = useCallback(
    async (font: CursiveImageFont) => {
      const value = framedText.trim();
      if (!value) {
        showFeedback("Type some text first");
        return;
      }
      try {
        await document.fonts.load(
          `${font.style ?? "normal"} ${font.weight} ${size}px "${font.family}"`,
          value,
        );
      } catch {
        // Measure with fallback; embedded font still renders standalone.
      }
      const measure = document.createElement("canvas").getContext("2d");
      if (!measure) return;
      measure.font = `${font.style ?? "normal"} ${font.weight} ${size}px "${font.family}", ${genericFamily}`;
      const textWidth = measure.measureText(value).width;
      let fontBase64 = fontBase64CacheRef.current.get(font.slug);
      if (!fontBase64) {
        try {
          const response = await fetch(`/fonts/${font.dir ?? fontDir}/${font.slug}.woff2`);
          if (!response.ok) throw new Error("font fetch failed");
          fontBase64 = arrayBufferToBase64(await response.arrayBuffer());
          fontBase64CacheRef.current.set(font.slug, fontBase64);
        } catch {
          showFeedback("SVG export failed — use Download PNG");
          return;
        }
      }
      const background = BACKGROUNDS.find((bg) => bg.id === backgroundId);
      const svg = buildSvg({
        text: value,
        fontFamily: font.family,
        fontWeight: font.weight,
        fontStyle: font.style ?? "normal",
        color,
        fontSize: size,
        background: background?.value ?? null,
        backgroundGradient: GRADIENT_BACKGROUNDS.find((bg) => bg.id === backgroundId)?.gradient,
        textGradient: textGradient ? TEXT_GRADIENT : undefined,
        fontBase64,
        textWidth,
        rotate180: rotated,
        flipHorizontal: flipped,
      });
      const url = URL.createObjectURL(
        new Blob([svg], { type: "image/svg+xml" }),
      );
      const link = document.createElement("a");
      link.download = `${filePrefix}-${font.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.svg`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      showFeedback(`Downloaded ${font.name} SVG ✓`);
    },
    [framedText, size, color, backgroundId, genericFamily, fontDir, filePrefix, showFeedback, rotated, textGradient, flipped],
  );

  const handleCopyImage = useCallback(
    async (font: CursiveImageFont) => {
      const blob = await renderPngBlob(font);
      if (!blob) {
        showFeedback("Type some text first");
        return;
      }
      try {
        if (
          typeof ClipboardItem === "undefined" ||
          !navigator.clipboard?.write
        ) {
          throw new Error("unsupported");
        }
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        showFeedback(`Copied ${font.name} image ✓`);
      } catch {
        showFeedback("Copy image not supported here — use Download PNG");
      }
    },
    [renderPngBlob, showFeedback],
  );

  const previewText = framedText.trim() || (allowFrame && frame ? buildDecorated(fallbackText, frame.prefix, frame.suffix) : fallbackText);
  const background = BACKGROUNDS.find((bg) => bg.id === backgroundId);
  const previewBg = gradientBg
    ? gradientBg.css
    : backgroundId === "transparent"
      ? "repeating-conic-gradient(#f3f4f6 0% 25%, #ffffff 0% 50%) 0 0 / 18px 18px"
      : (background?.value ?? "#ffffff");

  return (
    <section
      aria-label={ariaLabel}
      data-testid="cursive-image-fonts"
      className="mx-auto max-w-[1200px] space-y-4 px-4 pt-4 pb-12 sm:px-6 sm:pb-14"
    >
      <style>{fontFaceCss}</style>
      {fonts.slice(0, 4).map((font) => (
        <link
          key={`preload-${fontKey(font)}`}
          rel="preload"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
          href={`/fonts/${font.dir ?? fontDir}/${font.slug}.woff2`}
        />
      ))}
      {/* Controls card — text comes from the one shared input above the tabs */}
      <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">

        {/* Controls: colour, size, background */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-text-secondary uppercase">
              Colour
            </span>
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                data-testid={`image-color-${preset.id}`}
                aria-label={`Text colour ${preset.label}`}
                aria-pressed={color === preset.value}
                onClick={() => setColor(preset.value)}
                style={{ backgroundColor: preset.value }}
                className={cn(
                  "h-9 w-9 cursor-pointer rounded-full border-2 transition-transform hover:scale-110 sm:h-7 sm:w-7",
                  color === preset.value
                    ? "border-brand-primary ring-2 ring-brand-primary/30"
                    : "border-white shadow",
                )}
              />
            ))}
            <input
              type="color"
              data-testid="image-color-picker"
              aria-label="Custom text colour"
              value={color}
              onChange={(event) => setColor(event.target.value)}
              className="h-9 w-10 cursor-pointer rounded-md border border-border-subtle bg-transparent sm:h-7 sm:w-9"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-text-secondary uppercase">
            Size
            <input
              type="range"
              data-testid="image-size-slider"
              min={minSize}
              max={84}
              step={2}
              value={size}
              onChange={(event) => setSize(Number(event.target.value))}
              className="w-36 min-w-0 flex-1 accent-[#800F3A] sm:w-28 sm:flex-none"
            />
            <span className="text-xs font-semibold text-text-main normal-case tabular-nums">
              {size}px
            </span>
          </label>

          <div
            role="radiogroup"
            aria-label="Image background"
            className="flex flex-wrap items-center gap-1.5"
          >
            <span className="text-xs font-bold text-text-secondary uppercase">
              Background
            </span>
            {(allowGradient ? [...BACKGROUNDS, ...GRADIENT_BACKGROUNDS] : BACKGROUNDS).map((bg) => (
              <button
                key={bg.id}
                type="button"
                role="radio"
                aria-checked={backgroundId === bg.id}
                data-testid={`image-bg-${bg.id}`}
                onClick={() => setBackgroundId(bg.id)}
                className={cn(
                  "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-colors sm:min-h-8",
                  backgroundId === bg.id
                    ? "border-brand-primary bg-bg-subtle text-brand-primary"
                    : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/40 hover:text-brand-primary",
                )}
              >
                {bg.label}
              </button>
            ))}
          </div>

          {allowGradient ? (
            <button
              type="button"
              data-testid="image-gradient-toggle"
              aria-pressed={textGradient}
              onClick={() => setTextGradient((v) => !v)}
              className={cn(
                "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors sm:min-h-8",
                textGradient
                  ? "border-transparent bg-gradient-to-r from-[#ff71ce] to-[#01cdfe] text-white shadow"
                  : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/40 hover:text-brand-primary",
              )}
            >
              Gradient Text {textGradient ? "On" : "Off"}
            </button>
          ) : null}
          {allowFlip ? (
            <button
              type="button"
              data-testid="image-flip-toggle"
              aria-pressed={flipped}
              onClick={() => setFlipped((v) => !v)}
              className={cn(
                "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors sm:min-h-8",
                flipped
                  ? "border-transparent bg-[#800F3A] hover:bg-[#52001F] text-white shadow"
                  : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/40 hover:text-brand-primary",
              )}
            >
              Flip Horizontal {flipped ? "On" : "Off"}
            </button>
          ) : null}
          {allowRotate ? (
            <button
              type="button"
              data-testid="image-rotate-toggle"
              aria-pressed={rotated}
              onClick={() => setRotated((v) => !v)}
              className={cn(
                "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors sm:min-h-8",
                rotated
                  ? "border-transparent bg-[#800F3A] hover:bg-[#52001F] text-white shadow"
                  : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/40 hover:text-brand-primary",
              )}
            >
              Rotate 180° {rotated ? "On" : "Off"}
            </button>
          ) : null}
          {allowFrame ? (
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary">
              Frame
              <select
                data-testid="image-frame-select"
                aria-label="Image frame"
                value={frameId}
                onChange={(e) => setFrameId(e.target.value)}
                className="min-h-9 cursor-pointer rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main outline-none focus:border-brand-primary/60 sm:min-h-8"
              >
                {DECOR_FRAMES.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.prefix.trim() || "—"} {f.label} {f.suffix.trim()}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      </div>

      <p className="text-center text-sm text-text-secondary">
        {note}
        {!fontsReady ? " Loading fonts…" : ""}
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {fonts.map((font) => (
          <article
            key={font.name}
            data-testid={`image-font-card-${font.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
            className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-card transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-primary/40 hover:shadow-[0_16px_32px_-20px_rgba(82,0,31,0.45)]"
          >
            <div
              data-font-loaded={loadedFontKeys.has(fontKey(font)) ? "true" : "false"}
              className="relative flex min-h-[104px] items-center justify-center overflow-hidden px-4 py-4"
              style={{ background: previewBg }}
            >
              {!loadedFontKeys.has(fontKey(font)) ? (
                <span
                  aria-hidden="true"
                  data-testid="image-font-skeleton"
                  className="font-skeleton-shimmer absolute inset-x-8 top-1/2 h-9 -translate-y-1/2 rounded-full"
                />
              ) : null}
              <span
                data-testid="image-font-preview"
                aria-hidden={!loadedFontKeys.has(fontKey(font))}
                style={{
                  fontFamily: `"${font.family}", ${genericFamily}`,
                  fontWeight: font.weight,
                  fontStyle: font.style ?? "normal",
                  fontSize: `${size}px`,
                  color: textGradient ? "transparent" : color,
                  backgroundImage: textGradient
                    ? `linear-gradient(90deg, ${TEXT_GRADIENT[0]}, ${TEXT_GRADIENT[1]})`
                    : undefined,
                  backgroundClip: textGradient ? "text" : undefined,
                  WebkitBackgroundClip: textGradient ? "text" : undefined,
                  lineHeight: 1.25,
                  transform: flipped ? "scaleX(-1)" : rotated ? "rotate(180deg)" : undefined,
                  display: "inline-block",
                }}
                className={cn(
                  "max-w-full truncate text-center transition-opacity duration-200",
                  loadedFontKeys.has(fontKey(font))
                    ? "opacity-100"
                    : "opacity-0",
                )}
              >
                {previewText}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle px-4 py-2.5">
              <span className="text-[13px] font-semibold text-text-main">
                {font.name}{" "}
                <span className="ml-1 rounded-full bg-bg-subtle px-1.5 py-0.5 text-[10px] font-bold text-brand-primary">
                  {font.licence} licence
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid={`image-copy-${font.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  onClick={() => void handleCopyImage(font)}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary sm:min-h-8"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Image
                </button>
                <button
                  type="button"
                  data-testid={`image-download-${font.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  onClick={() => void handleDownload(font)}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#800F3A] hover:bg-[#52001F] px-3 text-xs font-semibold text-white transition-transform hover:scale-[1.03] sm:min-h-8"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  PNG
                </button>
                <button
                  type="button"
                  data-testid={`image-svg-${font.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  onClick={() => void handleDownloadSvg(font)}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary sm:min-h-8"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  SVG
                </button>
              </span>
            </div>
          </article>
        ))}
      </div>

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-text-secondary">
        <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
        PNG exports at {EXPORT_SCALE}× size for crisp print. SVG embeds the font, so it renders anywhere. Fonts are
        open-licence (OFL / Apache 2.0), self-hosted.
      </p>

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="image-font-toast"
          data-floating-toast="true"
          className="copy-toast-enter pointer-events-none fixed bottom-6 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#52001F] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-[#F294B4]" aria-hidden="true" />
          {feedback}
        </div>
      ) : null}
    </section>
  );
}
