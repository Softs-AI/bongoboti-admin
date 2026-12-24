import { requestAiJson } from "@/services/aiServices";
import { Attribute } from "@/services/attributeServices";
import {
  SEO_RULES,
  SeoFieldKind,
  countKeywords,
} from "@/utils/seoGuidelines";

/**
 * Generates product copy for the Add/Edit Product form with OpenAI.
 *
 * Sent through our backend (POST /admin/ai/chat, see aiServices.ts), which
 * holds the OpenAI key — it is not in this app's bundle.
 *
 * Brand, category, product type and attribute values are picked from the
 * lists we pass in; anything the model returns outside those lists is
 * dropped so the dropdowns never get an unknown value.
 *
 * Meta title, description and keywords are held to SEO_RULES (the same
 * ranges the form's SEO meters use). Models can't count characters, so
 * out-of-range values are sent back for a rewrite, then trimmed if needed.
 */

const OPENAI_MODEL = "gpt-4.1-mini";
const SEO_REWRITE_ATTEMPTS = 3;

const TITLE_RULE = SEO_RULES.title;
const DESCRIPTION_RULE = SEO_RULES.description;
const KEYWORDS_RULE = SEO_RULES.keywords;

export interface AiChoice {
  label: string;
  value: string;
}

export interface SuggestedAttribute {
  name: string;
  values: string[];
}

export interface AiProductAutofillInput {
  name: string;
  notes?: string;
  brands: AiChoice[];
  categories: AiChoice[];
  productTypes: AiChoice[];
  attributes: Attribute[];
}

export interface AiProductAutofillResult {
  details: string;
  productDescription: string;
  howToUse: string;
  brandSlug: string;
  categorySlug: string;
  productType: string;
  attributes: SuggestedAttribute[];
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  mainImageAlt: string;
  imageOneAlt: string;
  imageTwoAlt: string;
  imageThreeAlt: string;
  faqs: { question: string; answer: string }[];
}

const stringField = (description: string) => ({ type: "string", description });

const RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "details",
    "productDescription",
    "howToUse",
    "brandSlug",
    "categorySlug",
    "productType",
    "attributes",
    "metaTitle",
    "metaDescription",
    "keywords",
    "mainImageAlt",
    "imageOneAlt",
    "imageTwoAlt",
    "imageThreeAlt",
    "faqs",
  ],
  properties: {
    details: stringField(
      "Plain-text brief for product cards, 1-2 sentences, max 300 characters.",
    ),
    productDescription: stringField(
      "HTML. 3-5 short paragraphs and a benefits <ul>. Use <h3>, <p>, <ul>, <li>, <strong> only.",
    ),
    howToUse: stringField("HTML. Care instructions (washing, drying, storing) as <ol><li> steps."),
    brandSlug: stringField('A value from the brand list, or "".'),
    categorySlug: stringField('A value from the category list, or "".'),
    productType: stringField('A value from the main category list, or "".'),
    attributes: {
      type: "array",
      description: "Attributes that clearly apply, with values from the list.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "values"],
        properties: {
          name: { type: "string" },
          values: { type: "array", items: { type: "string" } },
        },
      },
    },
    metaTitle: stringField(
      `SEO title, ${TITLE_RULE.idealMin}-${TITLE_RULE.idealMax} characters including spaces. Never longer than ${TITLE_RULE.idealMax}.`,
    ),
    metaDescription: stringField(
      `SEO meta description, ${DESCRIPTION_RULE.idealMin}-${DESCRIPTION_RULE.idealMax} characters including spaces. Never longer than ${DESCRIPTION_RULE.idealMax}.`,
    ),
    keywords: stringField(
      `${KEYWORDS_RULE.idealMin}-${KEYWORDS_RULE.idealMax} comma separated search keywords.`,
    ),
    mainImageAlt: stringField("Alt text for the main product image."),
    imageOneAlt: stringField("Alt text for gallery image one."),
    imageTwoAlt: stringField("Alt text for gallery image two."),
    imageThreeAlt: stringField("Alt text for gallery image three."),
    faqs: {
      type: "array",
      description: "4-6 customer FAQs.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["question", "answer"],
        properties: {
          question: { type: "string" },
          answer: { type: "string" },
        },
      },
    },
  },
};

const formatChoices = (choices: AiChoice[]) =>
  choices.map((choice) => `- ${choice.label} => ${choice.value}`).join("\n");

const buildPrompt = (input: AiProductAutofillInput) =>
  [
    `Product name: ${input.name}`,
    input.notes?.trim() ? `Extra notes from the admin: ${input.notes.trim()}` : "",
    "",
    "Pick values only from these lists (return the value after =>):",
    `Brands:\n${formatChoices(input.brands)}`,
    `Categories:\n${formatChoices(input.categories)}`,
    `Main categories:\n${formatChoices(input.productTypes)}`,
    "Attributes and their allowed values:",
    ...input.attributes.map(
      (a) => `- ${a.name}: ${a.values.map((v) => v.name).join(", ")}`,
    ),
  ]
    .filter((line) => line !== "")
    .join("\n");

const SYSTEM_PROMPT = `You write product listings for Bongoboti, an online shop in Bangladesh.
Write accurate, customer friendly English copy. Use real, well known facts about the product when you recognise it.
Never invent certifications, maker names, awards or prices. If you are unsure about a detail, describe only what you are confident about.
Mention Bangladesh naturally in SEO fields (e.g. "price in Bangladesh") when it fits.
SEO limits are strict: the meta title must be ${TITLE_RULE.idealMin}-${TITLE_RULE.idealMax} characters and the meta description ${DESCRIPTION_RULE.idealMin}-${DESCRIPTION_RULE.idealMax} characters. Shorten long product names in the title (drop size or filler words) rather than exceeding the limit.`;

