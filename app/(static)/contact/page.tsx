import type { Metadata } from "next";
import { CopyButton } from "@/components/CopyButton";
import { FeedbackForm } from "@/components/FeedbackForm";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `Contact ${BRAND_CONFIG.name}`,
  description: `Get in touch with the ${BRAND_CONFIG.name} team for feedback, Unicode bug reports, accessibility requests, or privacy questions.`,
  path: "/contact",
});

/**
 * PRD Section 10.1 (MVP) — Displays our contact email cleanly with zero backend
 * or database storage.
 */
export default function ContactPage() {
  return (
    <LegalPageLayout
      title="Contact Us"
      breadcrumbLabel="Contact"
      path="/contact"
      subtitle="Have a question, found a broken Unicode character, or want to suggest a new style? Send feedback below or use the contact address."
    >
      <section className="space-y-4">
        <h2>Direct Email</h2>
        <p>
          You can use the feedback form below or write to the address shown here. Please do not send passwords, payment details, or private documents.
        </p>

        <div className="results-list-surface flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-white p-5 ring-1 ring-[#0F0F14]/[0.07]">
          <div>
            <p className="text-xs font-medium text-text-secondary">
              Support &amp; Feedback Email
            </p>
            <a
              href={`mailto:${BRAND_CONFIG.contactEmail}`}
              data-testid="contact-email-link"
              className="mt-1 inline-block font-heading text-lg font-bold text-text-main transition-colors hover:text-brand-primary-soft"
            >
              {BRAND_CONFIG.contactEmail}
            </a>
          </div>

          <CopyButton
            text={BRAND_CONFIG.contactEmail}
            label="Copy Email"
            copiedLabel="Copied ✓"
            ariaLabel={`Copy Email address ${BRAND_CONFIG.contactEmail}`}
            variant="outline"
            size="sm"
            testId="copy-contact-email"
          />
        </div>
      </section>

      <section className="space-y-4">
        <h2>Send Feedback</h2>
        <FeedbackForm contactEmail={BRAND_CONFIG.contactEmail} />
      </section>

      <section className="space-y-3">
        <h2>Helpful Details to Include</h2>
        <ul>
          <li>
            <strong>Bug or rendering reports:</strong> Share the style name,
            device/OS (such as iPhone, Android, or Windows), and app where a
            character looked unexpected.
          </li>
          <li>
            <strong>Accessibility feedback:</strong> Tell us which page or
            control you had trouble using so we can prioritize a fix.
          </li>
          <li>
            <strong>Privacy or legal inquiries:</strong> Include a clear subject
            line so we can respond promptly.
          </li>
        </ul>
      </section>
    </LegalPageLayout>
  );
}

