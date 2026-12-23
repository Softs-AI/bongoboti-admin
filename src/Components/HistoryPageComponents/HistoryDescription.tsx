import { ReactNode, useMemo, useState } from "react";
import { Button } from "@/Components/ui";
import {
  describeShape,
  IMAGE_URL_REGEX,
  isPlainObject,
  JsonValue,
  parseDescription,
  URL_REGEX,
} from "./historyDescriptionUtils";

/* -------------------------------------------------------------------------- */
/*                            json syntax renderer                            */
/* -------------------------------------------------------------------------- */

type CodeLine = { indent: number; content: ReactNode };

const Punctuation = ({ children }: { children: ReactNode }) => (
  <span className="text-gray-500">{children}</span>
);

const PrimitiveToken = ({ value }: { value: JsonValue }) => {
  if (value === null) return <span className="text-gray-500">null</span>;

  if (typeof value === "boolean")
    return <span className="text-gray-900">{String(value)}</span>;

  if (typeof value === "number")
    return <span className="text-gray-900 tabular-nums">{value}</span>;

  const text = String(value);
  const isLink = URL_REGEX.test(text);

  return (
    <span className="break-all text-gray-900">
      "
      {isLink ? (
        <a
          href={text.startsWith("http") ? text : `https://${text}`}
          target="_blank"
          rel="noreferrer"
          className="text-brand-600 underline decoration-brand-300 underline-offset-2 hover:text-brand-700"
          title={IMAGE_URL_REGEX.test(text) ? "Open image" : "Open link"}
        >
          {text}
        </a>
      ) : (
        text
      )}
      "
    </span>
  );
};

const KeyToken = ({ name }: { name: string }) => (
  <>
    <span className="text-gray-500">"{name}"</span>
    <Punctuation>: </Punctuation>
  </>
);

/** Flattens a JSON value into printable, syntax-highlighted lines. */
const buildLines = (
  value: JsonValue,
  indent: number,
  keyName: string | undefined,
  hasComma: boolean,
  lines: CodeLine[]
) => {
  const keyNode = keyName === undefined ? null : <KeyToken name={keyName} />;
  const comma = hasComma ? <Punctuation>,</Punctuation> : null;

  if (Array.isArray(value)) {
    if (!value.length) {
      lines.push({
        indent,
        content: (
          <>
            {keyNode}
            <Punctuation>[]</Punctuation>
            {comma}
          </>
        ),
      });
      return;
    }
    lines.push({
      indent,
      content: (
        <>
          {keyNode}
          <Punctuation>[</Punctuation>
        </>
      ),
    });
    value.forEach((item, index) =>
      buildLines(item, indent + 1, undefined, index < value.length - 1, lines)
    );
    lines.push({
      indent,
      content: (
        <>
          <Punctuation>]</Punctuation>
          {comma}
        </>
      ),
    });
    return;
  }

  if (isPlainObject(value)) {
    const entries = Object.entries(value);
    if (!entries.length) {
      lines.push({
        indent,
        content: (
          <>
            {keyNode}
            <Punctuation>{"{}"}</Punctuation>
            {comma}
          </>
        ),
      });
      return;
    }
    lines.push({
      indent,
      content: (
        <>
          {keyNode}
          <Punctuation>{"{"}</Punctuation>
        </>
      ),
    });
    entries.forEach(([entryKey, entryValue], index) =>
      buildLines(
        entryValue,
        indent + 1,
        entryKey,
        index < entries.length - 1,
        lines
      )
    );
    lines.push({
      indent,
      content: (
        <>
          <Punctuation>{"}"}</Punctuation>
          {comma}
        </>
      ),
    });
    return;
  }

  lines.push({
    indent,
    content: (
      <>
        {keyNode}
        <PrimitiveToken value={value} />
        {comma}
      </>
    ),
  });
};

const COLLAPSED_LINE_COUNT = 8;

const JsonViewer = ({ value }: { value: JsonValue }) => {
  const lines = useMemo(() => {
    const collected: CodeLine[] = [];
    buildLines(value, 0, undefined, false, collected);
    return collected;
  }, [value]);

  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const isCollapsible = lines.length > COLLAPSED_LINE_COUNT;
  const visibleLines =
    isCollapsible && !expanded ? lines.slice(0, COLLAPSED_LINE_COUNT) : lines;

  const handleCopy = () => {
    navigator.clipboard
      ?.writeText(JSON.stringify(value, null, 2))
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => setCopied(false));
  };

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-md border border-line">
      <div className="flex items-center justify-between py-1 pr-1 pl-3">
        <span className="text-xs text-gray-500">{describeShape(value)}</span>
        <Button size="sm" variant="ghost" onClick={handleCopy} className="h-6">
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>

      <div className="max-h-80 overflow-auto px-3 pb-2 font-mono text-xs leading-5">
        {visibleLines.map((line, index) => (
          <div
            key={index}
            className="whitespace-pre-wrap"
            style={{ paddingLeft: `${line.indent * 14}px` }}
          >
            {line.content}
          </div>
        ))}
      </div>

      {isCollapsible ? (
        <button
          type="button"
          onClick={() => setExpanded((previous) => !previous)}
          aria-expanded={expanded}
          className="w-full border-t border-line py-1.5 text-xs font-medium text-brand-600 transition-colors hover:bg-gray-50 focus-visible:-outline-offset-2"
        >
          {expanded ? "Show less" : `Show all ${lines.length} lines`}
        </button>
      ) : null}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                              public component                              */
/* -------------------------------------------------------------------------- */

const HistoryDescription = ({ descriptions }: { descriptions?: string }) => {
  const parsed = useMemo(() => parseDescription(descriptions), [descriptions]);

  if (parsed.kind === "empty") {
    return <span className="text-sm text-gray-500">No content</span>;
  }

  if (parsed.kind === "json") return <JsonViewer value={parsed.value} />;

  if (parsed.kind === "html") {
    return (
      <div
        className="max-w-2xl text-sm break-words text-gray-600 [&_a]:text-brand-600 [&_a]:underline [&_li]:my-0.5 [&_p]:m-0 [&_ul]:mt-1 [&_ul]:list-disc [&_ul]:pl-4"
        dangerouslySetInnerHTML={{ __html: parsed.value }}
      />
    );
  }

  return (
    <p className="max-w-2xl text-sm break-words whitespace-pre-wrap text-gray-600">
      {parsed.value}
    </p>
  );
};

export default HistoryDescription;
