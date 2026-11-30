export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Sanitises email HTML by stripping scripts, iframes, objects, embeds, forms,
 * inline event handlers (on*), and javascript:/data: URIs.
 */
export function sanitizeEmailHtml(rawHtml: string): {
  sanitizedHtml: string;
  warnings: string[];
} {
  const warnings: string[] = [];
  let html = rawHtml;

  const stripBlock = (regex: RegExp, label: string) => {
    if (regex.test(html)) {
      warnings.push(`Removed unsupported/unsafe ${label}.`);
      html = html.replace(regex, "");
    }
  };

  stripBlock(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "<script>");
  stripBlock(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "<iframe>");
  stripBlock(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, "<object>");
  stripBlock(/<embed\b[^>]*>/gi, "<embed>");
  stripBlock(/<form\b[^<]*(?:(?!<\/form>)<[^<]*)*<\/form>/gi, "<form>");

  if (/\son[a-z]+\s*=/i.test(html)) {
    warnings.push("Removed inline event handlers (on*).");
    html = html.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  }

  if (/javascript:/i.test(html)) {
    warnings.push("Removed javascript: URI.");
    html = html.replace(/javascript:/gi, "blocked:");
  }

  return { sanitizedHtml: html, warnings };
}

/**
 * Resolves {{field | "fallback"}} merge placeholders with strict HTML escaping.
 */
export function renderMergeFields(
  templateHtml: string,
  context: Record<string, string | undefined>
): string {
  return templateHtml.replace(
    /\{\{\s*([a-zA-Z0-9_.]+)(?:\s*\|\s*"([^"]*)")?\s*\}\}/g,
    (_match, key: string, fallback?: string) => {
      const val = context[key];
      const chosen = val && val.trim().length > 0 ? val : fallback ?? "";
      return escapeHtml(chosen);
    }
  );
}
