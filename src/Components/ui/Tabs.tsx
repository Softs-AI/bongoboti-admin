import { formatNumber } from "./format";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";

export interface TabOption<T extends string> {
  value: T;
  label: ReactNode;
  count?: number;
}

interface Props<T extends string> {
  value: T;
  options: TabOption<T>[];
  onChange: (value: T) => void;
  /** Accessible name for the group. */
  label: string;
  className?: string;
}

/** Which edges have more tabs behind them, so only those fade. */
const useOverflowEdges = (dependency: number) => {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const element = ref.current;
    if (!element) return;
    const left = element.scrollLeft > 2;
    const right =
      element.scrollLeft + element.clientWidth < element.scrollWidth - 2;
    setEdges((previous) =>
      previous.left === left && previous.right === right
        ? previous
        : { left, right },
    );
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [measure, dependency]);

  return { ref, edges, measure };
};

/** Underlined tabs: switch between views of a page or filter a list by state. */
export const Tabs = <T extends string>({
  value,
  options,
  onChange,
  label,
  className = "",
}: Props<T>) => {
  const { ref, edges, measure } = useOverflowEdges(options.length);

  // Keep the chosen tab in view without moving the page itself.
  useEffect(() => {
    const scroller = ref.current;
    const active = scroller?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!scroller || !active) return;
    const start = active.offsetLeft - 32;
    const end = active.offsetLeft + active.offsetWidth + 32;
    if (start < scroller.scrollLeft) scroller.scrollLeft = start;
    else if (end > scroller.scrollLeft + scroller.clientWidth)
      scroller.scrollLeft = end - scroller.clientWidth;
  }, [ref, value, options.length]);

  return (
    <div className={`min-w-0 shrink-0 border-b border-line ${className}`}>
      <div
        ref={ref}
        role="group"
        aria-label={label}
        onScroll={measure}
        className={`relative -mb-px flex [scrollbar-width:none] gap-6 overflow-x-auto overflow-y-hidden ${
          edges.left ? "mask-l-from-[calc(100%-32px)]" : ""
        } ${edges.right ? "mask-r-from-[calc(100%-32px)]" : ""}`}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`relative flex h-10 shrink-0 items-center gap-2 text-ui font-medium whitespace-nowrap transition-colors duration-150 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:transition-colors after:duration-150 focus-visible:rounded-sm focus-visible:-outline-offset-2 ${
                active
                  ? "text-gray-900 after:bg-brand-600"
                  : "text-gray-500 hover:text-gray-900 hover:after:bg-gray-300"
              }`}
            >
              {option.label}
              {option.count !== undefined ? (
                <span className="font-normal text-gray-500 tabular-nums">
                  {formatNumber(option.count)}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/** Compact toggle for two to four modes of the same panel. */
export const Segmented = <T extends string>({
  value,
  options,
  onChange,
  label,
  className = "",
}: Props<T>) => (
  <div
    role="group"
    aria-label={label}
    className={`inline-flex h-(--control-sm) max-w-full shrink-0 items-stretch rounded-md bg-gray-200/60 p-0.5 ${className}`}
  >
    {options.map((option) => {
      const active = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(option.value)}
          className={`inline-flex min-w-0 flex-auto items-center justify-center gap-1.5 rounded-sm px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
            active
              ? "bg-white text-gray-900 shadow-control"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          {option.label}
          {option.count !== undefined ? (
            <span className="font-normal text-gray-500 tabular-nums">
              {formatNumber(option.count)}
            </span>
          ) : null}
        </button>
      );
    })}
  </div>
);
