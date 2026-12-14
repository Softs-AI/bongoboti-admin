/**
 * Length guidance for SEO meta fields.
 *
 * The numbers are the widely used search-result limits: Google renders roughly
 * 580px of title (~60 characters) and ~160 characters of description on
 * desktop, truncating the rest. Keywords are counted as comma separated terms
 * — search engines ignore the tag, but stuffing it still looks bad to anyone
 * auditing the page.
 */

export type SeoFieldKind = "title" | "description" | "keywords" | "alt";

export type SeoVerdict = "empty" | "short" | "good" | "long" | "over";

export interface SeoRule {
  label: string;
  /** Below this the field reads as thin. */
  min: number;
  /** Start of the ideal band. */
  idealMin: number;
  /** End of the ideal band — search results truncate past here. */
  idealMax: number;
  /** Hard ceiling used for the progress bar. */
  max: number;
  unit: "characters" | "keywords";
  hint: string;
}

export const SEO_RULES: Record<SeoFieldKind, SeoRule> = {
  title: {
    label: "Meta title",
    min: 30,
    idealMin: 50,
    idealMax: 60,
    max: 70,
    unit: "characters",
    hint: "Aim for 50–60 characters so Google shows the full title.",
  },
  description: {
    label: "Meta description",
    min: 70,
    idealMin: 120,
    idealMax: 160,
    max: 180,
    unit: "characters",
    hint: "Aim for 120–160 characters; longer text gets cut off in results.",
  },
  keywords: {
    label: "Keywords",
    min: 3,
    idealMin: 5,
    idealMax: 10,
    max: 15,
    unit: "keywords",
    hint: "5–10 focused keywords, comma separated. More reads as stuffing.",
  },
  alt: {
    label: "Image alt",
    min: 5,
    idealMin: 20,
    idealMax: 125,
    max: 140,
    unit: "characters",
    hint: "Describe the image in a short sentence, up to 125 characters.",
  },
};

/** Comma separated terms, ignoring blanks and stray separators. */
export const countKeywords = (value: string) =>
  value
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean).length;

export const measureSeoField = (kind: SeoFieldKind, value: string) => {
  const rule = SEO_RULES[kind];
  const trimmed = (value ?? "").trim();
  const count =
    rule.unit === "keywords" ? countKeywords(trimmed) : trimmed.length;
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;

  let verdict: SeoVerdict;
  if (!count) verdict = "empty";
  else if (count < rule.min) verdict = "short";
  else if (count < rule.idealMin) verdict = "short";
  else if (count <= rule.idealMax) verdict = "good";
  else if (count <= rule.max) verdict = "long";
  else verdict = "over";

  // Short label for the compact meter; `hint` carries the full guidance.
  const label =
    verdict === "empty"
      ? "Not set"
      : verdict === "short"
        ? count < rule.min
          ? "Too short"
          : "A bit short"
        : verdict === "good"
          ? "Good"
          : verdict === "long"
            ? "A bit long"
            : "Too long";

  return {
    rule,
    count,
    words,
    verdict,
    label,
    /** 0-100 fill for the meter, clamped at the hard ceiling. */
    percent: Math.min((count / rule.max) * 100, 100),
  };
};
