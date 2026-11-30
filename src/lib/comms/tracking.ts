import { escapeHtml } from "@/lib/security/escape-html";

/** 1x1 transparent GIF binary payload for open-tracking pixels. */
export const TRANSPARENT_GIF_BYTES = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
  "base64"
);

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidTrackingId(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function buildOpenTrackingPixelUrl(appUrl: string, trackingId: string): string {
  const base = appUrl.replace(/\/+$/, "");
  return `${base}/api/public/track/open/${encodeURIComponent(trackingId)}`;
}

export function buildClickTrackingUrl(
  appUrl: string,
  trackingId: string,
  targetUrl: string
): string {
  const base = appUrl.replace(/\/+$/, "");
  return `${base}/api/public/track/click/${encodeURIComponent(trackingId)}?url=${encodeURIComponent(targetUrl)}`;
}

/**
 * Injects a 1x1 open-tracking pixel into HTML (or converts plain text into safe HTML + pixel).
 */
export function injectTrackingPixelHtml(
  content: string,
  appUrl: string,
  trackingId: string,
  isPlainText = false
): string {
  const pixelUrl = buildOpenTrackingPixelUrl(appUrl, trackingId);
  const pixelTag = `<img src="${escapeHtml(pixelUrl)}" width="1" height="1" alt="" style="display:none;width:1px;height:1px;border:0;" />`;

  if (isPlainText) {
    const safeBody = escapeHtml(content).replace(/\r?\n/g, "<br/>");
    return `<!DOCTYPE html><html><body style="font-family:sans-serif;font-size:14px;line-height:1.5;color:#0f172a;"><div>${safeBody}</div>${pixelTag}</body></html>`;
  }

  if (/<\/body>/i.test(content)) {
    return content.replace(/<\/body>/i, `${pixelTag}</body>`);
  }
  return `${content}${pixelTag}`;
}
