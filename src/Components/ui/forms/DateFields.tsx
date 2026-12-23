import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import { ReactNode, useEffect, useRef, useState } from "react";
import { FiCalendar, FiX } from "react-icons/fi";
import { Button } from "../Button";
import { Calendar } from "./Calendar";
import {
  CONTROL_HEIGHT,
  controlClass,
  INNER_BUTTON,
  POPOVER_PANEL,
} from "./controlClass";
import {
  DateRange,
  clampDate,
  datePart,
  formatDateRange,
  formatDateTimeValue,
  formatDateValue,
  isOutside,
  timePart,
  todayValue,
  toTimeValue,
} from "./dateValue";
import { Field, FieldProps } from "./Field";
import { TextField } from "./TextField";

interface DateControlProps extends FieldProps {
  placeholder?: string;
  disabled?: boolean;
  /** Shows an × while a date is set. */
  clearable?: boolean;
  /** Toolbar filter: tinted while a date is set. */
  filter?: boolean;
  align?: "start" | "end";
  /** Runs when the calendar closes, for "touched" state. */
  onBlur?: () => void;
  "aria-label"?: string;
}

/** Reports the moment the panel closes; the headless popover has no callback. */
const CloseWatcher = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose?: () => void;
}) => {
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) onClose?.();
    wasOpen.current = open;
  }, [open, onClose]);
  return null;
};

/** Trigger and panel shared by the three date fields. */
const DateControl = ({
  text,
  onClear,
  panelClass = "p-3",
  panel,
  placeholder,
  disabled,
  clearable = false,
  filter = false,
  align = "start",
  onBlur,
  "aria-label": ariaLabel,
  size = "md",
  ...field
}: DateControlProps & {
  text: string;
  onClear: () => void;
  panelClass?: string;
  panel: (close: () => void) => ReactNode;
}) => {
  const showClear = clearable && Boolean(text) && !disabled;
  return (
    <Field {...field} size={size}>
      {(control) => (
        <Popover className="relative">
          {({ open }) => (
            <>
              <CloseWatcher open={open} onClose={onBlur} />
              <PopoverButton
                {...control}
                disabled={disabled}
                aria-label={ariaLabel}
                // The label alone would hide the chosen date from screen readers.
                aria-labelledby={
                  ariaLabel
                    ? `${control.id} ${control.id}-value`
                    : `${control.id}-label ${control.id}-value`
                }
                className={controlClass(
                  {
                    size,
                    invalid: Boolean(field.error),
                    disabled,
                    active: filter && Boolean(text),
                  },
                  `flex cursor-pointer items-center gap-2 text-left ${CONTROL_HEIGHT[size]} ${
                    size === "sm" ? "pl-2.5" : "pl-3"
                  } ${showClear ? "pr-8" : "pr-3"} ${filter ? "font-medium" : ""}`,
                )}
              >
                <FiCalendar aria-hidden className="size-3.5 shrink-0 opacity-70" />
                <span
                  id={`${control.id}-value`}
                  className={`min-w-0 flex-1 truncate tabular-nums ${
                    text || filter ? "" : "text-gray-500"
                  }`}
                >
                  {text || placeholder}
                </span>
              </PopoverButton>
              {showClear ? (
                <button
                  type="button"
                  aria-label="Clear date"
                  onClick={onClear}
                  className={`absolute top-1/2 right-1.5 -translate-y-1/2 ${INNER_BUTTON}`}
                >
                  <FiX aria-hidden />
                </button>
              ) : null}
              <PopoverPanel
                transition
                focus
                anchor={`bottom ${align}`}
                className={`${POPOVER_PANEL} max-w-[calc(100vw-1rem)] overscroll-contain ${panelClass}`}
              >
                {({ close }) => (
                  <>{panel(() => close())}</>
                )}
              </PopoverPanel>
            </>
          )}
        </Popover>
      )}
    </Field>
  );
};

export interface DateFieldProps extends DateControlProps {
  /** "yyyy-mm-dd", or "" for none. */
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
}

export const DateField = ({
  value,
  onChange,
  min,
  max,
  placeholder = "Choose a date",
  ...control
}: DateFieldProps) => {
  const today = todayValue();
  return (
    <DateControl
      {...control}
      placeholder={placeholder}
      text={formatDateValue(value)}
      onClear={() => onChange("")}
      panel={(close) => (
        <>
          <Calendar
            autoFocus
            selected={datePart(value)}
            min={min}
            max={max}
            onSelect={(day) => {
              onChange(day);
              close();
            }}
          />
          {isOutside(today, min, max) ? null : (
            <Button
              size="sm"
              variant="ghost"
              className="mt-2 w-full"
              onClick={() => {
                onChange(today);
                close();
              }}
            >
              Today
            </Button>
          )}
        </>
      )}
    />
  );
};

