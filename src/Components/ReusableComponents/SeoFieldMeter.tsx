import { SeoFieldKind, measureSeoField } from "@/utils/seoGuidelines";

const VERDICT_STYLES = {
  empty: { bar: "bg-gray-200", text: "text-gray-500" },
  short: { bar: "bg-amber-500", text: "text-amber-800" },
  good: { bar: "bg-emerald-500", text: "text-emerald-700" },
  long: { bar: "bg-amber-500", text: "text-amber-800" },
  over: { bar: "bg-red-500", text: "text-red-700" },
};

/**
 * One compact line of length feedback under an SEO field: a hairline fill bar,
 * the count against the ideal range, and a one-word verdict. The full
 * guidance sits in the tooltip so the form stays quiet.
 */
const SeoFieldMeter = ({
  kind,
  value,
  showWordCount,
  className = "mt-1.5",
}: {
  kind: SeoFieldKind;
  value?: string;
  showWordCount?: boolean;
  /** Space above; empty when it is the helper of a field. */
  className?: string;
}) => {
  const { rule, count, words, verdict, label, percent } = measureSeoField(
    kind,
    value ?? ""
  );
  const style = VERDICT_STYLES[verdict];

  return (
    <div className={`flex items-center gap-2 ${className}`} title={rule.hint}>
      <span className="h-1 flex-1 overflow-hidden rounded-full bg-gray-100">
        <span
          className={`block h-full rounded-full transition-[width] duration-150 ${style.bar}`}
          style={{ width: `${percent}%` }}
        />
      </span>

      <span className="shrink-0 text-xs whitespace-nowrap text-gray-500 tabular-nums">
        {count}/{rule.idealMax}
        {showWordCount && count ? ` · ${words}w` : ""}
      </span>

      <span
        className={`min-w-14 shrink-0 text-right text-xs font-medium ${style.text}`}
      >
        {label}
      </span>
    </div>
  );
};

export default SeoFieldMeter;
