import { SeoFieldKind, measureSeoField } from "@/utils/seoGuidelines";

const VERDICT_STYLES = {
  empty: { bar: "bg-gray-200", text: "text-gray-400" },
  short: { bar: "bg-amber-400", text: "text-amber-600" },
  good: { bar: "bg-emerald-500", text: "text-emerald-600" },
  long: { bar: "bg-amber-400", text: "text-amber-600" },
  over: { bar: "bg-rose-500", text: "text-rose-600" },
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
}: {
  kind: SeoFieldKind;
  value?: string;
  showWordCount?: boolean;
}) => {
  const { rule, count, words, verdict, label, percent } = measureSeoField(
    kind,
    value ?? ""
  );
  const style = VERDICT_STYLES[verdict];

  return (
    <div className="mt-1 flex items-center gap-2" title={rule.hint}>
      <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-gray-100">
        <span
          className={`block h-full rounded-full transition-all duration-300 ${style.bar}`}
          style={{ width: `${percent}%` }}
        />
      </span>

      <span className="shrink-0 text-[10px] whitespace-nowrap text-gray-400">
        {count}/{rule.idealMax}
        {showWordCount && count ? ` · ${words}w` : ""}
      </span>

      <span
        className={`w-14 shrink-0 text-right text-[10px] font-medium ${style.text}`}
      >
        {label}
      </span>
    </div>
  );
};

export default SeoFieldMeter;
