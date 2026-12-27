/**
 * The details are saved as one text, which the AI reads whole. In the form it is
 * split by headings, so staff answer one question at a time.
 */
export const TOPICS = [
  {
    key: "fabric",
    label: "Fabric and purity",
    question: "What is it made of? Is it pure?",
    placeholder: "Cotton body with a silk border, handwoven in Tangail",
  },
  {
    key: "care",
    label: "Washing and colour",
    question: "Does the colour run? How is it washed?",
    placeholder: "The colour does not run. Dry wash the first time, then cold water by hand",
  },
  {
    key: "size",
    label: "Size, weight and blouse piece",
    question: "How long is it? Is there a blouse piece?",
    placeholder: "12 hands long, about 600 grams, with a running blouse piece",
  },
  {
    key: "wear",
    label: "Occasion and comfort",
    question: "When is it worn? Is it comfortable all day?",
    placeholder: "Light enough for a whole day; good for a gaye holud or the office",
  },
  {
    key: "value",
    label: "Why it is worth the price",
    question: "Why does it cost this much?",
    placeholder: "One weaver needs eight days for one saree",
  },
  {
    key: "other",
    label: "Anything else",
    question: "What else do customers ask?",
    placeholder: "Other colours, matching jewellery, how it differs from the photo",
  },
] as const;

export type TopicKey = (typeof TOPICS)[number]["key"];
export type TopicTexts = Record<TopicKey, string>;

const heading = (label: string) => `## ${label}`;
const KEY_BY_HEADING = new Map<string, TopicKey>(TOPICS.map(({ key, label }) => [heading(label), key]));

/** Text without one of our headings goes to "Anything else", so nothing is lost. */
export const splitTopics = (text: string): TopicTexts => {
  const lines: Record<TopicKey, string[]> = { fabric: [], care: [], size: [], wear: [], value: [], other: [] };
  let current: TopicKey = "other";
  for (const line of text.split(/\r?\n/)) {
    const next = KEY_BY_HEADING.get(line.trim());
    if (next) current = next;
    else lines[current].push(line);
  }
  return Object.fromEntries(TOPICS.map(({ key }) => [key, lines[key].join("\n").trim()])) as TopicTexts;
};

export const joinTopics = (texts: TopicTexts) =>
  TOPICS.filter(({ key }) => texts[key].trim())
    .map(({ key, label }) => `${heading(label)}\n${texts[key].trim()}`)
    .join("\n\n");