const pickOne = (value: string, choices: AiChoice[]) =>
  choices.some((choice) => choice.value === value) ? value : "";

/**
 * The product's values after the AI's picks: an attribute it named a known
 * value for is replaced, every other choice stays.
 */
export const withSuggestedValues = (
  current: string[],
  suggested: SuggestedAttribute[],
  attributes: Attribute[],
) => {
  const same = (a: string, b: string) =>
    a.trim().toLowerCase() === b.trim().toLowerCase();
  let next = current;
  for (const pick of suggested) {
    const attribute = attributes.find((a) => same(a.name, pick.name));
    if (!attribute) continue;
    const ids = attribute.values
      .filter((value) => pick.values.some((name) => same(name, value.name)))
      .map((value) => value._id);
    if (!ids.length) continue;
    const own = new Set(attribute.values.map((value) => value._id));
    next = [...next.filter((id) => !own.has(id)), ...ids];
  }
  return next;
};

const callOpenAi = <T>(
  messages: { role: "system" | "user"; content: string }[],
  schemaName: string,
  schema: object,
  temperature: number,
): Promise<T> =>
  requestAiJson<T>(messages, { schemaName, schema, temperature, model: OPENAI_MODEL });

const isInIdealRange = (kind: SeoFieldKind, value: string) => {
  const rule = SEO_RULES[kind];
  const length = value.trim().length;
  return length >= rule.idealMin && length <= rule.idealMax;
};

/** Tells the model exactly how far off a field is. */
const describeLengthFix = (kind: SeoFieldKind, value: string) => {
  const rule = SEO_RULES[kind];
  const length = value.trim().length;
  if (length > rule.idealMax) {
    return `too long — remove at least ${length - rule.idealMax} characters`;
  }
  if (length < rule.idealMin) {
    return `too short — add at least ${rule.idealMin - length} characters`;
  }
  return "already fine — return unchanged";
};

// words that read as broken when a cut leaves them at the end
const DANGLING_WORDS =
  /(\s+(in|for|at|on|of|with|and|or|to|the|a|an|price|online|buy|&|\+))+$/i;

/** Cuts at the last whole word that fits, without dangling words or punctuation. */
const trimToLength = (value: string, maxLength: number) => {
  const trimmed = value.trim();
  if (trimmed.length <= maxLength) return trimmed;
  const cut = trimmed.slice(0, maxLength + 1);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut.slice(0, maxLength))
    .replace(/[\s,;:\-–|]+$/, "")
    .replace(DANGLING_WORDS, "")
    .replace(/[\s,;:\-–|]+$/, "")
    .trim();
};

const limitKeywords = (value: string) =>
  value
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean)
    .slice(0, KEYWORDS_RULE.idealMax)
    .join(", ");

const SEO_REWRITE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["metaTitle", "metaDescription"],
  properties: {
    metaTitle: { type: "string" },
    metaDescription: { type: "string" },
  },
};

/** Sends out-of-range meta title/description back to the model with their real lengths. */
const fitSeoLengths = async (
  productName: string,
  metaTitle: string,
  metaDescription: string,
) => {
  let title = metaTitle.trim();
  let description = metaDescription.trim();

  for (let attempt = 0; attempt < SEO_REWRITE_ATTEMPTS; attempt++) {
    const titleOk = isInIdealRange("title", title);
    const descriptionOk = isInIdealRange("description", description);
    if (titleOk && descriptionOk) break;

    try {
      const rewritten = await callOpenAi<{
        metaTitle: string;
        metaDescription: string;
      }>(
        [
          {
            role: "system",
            content:
              "You rewrite SEO meta tags to exact length limits. Count every character including spaces. Keep the product name recognisable and keep the meaning.",
          },
          {
            role: "user",
            content: [
              `Product: ${productName}`,
              `Meta title — ${title.length} characters, must be ${TITLE_RULE.idealMin}-${TITLE_RULE.idealMax}, ${describeLengthFix("title", title)}: ${title}`,
              `Meta description — ${description.length} characters, must be ${DESCRIPTION_RULE.idealMin}-${DESCRIPTION_RULE.idealMax}, ${describeLengthFix("description", description)}: ${description}`,
            ].join("\n"),
          },
        ],
        "seo_rewrite",
        SEO_REWRITE_SCHEMA,
        0.3,
      );
      if (!titleOk) title = rewritten.metaTitle.trim();
      if (!descriptionOk) description = rewritten.metaDescription.trim();
    } catch (error) {
      console.log(error);
      break;
    }
  }

  return {
    metaTitle: trimToLength(title, TITLE_RULE.idealMax),
    metaDescription: trimToLength(description, DESCRIPTION_RULE.idealMax),
  };
};

export const generateProductContentWithAi = async (
  input: AiProductAutofillInput,
): Promise<AiProductAutofillResult> => {
  const result = await callOpenAi<AiProductAutofillResult>(
    [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildPrompt(input) },
    ],
    "product_content",
    RESPONSE_SCHEMA,
    0.6,
  );

  const seo = await fitSeoLengths(
    input.name,
    result.metaTitle,
    result.metaDescription,
  );

  return {
    ...result,
    ...seo,
    keywords:
      countKeywords(result.keywords) > KEYWORDS_RULE.idealMax
        ? limitKeywords(result.keywords)
        : result.keywords,
    brandSlug: pickOne(result.brandSlug, input.brands),
    categorySlug: pickOne(result.categorySlug, input.categories),
    productType: pickOne(result.productType, input.productTypes),
  };
};
