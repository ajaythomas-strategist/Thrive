import { describe, expect, it } from "vitest";
import {
  buildClickTrackingUrl,
  buildOpenTrackingPixelUrl,
  injectTrackingPixelHtml,
  isValidTrackingId,
  TRANSPARENT_GIF_BYTES,
} from "@/lib/comms/tracking";

describe("Email Open & Click Tracking", () => {
  const validId = "11111111-1111-4111-8111-111111111111";

  it("validates UUID tracking IDs and builds open/click URLs", () => {
    expect(isValidTrackingId(validId)).toBe(true);
    expect(isValidTrackingId("not-a-uuid")).toBe(false);
    expect(buildOpenTrackingPixelUrl("https://thrive-sand.vercel.app/", validId)).toBe(
      `https://thrive-sand.vercel.app/api/public/track/open/${validId}`
    );
    expect(
      buildClickTrackingUrl("https://thrive-sand.vercel.app", validId, "https://kvjanalytics.com")
    ).toBe(
      `https://thrive-sand.vercel.app/api/public/track/click/${validId}?url=https%3A%2F%2Fkvjanalytics.com`
    );
  });

  it("injects 1x1 tracking pixel into HTML and escapes plain text safely", () => {
    const htmlOut = injectTrackingPixelHtml(
      "<html><body><p>Hello</p></body></html>",
      "https://thrive-sand.vercel.app",
      validId,
      false
    );
    expect(htmlOut).toContain(`/api/public/track/open/${validId}`);
    expect(htmlOut).toContain("</body>");

    const plainOut = injectTrackingPixelHtml(
      "Hi <script>alert(1)</script>\nRegards",
      "https://thrive-sand.vercel.app",
      validId,
      true
    );
    expect(plainOut).not.toContain("<script>");
    expect(plainOut).toContain("&lt;script&gt;");
    expect(plainOut).toContain("<br/>");
    expect(plainOut).toContain(`/api/public/track/open/${validId}`);
  });

  it("provides valid 1x1 GIF binary header", () => {
    expect(TRANSPARENT_GIF_BYTES.subarray(0, 6).toString("ascii")).toBe("GIF89a");
  });
});