export interface DateTimeFieldProps extends DateControlProps {
  /** Local "yyyy-mm-ddThh:mm", or "" for none. */
  value: string;
  onChange: (value: string) => void;
  /** A date or a date-time. */
  min?: string;
  max?: string;
}

export const DateTimeField = ({
  value,
  onChange,
  min,
  max,
  placeholder = "Choose date and time",
  ...control
}: DateTimeFieldProps) => {
  const day = datePart(value);
  const minDay = datePart(min) || undefined;
  const maxDay = datePart(max) || undefined;
  const change = (nextDay: string, time: string) => {
    // A bare date as a limit covers the whole day.
    const from = min && !timePart(min) ? `${min}T00:00` : min?.slice(0, 16);
    const to = max && !timePart(max) ? `${max}T23:59` : max?.slice(0, 16);
    onChange(clampDate(`${nextDay}T${time}`, from, to));
  };
  return (
    <DateControl
      {...control}
      placeholder={placeholder}
      text={formatDateTimeValue(value)}
      onClear={() => onChange("")}
      panel={(close) => (
        <>
          <Calendar
            autoFocus
            selected={day}
            min={minDay}
            max={maxDay}
            onSelect={(next) =>
              change(next, timePart(value) || toTimeValue(new Date()))
            }
          />
          <div className="mt-3 flex items-end gap-2 border-t border-line pt-3">
            <TextField
              type="time"
              size="sm"
              label="Time"
              className="flex-1"
              disabled={!day}
              value={timePart(value)}
              onChange={(event) => {
                if (event.target.value) change(day, event.target.value);
              }}
            />
            <Button size="sm" onClick={close}>
              Done
            </Button>
          </div>
        </>
      )}
    />
  );
};

export interface DatePreset extends DateRange {
  label: string;
}

const WIDE = "(min-width: 48rem)";

const RangePanel = ({
  value,
  presets,
  min,
  max,
  onApply,
}: {
  value: DateRange;
  presets?: readonly DatePreset[];
  min?: string;
  max?: string;
  onApply: (value: DateRange) => void;
}) => {
  const [months] = useState<1 | 2>(() =>
    window.matchMedia(WIDE).matches ? 2 : 1,
  );
  // First end of a new range; the second click or Enter completes it.
  const [start, setStart] = useState("");
  const [hovered, setHovered] = useState("");
  const order = (a: string, b: string): DateRange =>
    a <= b ? { from: a, to: b } : { from: b, to: a };
  const shown = start
    ? order(start, hovered || start)
    : { from: datePart(value.from), to: datePart(value.to) };

  return (
    <div className="flex max-md:flex-col">
      {presets?.length ? (
        <div className="flex shrink-0 gap-1 border-line p-2 max-md:max-w-69 max-md:flex-wrap max-md:border-b md:w-40 md:flex-col md:border-r">
          {presets.map((preset) => {
            const current =
              !start && preset.from === value.from && preset.to === value.to;
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={current}
                onClick={() => onApply({ from: preset.from, to: preset.to })}
                className={`h-8 rounded-sm px-2 text-left text-ui transition-colors duration-150 ${
                  current
                    ? "bg-brand-50 font-medium text-brand-700"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      ) : null}
      <div className="p-3">
        <Calendar
          autoFocus
          months={months}
          selected={shown}
          min={min}
          max={max}
          onHover={setHovered}
          onSelect={(day) => {
            if (start) onApply(order(start, day));
            else setStart(day);
          }}
        />
        <p role="status" className="mt-2 text-xs text-gray-500">
          {start
            ? `From ${formatDateValue(start)}. Choose the last day.`
            : "Choose the first day."}
        </p>
      </div>
    </div>
  );
};

export interface DateRangeFieldProps extends DateControlProps {
  /** Both "yyyy-mm-dd", or "" for none. */
  value: DateRange;
  onChange: (value: DateRange) => void;
  presets?: readonly DatePreset[];
  min?: string;
  max?: string;
}

/** `onChange` runs once, when both days are known. */
export const DateRangeField = ({
  value,
  onChange,
  presets,
  min,
  max,
  placeholder = "Choose dates",
  ...control
}: DateRangeFieldProps) => {
  const preset = presets?.find(
    ({ from, to }) => from === value.from && to === value.to,
  );
  return (
    <DateControl
      {...control}
      placeholder={placeholder}
      text={preset?.label ?? formatDateRange(value)}
      onClear={() => onChange({ from: "", to: "" })}
      panelClass=""
      panel={(close) => (
        <RangePanel
          value={value}
          presets={presets}
          min={min}
          max={max}
          onApply={(range) => {
            onChange(range);
            close();
          }}
        />
      )}
    />
  );
};
