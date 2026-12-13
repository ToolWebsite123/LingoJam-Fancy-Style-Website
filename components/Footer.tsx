import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { CookiePreferencesButton } from "@/components/CookiePreferencesButton";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { IS_BLOG_LIVE } from "@/lib/constants/tools";

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flingojam.online",
    path: "M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v6h3v-6h3l1-3h-4v-2c0-.6.4-1 1-1Z",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/results?search_query=lingojam+fancy+text",
    path: "M21.6 7.8a2.5 2.5 0 0 0-1.8-1.8C18.2 5.6 12 5.6 12 5.6s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 9.4 2 12 2 12s0 2.6.4 4.2a2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.2.4-4.2s0-2.6-.4-4.2ZM10 15V9l5.2 3L10 15Z",
  },
  {
    name: "Pinterest",
    href: "https://pinterest.com/pin/create/button/?url=https%3A%2F%2Flingojam.online&description=LingoJam%20Creative%20Text%20Tools",
    path: "M12 3a9 9 0 0 0-3.3 17.4c0-.7-.1-1.9.1-2.7l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.9 0 1.3.6 1.3 1.4 0 .9-.5 2.1-.8 3.3-.2 1 .5 1.8 1.5 1.8 1.8 0 3.2-1.9 3.2-4.6 0-2.4-1.7-4.1-4.2-4.1-2.9 0-4.6 2.1-4.6 4.4 0 .9.3 1.8.8 2.3.1.1.1.2.1.3l-.3 1.2c0 .2-.2.2-.3.1-1.2-.6-2-2.4-2-3.9 0-3.2 2.3-6.1 6.7-6.1 3.5 0 6.3 2.5 6.3 5.9 0 3.5-2.2 6.3-5.3 6.3-1 0-2-.5-2.3-1.2l-.6 2.4c-.2.9-.8 2-1.2 2.6A9 9 0 1 0 12 3Z",
  },
  {
    name: "Instagram",
    href: "/instagram-fonts",
    path: "M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3Zm0 2A2.5 2.5 0 0 0 5 7.5v9A2.5 2.5 0 0 0 7.5 19h9a2.5 2.5 0 0 0 2.5-2.5v-9A2.5 2.5 0 0 0 16.5 5h-9Zm4.5 2.75A4.25 4.25 0 1 1 7.75 12 4.25 4.25 0 0 1 12 7.75Zm0 2A2.25 2.25 0 1 0 14.25 12 2.25 2.25 0 0 0 12 9.75Zm4.6-3.1a1.05 1.05 0 1 1-1.05 1.05 1.05 1.05 0 0 1 1.05-1.05Z",
  },
  {
    name: "X",
    href: "https://twitter.com/intent/tweet?url=https%3A%2F%2Flingojam.online&text=Make%20your%20text%20more%20creative%20with%20LingoJam",
    path: "M17.9 4h2.9l-6.3 7.2L22 20h-5.8l-4.5-5.9L6.5 20H3.6l6.8-7.8L2.2 4h5.9l4.1 5.4L17.9 4Zm-1 14.3h1.6L7.2 5.6H5.5l11.4 12.7Z",
  },
] as const;

/**
 * Minimal Dark Burgundy / Maroon Footer matching the LingoJam brand identity.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      data-testid="site-footer"
      className="relative mt-16 bg-[#52001F] text-white"
    >
      {/* Subtle gentle wave transition from white content into dark burgundy footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none -mt-px overflow-hidden leading-none text-[#52001F]"
      >
        <svg
          viewBox="0 0 1440 44"
          fill="none"
          preserveAspectRatio="none"
          className="block h-6 w-full bg-bg-main sm:h-9"
        >
          <path
            d="M0 24C240 0 480 42 720 22C960 2 1200 34 1440 16V44H0V24Z"
            fill="#52001F"
          />
        </svg>
      </div>

      <div className="mx-auto max-w-[1200px] px-4 pt-10 pb-10 sm:px-6 sm:pt-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1.1fr]">
          {/* Column 1: Logo & Tagline */}
          <div className="space-y-3">
            <Link href="/" className="inline-block rounded-lg">
              <BrandLogo variant="dark" showTagline />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[#FCEAF1]/75">
              Simple, fast, browser-based Unicode text tools for social bios,
              gaming tags, and creative writing.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h2 className="font-heading text-sm font-semibold tracking-wide text-white">
              Quick Links
            </h2>
            <ul className="mt-3.5 space-y-2 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-[#FCEAF1]/80 transition-colors hover:text-white"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/#explore-categories"
                  className="text-[#FCEAF1]/80 transition-colors hover:text-white"
                >
                  All Tools
                </Link>
              </li>
              <li>
                <Link
                  href="/fancy-text-generator"
                  className="text-[#FCEAF1]/80 transition-colors hover:text-white"
                >
                  Fancy Text Generator
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-[#FCEAF1]/80 transition-colors hover:text-white"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-[#FCEAF1]/80 transition-colors hover:text-white"
                >
                  Contact
                </Link>
              </li>
              {IS_BLOG_LIVE ? (
                <li>
                  <Link
                    href="/blog"
                    className="text-[#FCEAF1]/80 transition-colors hover:text-white"
                  >
                    Blog
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>

          {/* Column 3: Legal */}
          <div>
            <h2 className="font-heading text-sm font-semibold tracking-wide text-white">
              Legal
            </h2>
            <ul className="mt-3.5 space-y-2 text-sm">
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-[#FCEAF1]/80 transition-colors hover:text-white"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-[#FCEAF1]/80 transition-colors hover:text-white"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="text-[#FCEAF1]/80 transition-colors hover:text-white"
                >
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link
                  href="/cookie-policy"
                  className="text-[#FCEAF1]/80 transition-colors hover:text-white"
                >
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/accessibility"
                  className="text-[#FCEAF1]/80 transition-colors hover:text-white"
                >
                  Accessibility
                </Link>
              </li>
              <li>
                <CookiePreferencesButton variant="dark" />
              </li>
            </ul>
          </div>

          {/* Column 4: Connect With Us */}
          <div>
            <h2 className="font-heading text-sm font-semibold tracking-wide text-white">
              Connect With Us
            </h2>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => {
                const isInternal = item.href.startsWith("/");
                const classes =
                  "inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white hover:text-[#52001F]";

                if (isInternal) {
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      aria-label={`${BRAND_CONFIG.name} on ${item.name}`}
                      className={classes}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d={item.path} />
                      </svg>
                    </Link>
                  );
                }

                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Share ${BRAND_CONFIG.name} on ${item.name}`}
                    className={classes}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d={item.path} />
                    </svg>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-white/15 pt-6 text-xs text-[#FCEAF1]/75 sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {BRAND_CONFIG.name}. All rights reserved.
          </p>
          <p>Made with ♥ for creative minds</p>
        </div>
      </div>
    </footer>
  );
}
