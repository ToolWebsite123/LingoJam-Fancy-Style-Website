/**
 * Markup outputs + table aligner for the Monospace page (MuxGen's best
 * feature in the deep audit): the same text wrapped for platforms that
 * render real monospace from markup, plus comma lines padded into an
 * aligned plain-text table for code blocks.
 */

export interface MarkupOutput {
  id: string;
  label: string;
  hint: string;
  value: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildMarkupOutputs(text: string): MarkupOutput[] {
  const value = text.trim() || "Hello World";
  const inline = value.replace(/`/g, "'");
  return [
    {
      id: "discord",
      label: "Discord Code Block",
      hint: "Paste in a Discord message for a fixed-width block",
      value: "```\n" + value + "\n```",
    },
    {
      id: "whatsapp",
      label: "WhatsApp Monospace",
      hint: "Triple backticks make WhatsApp render monospace",
      value: "```" + inline + "```",
    },
    {
      id: "markdown",
      label: "Markdown Inline Code",
      hint: "For GitHub, Reddit and Markdown editors",
      value: "`" + inline + "`",
    },
    {
      id: "html",
      label: "HTML <code>",
      hint: "For websites and blogs",
      value: "<code>" + escapeHtml(value) + "</code>",
    },
  ];
}

/**
 * Align comma-separated lines into a padded monospace table.
 * First line is the header; a dashed separator row follows it.
 * Returns "" when there is nothing to align.
 */
export function alignTable(input: string): string {
  const rows = input
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => line.split(",").map((cell) => cell.trim()));
  if (rows.length === 0) {
    return "";
  }
  const colCount = Math.max(...rows.map((row) => row.length));
  const widths = Array.from({ length: colCount }, (_, col) =>
    Math.max(...rows.map((row) => (row[col] ?? "").length), 3),
  );
  const renderRow = (row: string[]) =>
    widths
      .map((width, col) => (row[col] ?? "").padEnd(width))
      .join(" | ")
      .replace(/(\s*\|)+\s*$/, "")
      .trimEnd();
  const separator = widths.map((width) => "-".repeat(width)).join("-+-");
  const [header, ...body] = rows;
  return [renderRow(header ?? []), separator, ...body.map(renderRow)].join(
    "\n",
  );
}
