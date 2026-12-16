/**
 * Part B item 4 — tiny user-agent summary for the feedback form's hidden
 * device / OS / browser fields. Deliberately coarse (no fingerprinting):
 * just enough for a human to reproduce a rendering bug report.
 */

export interface DeviceInfo {
  device: string;
  os: string;
  browser: string;
}

export function parseUserAgent(userAgent: string): DeviceInfo {
  const ua = userAgent ?? "";

  let os = "Unknown OS";
  if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/CrOS/i.test(ua)) os = "ChromeOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  let device = "Desktop";
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
    device = "Tablet";
  } else if (/iPhone|iPod|Android.*Mobile|Mobile/i.test(ua)) {
    device = "Mobile";
  }

  let browser = "Unknown browser";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/SamsungBrowser/i.test(ua)) browser = "Samsung Internet";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Chrome\/|Chromium\/|CriOS/i.test(ua)) browser = "Chrome";
  else if (/Safari\//i.test(ua)) browser = "Safari";

  return { device, os, browser };
}

/** Client-side snapshot attached to a feedback submission (hidden fields). */
export function collectDeviceInfo(): DeviceInfo & { pageUrl: string; referrer: string } {
  if (typeof window === "undefined") {
    return { device: "", os: "", browser: "", pageUrl: "", referrer: "" };
  }
  const info = parseUserAgent(window.navigator.userAgent);
  return {
    ...info,
    pageUrl: window.location.href,
    referrer: document.referrer || "",
  };
}
