import { safeJsonLdStringify } from "@/lib/seo/metadata";

interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Safely embeds Schema.org JSON-LD structured data using HTML-escaped serialization.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(data) }}
    />
  );
}

