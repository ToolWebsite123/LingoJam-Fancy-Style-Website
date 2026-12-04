/**
 * Cross-platform (Windows PowerShell + Linux/macOS CI) Lighthouse CI runner.
 * Automatically discovers installed Chrome or Playwright Chromium if CHROME_PATH
 * is not already set, then invokes `lhci autorun`.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

function findChromeBinary() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }

  const candidates =
    process.platform === "win32"
      ? [
          path.join(
            process.env.PROGRAMFILES ?? "C:\\Program Files",
            "Google\\Chrome\\Application\\chrome.exe",
          ),
          path.join(
            process.env["PROGRAMFILES(X86)"] ?? "C:\\Program Files (x86)",
            "Google\\Chrome\\Application\\chrome.exe",
          ),
          path.join(
            process.env.LOCALAPPDATA ?? "",
            "Google\\Chrome\\Application\\chrome.exe",
          ),
        ]
      : [
          "/usr/bin/google-chrome",
          "/usr/bin/chromium",
          "/usr/bin/chromium-browser",
          "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        ];

  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }

  // Fallback to Playwright's bundled Chromium if installed
  const playwrightRoot =
    process.platform === "win32"
      ? path.join(process.env.LOCALAPPDATA ?? "", "ms-playwright")
      : path.join(process.env.HOME ?? "", ".cache", "ms-playwright");

  if (fs.existsSync(playwrightRoot)) {
    for (const entry of fs.readdirSync(playwrightRoot)) {
      if (!entry.startsWith("chromium-")) continue;
      const chromeExe =
        process.platform === "win32"
          ? path.join(playwrightRoot, entry, "chrome-win64", "chrome.exe")
          : path.join(playwrightRoot, entry, "chrome-linux", "chrome");
      if (fs.existsSync(chromeExe)) {
        return chromeExe;
      }
    }
  }

  return undefined;
}

const chromePath = findChromeBinary();
const env = { ...process.env };
if (chromePath) {
  env.CHROME_PATH = chromePath;
}

const bin = process.platform === "win32" ? "npx.cmd" : "npx";
const result = spawnSync(bin, ["lhci", "autorun"], {
  stdio: "inherit",
  env,
  shell: process.platform === "win32",
});

process.exit(result.status ?? 1);

