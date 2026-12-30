import { Fragment, type ReactNode } from "react";

/**
 * Lays out an assistant reply: paragraphs, numbered steps, bullet lists,
 * headings, **bold** and `code`. Everything is built as React elements from
 * plain strings (no HTML, no dangerouslySetInnerHTML), so text the model
 * echoes from shop data can never inject markup.
 */

type Block =
  | { type: "p"; lines: string[] }
  | { type: "h"; text: string }
  /** `start`: text between two steps splits a list, and the second part counts on. */
  | { type: "ol"; start: number; items: string[] }
  | { type: "ul"; items: string[] };

const HEADING = /^#{1,6}[ \t]+(.+)$/;
// "1. ", "2) ", Bangla digits "১. "
const ORDERED = /^[ \t]*(\d{1,2}|[০-৯]{1,2})[.)][ \t]+(.+)$/;
const toNumber = (digits: string) => Number(digits.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))));
const BULLET = /^[ \t]*[-*•][ \t]+(.+)$/;

const toBlocks = (text: string): Block[] => {
  const blocks: Block[] = [];
  let current: Block | null = null;
  const flush = () => {
    if (current) blocks.push(current);
    current = null;
  };

  for (const raw of String(text ?? "").replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flush();
      continue;
    }
    const heading = HEADING.exec(line);
    const ordered = ORDERED.exec(line);
    const bullet = ordered ? null : BULLET.exec(line);

    if (heading) {
      flush();
      blocks.push({ type: "h", text: heading[1] });
    } else if (ordered) {
      if (current?.type !== "ol") {
        flush();
        current = { type: "ol", start: toNumber(ordered[1]), items: [] };
      }
      current.items.push(ordered[2]);
    } else if (bullet) {
      if (current?.type !== "ul") {
        flush();
        current = { type: "ul", items: [] };
      }
      current.items.push(bullet[1]);
    } else if (
      (current?.type === "ol" || current?.type === "ul") &&
      /^[ \t]+\S/.test(raw)
    ) {
      // An indented line continues the list item above it.
      current.items[current.items.length - 1] += `\n${line.trim()}`;
    } else {
      if (current?.type !== "p") {
        flush();
        current = { type: "p", lines: [] };
      }
      current.lines.push(line);
    }
  }
  flush();
  return blocks;
};

// The last part finds the figures of an answer: money, percents and counts.
const FIGURE =
  "৳\\s?[\\d০-৯](?:[\\d০-৯,.]*[\\d০-৯])?|[\\d০-৯](?:[\\d০-৯,.]*[\\d০-৯])?(?:%|(?=\\s?(?:টি|টা|জন)))";
const INLINE = new RegExp(`(\\*\\*[^*\\n]+?\\*\\*|\`[^\`\\n]+\`|${FIGURE})`, "g");
const IS_FIGURE = new RegExp(`^(?:${FIGURE.replace("(?=\\s?(?:টি|টা|জন))", "")})$`);

const inline = (text: string): ReactNode =>
  text.split(INLINE).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-gray-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <span
          key={index}
          className="rounded bg-gray-100 px-1 py-px font-mono text-xs text-gray-800"
        >
          {part.slice(1, -1)}
        </span>
      );
    }
    // Split parts alternate: the odd ones are what the pattern matched.
    if (index % 2 === 1 && IS_FIGURE.test(part)) {
      return (
        <span key={index} className="font-semibold whitespace-nowrap text-gray-900">
          {part}
        </span>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });

export default function AssistantReplyText({ text }: { text: string }) {
  const blocks = toBlocks(text);

  return (
    <div className="space-y-2.5 break-words">
      {blocks.map((block, blockIndex) => {
        if (block.type === "h") {
          return (
            <p key={blockIndex} className="text-sm font-semibold text-gray-900">
              {inline(block.text)}
            </p>
          );
        }
        if (block.type === "p") {
          return (
            <p
              key={blockIndex}
              className={`whitespace-pre-wrap ${blockIndex === 0 ? "text-gray-800" : "text-gray-700"}`}
            >
              {inline(block.lines.join("\n"))}
            </p>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={blockIndex} className="m-0 list-none space-y-2 p-0">
              {block.items.map((item, index) => (
                <li
                  key={index}
                  className="mb-0 flex items-start gap-2.5"
                >
                  <span
                    aria-hidden
                    className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-gray-100 text-xs font-medium text-gray-700 tabular-nums"
                  >
                    {block.start + index}
                  </span>
                  <span className="sr-only">Step {block.start + index}: </span>
                  <span className="min-w-0 flex-1 whitespace-pre-wrap">
                    {inline(item)}
                  </span>
                </li>
              ))}
            </ol>
          );
        }
        return (
          <ul key={blockIndex} className="m-0 list-none space-y-1.5 p-0">
            {block.items.map((item, index) => (
              <li
                key={index}
                className="mb-0 flex items-start gap-2.5"
              >
                <span
                  aria-hidden
                  className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-gray-400"
                />
                <span className="min-w-0 flex-1 whitespace-pre-wrap">
                  {inline(item)}
                </span>
              </li>
            ))}
          </ul>
        );
      })}
    </div>
  );
}
