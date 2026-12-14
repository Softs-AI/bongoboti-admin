import { requestAiJson } from "@/services/aiServices";
import { LANDING_ICON_KEYS } from "@/utils/landingIconOptions";

/**
 * "Create with AI" for landing pages: writes every text section of landing
 * design 8 in Bangla from the product's own data, in one request.
 *
 * Sent through our backend (POST /admin/ai/chat, see aiServices.ts), which
 * holds the OpenAI key — it is not in this app's bundle.
 *
 * It deliberately does not write customer reviews: testimonials come from the
 * product's real, approved reviews ("Import reviews" in the editor). Stats are
 * asked to stay to claims the product data supports.
 */

const OPENAI_MODEL = "gpt-4.1-mini";

export interface AiLandingInput {
  name: string;
  brand?: string;
  category?: string;
  size?: string;
  price?: number;
  discountPrice?: number;
  details?: string;
  description?: string;
  ingredients?: string;
  howToUse?: string;
  occasions?: string[];
  fabrics?: string[];
  /** Free text from the admin: offer, audience, tone, anything to stress. */
  notes?: string;
}

interface Item {
  title: string;
  description: string;
}
interface IconItem extends Item {
  icon: string;
}

export interface AiLandingResult {
  title: string;
  punchLine: string;
  heroBadge: string;
  heroDescription: string;
  ratingText: string;
  ctaLabel: string;
  announcements: string[];
  stats: { icon: string; value: string; label: string }[];
  problemsTitle: string;
  problemsSubtitle: string;
  problems: Item[];
  benefitsTitle: string;
  benefitsSubtitle: string;
  benefits: IconItem[];
  ingredientsTitle: string;
  ingredientsSubtitle: string;
  ingredients: Item[];
  beforeAfterTitle: string;
  beforeAfterSubtitle: string;
  testimonialsTitle: string;
  testimonialsSubtitle: string;
  showcaseSubtitle: string;
  guaranteeTitle: string;
  guaranteeText: string;
  faqTitle: string;
  faqs: { question: string; answer: string }[];
  orderTitle: string;
  orderSubtitle: string;
  addOnTitle: string;
}

const str = { type: "string" } as const;
const item = {
  type: "object",
  additionalProperties: false,
  required: ["title", "description"],
  properties: { title: str, description: str },
} as const;
const iconItem = {
  type: "object",
  additionalProperties: false,
  required: ["icon", "title", "description"],
  properties: {
    icon: { type: "string", enum: LANDING_ICON_KEYS },
    title: str,
    description: str,
  },
} as const;

const STRING_KEYS = [
  "title",
  "punchLine",
  "heroBadge",
  "heroDescription",
  "ratingText",
  "ctaLabel",
  "problemsTitle",
  "problemsSubtitle",
  "benefitsTitle",
  "benefitsSubtitle",
  "ingredientsTitle",
  "ingredientsSubtitle",
  "beforeAfterTitle",
  "beforeAfterSubtitle",
  "testimonialsTitle",
  "testimonialsSubtitle",
  "showcaseSubtitle",
  "guaranteeTitle",
  "guaranteeText",
  "faqTitle",
  "orderTitle",
  "orderSubtitle",
  "addOnTitle",
] as const;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    ...STRING_KEYS,
    "announcements",
    "stats",
    "problems",
    "benefits",
    "ingredients",
    "faqs",
  ],
  properties: {
    ...Object.fromEntries(STRING_KEYS.map((key) => [key, str])),
    announcements: { type: "array", items: str },
    stats: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["icon", "value", "label"],
        properties: {
          icon: { type: "string", enum: LANDING_ICON_KEYS },
          value: str,
          label: str,
        },
      },
    },
    problems: { type: "array", items: item },
    benefits: { type: "array", items: iconItem },
    ingredients: { type: "array", items: item },
    faqs: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["question", "answer"],
        properties: { question: str, answer: str },
      },
    },
  },
};

const SYSTEM_PROMPT = `You write high-converting, honest product landing pages for Bongoboti, a Bangladeshi online shop selling authentic Dhakai Jamdani, Tangail and Benarasi sarees. Customers arrive from Facebook ads on their phones.

Write everything in natural, warm Bangla (Bengali script) that a Bangladeshi woman would use. Keep brand names, product names and fabric names in English where that is how people know them (e.g. "Jamdani", "Katan"). Short sentences. No emojis.

Rules:
- Base every claim on the product information given. Do not invent ingredients, certifications, clinical results, awards or numbers.
- stats: exactly 4. Only use facts you can stand behind from the data, such as "১০০%" + "অরিজিনাল হ্যান্ডলুম", the size, the main fabric, "ক্যাশ অন" + "ডেলিভারি". Never invent customer counts or sales figures.
- problems: exactly 4 reasons a buyer needs this saree (occasion, comfort, look, value), each a short title + one-line description.
- benefits: exactly 4 ways the product works, each with an icon key.
- ingredients: exactly 4 key fabric or weave details actually true of the product, each with what it adds. If fewer are known, use the ones known.
- faqs: exactly 5 common buyer questions with honest answers (authenticity, colour and fabric, occasion, care instructions, delivery/payment — cash on delivery is available).
- announcements: exactly 3 short trust lines for a top bar.
- title: the product's name as customers would search it. punchLine: one benefit-led line. heroBadge: 2–4 words. ctaLabel: an order button label like "এখনই অর্ডার করুন".
- guaranteeText: say the product is 100% authentic; only promise refunds if the notes say so.
- The admin's notes take priority on tone, offer and emphasis.`;

const stripHtml = (value?: string) =>
  (value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 2500);

export const generateLandingPageWithAi = async (
  input: AiLandingInput,
): Promise<AiLandingResult> => {
  const productInfo = [
    `Product: ${input.name}`,
    input.brand && `Brand: ${input.brand}`,
    input.category && `Category: ${input.category}`,
    input.size && `Size: ${input.size}`,
    input.price &&
      `Price: ৳${input.discountPrice || input.price}${
        input.discountPrice && input.discountPrice < input.price
          ? ` (regular ৳${input.price})`
          : ""
      }`,
    input.occasions?.length && `Occasions: ${input.occasions.join(", ")}`,
    input.fabrics?.length &&
      `Fabrics: ${input.fabrics.join(", ")}`,
    input.details && `Details: ${stripHtml(input.details)}`,
    input.description && `Description: ${stripHtml(input.description)}`,
    input.ingredients && `Fabric & weave details: ${stripHtml(input.ingredients)}`,
    input.howToUse && `Care instructions: ${stripHtml(input.howToUse)}`,
    input.notes?.trim() && `Admin notes: ${input.notes.trim()}`,
  ]
    .filter(Boolean)
    .join("\n");

  return requestAiJson<AiLandingResult>(
    [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: productInfo },
    ],
    { schemaName: "landing_page", schema: SCHEMA, temperature: 0.7, model: OPENAI_MODEL },
  );
};
