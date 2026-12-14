export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type ParsedDescription =
  | { kind: "empty" }
  | { kind: "json"; value: JsonValue }
  | { kind: "html"; value: string }
  | { kind: "text"; value: string };

const HTML_TAG_REGEX = /<\/?[a-z][\s\S]*?>/i;
export const IMAGE_URL_REGEX = /\.(png|jpe?g|gif|webp|svg|avif)(\?.*)?$/i;
export const URL_REGEX = /^(https?:\/\/|www\.)\S+$/i;

export const isPlainObject = (
  value: JsonValue
): value is { [key: string]: JsonValue } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const decodeHtmlEntities = (value: string) => {
  if (typeof document === "undefined") return value;
  const holder = document.createElement("textarea");
  holder.innerHTML = value;
  return holder.value;
};

/** Parses a JSON string, transparently unwrapping double-encoded payloads. */
const tryParseJson = (value: string): JsonValue | undefined => {
  const trimmed = value.trim();
  if (!/^[[{]/.test(trimmed)) return undefined;
  try {
    const parsed = JSON.parse(trimmed) as JsonValue;
    if (typeof parsed === "string") return tryParseJson(parsed) ?? parsed;
    return parsed;
  } catch {
    return undefined;
  }
};

/**
 * History descriptions arrive in a few different shapes depending on which
 * service wrote them: raw JSON, JSON wrapped in HTML, HTML markup, or text.
 */
export const parseDescription = (raw?: string | null): ParsedDescription => {
  if (!raw || !raw.trim()) return { kind: "empty" };
  const trimmed = raw.trim();

  const direct = tryParseJson(trimmed);
  if (direct !== undefined) return { kind: "json", value: direct };

  if (HTML_TAG_REGEX.test(trimmed)) {
    const stripped = decodeHtmlEntities(
      trimmed.replace(/<[^>]*>/g, " ")
    ).trim();
    const fromHtml = tryParseJson(stripped);
    if (fromHtml !== undefined) return { kind: "json", value: fromHtml };
    return { kind: "html", value: trimmed };
  }

  const fromEntities = tryParseJson(decodeHtmlEntities(trimmed));
  if (fromEntities !== undefined) return { kind: "json", value: fromEntities };

  return { kind: "text", value: trimmed };
};

export const formatDateTime = (value: string | number | Date) =>
  new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

/** Counts entries so the UI can label a payload without rendering it. */
export const describeShape = (value: JsonValue) => {
  if (Array.isArray(value))
    return `${value.length} ${value.length === 1 ? "item" : "items"}`;
  if (isPlainObject(value)) {
    const count = Object.keys(value).length;
    return `${count} ${count === 1 ? "field" : "fields"}`;
  }
  return "value";
};
