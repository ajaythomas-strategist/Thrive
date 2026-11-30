export const EMAIL_IMAGE_MAX_BYTES = 2 * 1024 * 1024; // 2 MB
export const POSTER_IMAGE_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

export function validateImageUpload(input: {
  mimeType: string;
  sizeBytes: number;
  purpose: "email" | "poster";
}): { ok: boolean; error?: string } {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(input.mimeType)) {
    return { ok: false, error: "Unsupported image MIME type." };
  }
  const maxBytes = input.purpose === "email" ? EMAIL_IMAGE_MAX_BYTES : POSTER_IMAGE_MAX_BYTES;
  if (input.sizeBytes <= 0 || input.sizeBytes > maxBytes) {
    return {
      ok: false,
      error: `Image exceeds ${input.purpose === "email" ? "2 MB" : "5 MB"} limit.`,
    };
  }
  return { ok: true };
}
