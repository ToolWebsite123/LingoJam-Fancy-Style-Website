import { handleSubmission } from "@/lib/feedback/server";

/**
 * POST /api/feedback — contact-page feedback form (Part B item 4).
 * Validation, honeypot, rate limiting, and honest delivery (webhook/email
 * when configured, structured server log otherwise) live in
 * lib/feedback/server.ts. Other methods return 405 automatically.
 */
export async function POST(request: Request): Promise<Response> {
  return handleSubmission("feedback", request);
}
