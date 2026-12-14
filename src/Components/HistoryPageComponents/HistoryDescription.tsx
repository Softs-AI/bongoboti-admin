import { ReactNode, useMemo, useState } from "react";
import { FiCheck, FiChevronDown, FiChevronUp, FiCopy } from "react-icons/fi";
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
  <span className="text-slate-400">{children}</span>
);

const PrimitiveToken = ({ value }: { value: JsonValue }) => {
  if (value === null) return <span className="text-slate-400 italic">null</span>;

  if (typeof value === "boolean")
    return <span className="font-medium text-violet-600">{String(value)}</span>;

  if (typeof value === "number")
    return <span className="text-blue-600">{value}</span>;

  const text = String(value);
  const isLink = URL_REGEX.test(text);

  return (
    <span className="break-all text-emerald-700">
      "
      {isLink ? (
        <a
          href={text.startsWith("http") ? text : `https://${text}`}
          target="_blank"
          rel="noreferrer"
          className="underline decoration-emerald-300 underline-offset-2 hover:text-emerald-800"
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
    <span className="font-medium text-[#850f2c]">"{name}"</span>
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
    <div className="w-full max-w-[560px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-2.5 py-1.5">
        <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          JSON
          <span className="font-normal tracking-normal text-slate-400 normal-case">
            · {describeShape(value)}
          </span>
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-700"
          title="Copy JSON"
        >
          {copied ? (
            <>
              <FiCheck className="text-emerald-600" /> Copied
            </>
          ) : (
            <>
              <FiCopy /> Copy
            </>
          )}
        </button>
      </div>

      <div className="relative">
        <div className="max-h-80 overflow-auto px-1 py-1.5 font-mono text-[11.5px] leading-[1.6]">
          {visibleLines.map((line, index) => (
            <div
              key={index}
              className="flex gap-2 rounded px-1 hover:bg-[#8a1538]/[0.06]"
            >
              <span className="w-5 shrink-0 text-right text-[10px] text-slate-300 select-none">
                {index + 1}
              </span>
              <span
                className="min-w-0 whitespace-pre-wrap"
                style={{ paddingLeft: `${line.indent * 14}px` }}
              >
                {line.content}
              </span>
            </div>
          ))}
        </div>

        {isCollapsible && !expanded ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent" />
        ) : null}
      </div>

      {isCollapsible ? (
        <button
          type="button"
          onClick={() => setExpanded((previous) => !previous)}
          className="flex w-full cursor-pointer items-center justify-center gap-1 border-t border-slate-100 bg-slate-50/60 py-1 text-[11px] font-medium text-[#8a1538] transition hover:bg-slate-100"
        >
          {expanded ? (
            <>
              <FiChevronUp /> Collapse
            </>
          ) : (
            <>
              <FiChevronDown /> Show all {lines.length} lines
            </>
          )}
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
    return <span className="text-xs text-slate-400 italic">No content</span>;
  }

  if (parsed.kind === "json") return <JsonViewer value={parsed.value} />;

  if (parsed.kind === "html") {
    return (
      <div
        className="max-w-[560px] text-xs break-words text-gray-700 [&_a]:text-[#8a1538] [&_a]:underline [&_li]:my-0.5 [&_p]:m-0 [&_ul]:mt-1 [&_ul]:list-disc [&_ul]:pl-4"
        dangerouslySetInnerHTML={{ __html: parsed.value }}
      />
    );
  }

  return (
    <p className="max-w-[560px] text-xs break-words whitespace-pre-wrap text-gray-700">
      {parsed.value}
    </p>
  );
};

export default HistoryDescription;
