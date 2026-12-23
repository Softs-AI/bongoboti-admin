import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { IconButton } from "../Button";
import {
  addDays,
  addMonths,
  clampDate,
  DateRange,
  formatLongDate,
  formatMonth,
  isOutside,
  parseDateValue,
  startOfMonth,
  toDateValue,
  todayValue,
} from "./dateValue";

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTHS = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat("en-GB", { month: "short" }).format(
    new Date(2000, month, 1),
  ),
);

/** Weeks of a month as day values, with gaps before the 1st and after the last. */
const weeksOf = (month: string) => {
  const first = parseDateValue(month)!;
  const year = first.getFullYear();
  const index = first.getMonth();
  const days = new Date(year, index + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array<null>(first.getDay()).fill(null),
    ...Array.from({ length: days }, (_, day) =>
      toDateValue(new Date(year, index, day + 1)),
    ),
  ];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) =>
    cells.slice(week * 7, week * 7 + 7),
  );
};

export interface CalendarProps {
  /** The chosen day, or the ends of a range (`to` empty while it is picked). */
  selected: string | DateRange;
  onSelect: (value: string) => void;
  onHover?: (value: string) => void;
  min?: string;
  max?: string;
  /** Months side by side. */
  months?: 1 | 2;
  /** Moves the focus to the active day when the calendar opens. */
  autoFocus?: boolean;
}

/**
 * Month grid behind the date fields. Arrow keys move by day and week, Home and
 * End to the ends of the week, Page Up and Page Down by month (Shift: year).
 */
