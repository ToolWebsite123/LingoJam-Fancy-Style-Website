import type { MetadataRoute } from "next";
import { BRAND_DISPLAY_NAME } from "@/lib/site-config";

/** Web app manifest, generated from site-config (was a static file). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND_DISPLAY_NAME} — Fancy Text Generator`,
    short_name: BRAND_DISPLAY_NAME,
    description:
      "Transform ordinary text into beautiful Unicode fonts and stylish copy-paste text instantly in your browser.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#800F3A",
    icons: [
      { src: "/icons/icon-192.png?v=20261219", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png?v=20261219", sizes: "512x512", type: "image/png" },
      { src: "/icons/logo-mark.svg?v=20261219", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
