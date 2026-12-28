/**
 * Brand-first keyword builder for Yurekh Solutions pages.
 *
 * Every service / industry page must lead with the brand so that searches
 * like "yurekh website development" match first, then fall back to the
 * service's own keyword list. The same rule is mirrored in prerender.cjs —
 * keep both in step if you change the order.
 */

const MAX_KEYWORDS = 14;

export const brandKeywords = (
  subject: string,
  extras: string[] = [],
  noun: "services" | "solutions" = "services",
): string[] => {
  const s = subject.trim().toLowerCase();
  const lead = [
    `yurekh ${s}`,
    `yurekh solutions ${s}`,
    `${s} ${noun}`,
    `${s} company in india`,
  ];

  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of [...lead, ...extras, "yurekh solutions", "yurekh"]) {
    const k = raw.trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(k);
  }
  return out.slice(0, MAX_KEYWORDS);
};

export const brandKeywordString = (
  subject: string,
  extras: string[] = [],
  noun: "services" | "solutions" = "services",
): string => brandKeywords(subject, extras, noun).join(", ");
