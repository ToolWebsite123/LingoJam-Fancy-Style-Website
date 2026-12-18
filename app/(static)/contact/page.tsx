import type { Metadata } from "next";
import { CopyButton } from "@/components/CopyButton";
import { FeedbackForm } from "@/components/FeedbackForm";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { LegalArticle } from "@/components/LegalArticle";
import { contactIntro, contactSections } from "@/content/legal/contact";
import Link from "next/link";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `Contact ${BRAND_CONFIG.name}`,
  description: `Get in touch with the ${BRAND_CONFIG.name} team for feedback, Unicode bug reports, accessibility requests, or privacy questions.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <LegalPageLayout
      title="Contact Us"
      breadcrumbLabel="Contact"
      path="/contact"
      subtitle="Have a question, found a broken Unicode character, or want to suggest a new style? Send feedback below or use the contact address."
      lastUpdated="December 18, 2026"
    >
      <LegalArticle slug="contact"
        intro={contactIntro}
        sections={contactSections}
        afterFirstSection={
          <>
            <section className="space-y-4">
              <h2>Direct Email</h2>
              <div className="results-list-surface flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-white p-5 ring-1 ring-[#0F0F14]/[0.07]">
                <div>
                  <p className="text-xs font-medium text-text-secondary">Support &amp; Feedback Email</p>
                  <a href={`mailto:${BRAND_CONFIG.contactEmail}`} data-testid="contact-email-link" className="mt-1 inline-block font-heading text-lg font-bold text-text-main transition-colors hover:text-brand-primary-soft">
                    {BRAND_CONFIG.contactEmail}
                  </a>
                </div>
                <CopyButton text={BRAND_CONFIG.contactEmail} label="Copy Email" copiedLabel="Copied ✓" ariaLabel={`Copy Email address ${BRAND_CONFIG.contactEmail}`} variant="outline" size="sm" testId="copy-contact-email" />
              </div>
            </section>
            <section className="space-y-4">
              <h2>Send Feedback</h2>
              <FeedbackForm contactEmail={BRAND_CONFIG.contactEmail} />
              <p className="text-sm leading-relaxed text-text-secondary">
                Privacy: your email address is required and your name is
                optional. When you send this form, your message, email
                address, page address, and coarse device and browser
                information are sent to our server and recorded in server
                logs; if email or webhook forwarding is configured, the
                submission is also forwarded there. See the{" "}
                <Link href="/privacy-policy" className="font-semibold text-brand-primary underline-offset-4 hover:underline">
                  Privacy Policy
                </Link>{" "}
                for what is stored and the retention details still to be
                completed.
              </p>
            </section>
          </>
        }
      />
    </LegalPageLayout>
  );
}