export const Calendar = ({
  selected,
  onSelect,
  onHover,
  min,
  max,
  months = 1,
  autoFocus = false,
}: CalendarProps) => {
  const isRange = typeof selected !== "string";
  const from = isRange ? selected.from : selected;
  const to = isRange ? selected.to : selected;
  const today = todayValue();

  const [active, setActive] = useState(() =>
    clampDate(
      (parseDateValue(to) && to) || (parseDateValue(from) && from) || today,
      min,
      max,
    ),
  );
  const [view, setView] = useState(() => {
    const month = startOfMonth(active);
    // With two months the active one sits on the right: ranges look back.
    return months === 2 ? addMonths(month, -1) : month;
  });
  const [mode, setMode] = useState<"days" | "months">("days");
  const gridRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(autoFocus);

  const lastView = addMonths(view, months - 1);
  const isShown = (month: string) => month >= view && month <= lastView;

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current
      ?.querySelector<HTMLElement>(`[data-day="${active}"]`)
      // The panel is placed after this runs, so the page must not scroll to it.
      ?.focus({ preventScroll: true });
  }, [active, view, mode]);

  const goTo = (day: string, focus = true) => {
    const next = clampDate(day, min, max);
    const month = startOfMonth(next);
    moveFocus.current = focus;
    setActive(next);
    if (month < view) setView(month);
    else if (month > lastView) setView(addMonths(month, 1 - months));
  };

  const shiftView = (count: number) => {
    const next = addMonths(view, count);
    setView(next);
    // Keeps one day of the shown months reachable with Tab.
    const nextLast = addMonths(next, months - 1);
    if (startOfMonth(active) < next || startOfMonth(active) > nextLast)
      setActive(clampDate(next, min, max));
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const weekday = parseDateValue(active)?.getDay() ?? 0;
    const target: Record<string, () => string> = {
      ArrowLeft: () => addDays(active, -1),
      ArrowRight: () => addDays(active, 1),
      ArrowUp: () => addDays(active, -7),
      ArrowDown: () => addDays(active, 7),
      Home: () => addDays(active, -weekday),
      End: () => addDays(active, 6 - weekday),
      PageUp: () => addMonths(active, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(active, event.shiftKey ? 12 : 1),
    };
    const move = target[event.key];
    if (!move) return;
    event.preventDefault();
    goTo(move());
  };

  const step = mode === "months" ? 12 : 1;
  const beforeView = addDays(mode === "months" ? `${view.slice(0, 4)}-01-01` : view, -1);
  const afterView =
    mode === "months"
      ? `${Number(view.slice(0, 4)) + 1}-01-01`
      : addMonths(lastView, 1);
  const previous = (
    <IconButton
      label={mode === "months" ? "Previous year" : "Previous month"}
      disabled={Boolean(min && beforeView < min)}
      onClick={() => shiftView(-step)}
    >
      <FiChevronLeft aria-hidden className="size-4" />
    </IconButton>
  );
  const next = (
    <IconButton
      label={mode === "months" ? "Next year" : "Next month"}
      disabled={Boolean(max && afterView > max)}
      onClick={() => shiftView(step)}
    >
      <FiChevronRight aria-hidden className="size-4" />
    </IconButton>
  );
  const spacer = <span className="size-(--control-sm)" />;

  if (mode === "months") {
    const year = view.slice(0, 4);
    return (
      <div className="w-63">
        <div className="mb-2 flex items-center justify-between">
          {previous}
          <span aria-live="polite" className="text-ui font-semibold text-gray-900">
            {year}
          </span>
          {next}
        </div>
        <div className="grid grid-cols-3 gap-1">
          {MONTHS.map((name, index) => {
            const month = `${year}-${String(index + 1).padStart(2, "0")}-01`;
            const current = month === startOfMonth(active);
            return (
              <button
                key={name}
                type="button"
                autoFocus={index === Number(view.slice(5, 7)) - 1}
                aria-label={formatMonth(month)}
                disabled={
                  Boolean(max && month > max) ||
                  Boolean(min && addDays(addMonths(month, 1), -1) < min)
                }
                onClick={() => {
                  moveFocus.current = true;
                  setView(month);
                  setActive(clampDate(month, min, max));
                  setMode("days");
                }}
                className={`h-10 rounded-md text-ui transition-colors duration-150 disabled:cursor-not-allowed disabled:text-gray-400 ${
                  current
                    ? "bg-brand-50 font-medium text-brand-700"
                    : "text-gray-700 enabled:hover:bg-gray-100"
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={gridRef}
      className="flex gap-5"
      onMouseLeave={() => onHover?.("")}
    >
      {Array.from({ length: months }, (_, index) => {
        const month = addMonths(view, index);
        return (
          <div key={index} className="w-63">
            <div className="mb-1 flex items-center justify-between">
              {index === 0 ? previous : spacer}
              <button
                type="button"
                title="Choose a month"
                onClick={() => {
                  setView(month);
                  setMode("months");
                }}
                className="h-(--control-sm) rounded-md px-2 text-ui font-semibold text-gray-900 transition-colors duration-150 hover:bg-gray-100"
              >
                {formatMonth(month)}
              </button>
              {index === months - 1 ? next : spacer}
            </div>
            <div
              role="grid"
              aria-label={formatMonth(month)}
              onKeyDown={handleKeyDown}
            >
              <div role="row" className="grid grid-cols-7">
                {WEEKDAYS.map((day) => (
                  <span
                    key={day}
                    role="columnheader"
                    aria-label={day}
                    className="flex h-7 items-center justify-center text-xs text-gray-500"
                  >
                    {day.slice(0, 2)}
                  </span>
                ))}
              </div>
              {weeksOf(month).map((week, weekIndex) => (
                <div
                  key={weekIndex}
                  role="row"
                  className="mt-0.5 grid grid-cols-7"
                >
                  {week.map((day, dayIndex) => {
                    if (!day) return <span key={dayIndex} role="gridcell" />;
                    const isEnd = day === from || day === to;
                    const inRange =
                      isRange && Boolean(from && to) && day >= from && day <= to;
                    return (
                      <span
                        key={day}
                        role="gridcell"
                        aria-selected={isEnd || inRange}
                        className={
                          inRange && from !== to
                            ? `bg-brand-50 ${day === from || dayIndex === 0 ? "rounded-l-md" : ""} ${
                                day === to || dayIndex === 6 ? "rounded-r-md" : ""
                              }`
                            : ""
                        }
                      >
                        <button
                          type="button"
                          data-day={day}
                          tabIndex={
                            day === active && isShown(startOfMonth(active))
                              ? 0
                              : -1
                          }
                          aria-label={formatLongDate(day)}
                          aria-current={day === today ? "date" : undefined}
                          disabled={isOutside(day, min, max)}
                          onClick={() => {
                            setActive(day);
                            onSelect(day);
                          }}
                          onMouseEnter={() => onHover?.(day)}
                          onFocus={() => onHover?.(day)}
                          className={`relative flex h-8 w-full items-center justify-center rounded-md text-ui tabular-nums transition-colors duration-150 focus-visible:-outline-offset-1 disabled:cursor-not-allowed disabled:text-gray-400 ${
                            isEnd
                              ? "bg-brand-600 font-medium text-white"
                              : inRange
                                ? "text-brand-700 hover:bg-brand-100"
                                : "text-gray-700 enabled:hover:bg-gray-100 enabled:hover:text-gray-900"
                          } ${
                            day === today
                              ? "font-semibold after:absolute after:bottom-1 after:size-1 after:rounded-full after:bg-current"
                              : ""
                          }`}
                        >
                          {parseDateValue(day)?.getDate()}
                        </button>
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
