import { handleSubmission } from "@/lib/feedback/server";

/**
 * POST /api/report-style — card "Looks broken on my device" report
 * (Part B item 5). Same protections and delivery as /api/feedback;
 * see lib/feedback/server.ts. Other methods return 405 automatically.
 */
export async function POST(request: Request): Promise<Response> {
  return handleSubmission("style-report", request);
}
