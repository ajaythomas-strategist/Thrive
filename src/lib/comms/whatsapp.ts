export function normaliseWhatsAppNumber(rawPhone: string | null | undefined): string | null {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/[^\d]/g, "");
  // Default +91 (India) for 10-digit local mobile numbers
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length >= 11 && digits.length <= 15) {
    return digits;
  }
  return null;
}

export function buildWhatsAppClickToChatUrl(
  rawPhone: string | null | undefined,
  message: string
): { url: string; normalisedNumber: string } | null {
  const num = normaliseWhatsAppNumber(rawPhone);
  if (!num) return null;
  const encoded = encodeURIComponent(message.trim());
  return {
    normalisedNumber: num,
    url: `https://wa.me/${num}${encoded ? `?text=${encoded}` : ""}`,
  };
}
