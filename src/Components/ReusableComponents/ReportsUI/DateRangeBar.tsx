import { Button } from "@/Components/ui";
import { ReactNode, useId } from "react";
import { toInputValue } from "./reportFormatters";
import { reportControlClass } from "./reportStyles";

interface DateRange {
  startDate: string;
  endDate: string;
}

interface Props {
  range: DateRange;
  onChange: (range: DateRange) => void;
  quickRanges: { label: string; range: DateRange }[];
  onApply: () => void;
  hasPendingChanges: boolean;
  isFetching: boolean;
  /** Extra filter beside the dates. */
  children?: ReactNode;
}

/** Start and end date with shortcuts. Nothing loads until Apply is pressed. */
const DateRangeBar = ({
  range,
  onChange,
  quickRanges,
  onApply,
  hasPendingChanges,
  isFetching,
  children,
}: Props) => {
  const id = useId();
  const maxDate = toInputValue(new Date());
  const isValid =
    !!range.startDate && !!range.endDate && range.startDate <= range.endDate;

  return (
    <div className="space-y-2.5">
      <div
        role="group"
        aria-label="Quick range"
        className="flex flex-wrap items-center gap-1"
      >
        {quickRanges.map((option) => {
          const isActive =
            range.startDate === option.range.startDate &&
            range.endDate === option.range.endDate;

          return (
            <button
              key={option.label}
              type="button"
              aria-pressed={isActive}
              onClick={() =>
                onChange({
                  startDate: option.range.startDate,
                  endDate: option.range.endDate,
                })
              }
              className={`h-8 rounded-md px-2.5 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-brand-100 text-brand-700"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor={`${id}-start`}
            className="mb-1.5 block text-xs font-medium text-gray-700"
          >
            Start date
          </label>
          <input
            id={`${id}-start`}
            type="date"
            value={range.startDate}
            max={range.endDate || maxDate}
            aria-invalid={!isValid || undefined}
            onChange={(e) => onChange({ ...range, startDate: e.target.value })}
            className={reportControlClass}
          />
        </div>
        <div>
          <label
            htmlFor={`${id}-end`}
            className="mb-1.5 block text-xs font-medium text-gray-700"
          >
            End date
          </label>
          <input
            id={`${id}-end`}
            type="date"
            value={range.endDate}
            min={range.startDate}
            max={maxDate}
            aria-invalid={!isValid || undefined}
            onChange={(e) => onChange({ ...range, endDate: e.target.value })}
            className={reportControlClass}
          />
        </div>
        {children}
        <Button
          variant="primary"
          onClick={onApply}
          disabled={!isValid}
          loading={isFetching}
        >
          Apply
        </Button>
        {hasPendingChanges && isValid && !isFetching ? (
          <span role="status" className="self-center pt-5 text-xs text-amber-800">
            Not applied yet
          </span>
        ) : null}
      </div>

      {!isValid ? (
        <p role="alert" className="text-xs text-red-600">
          End date cannot be before start date.
        </p>
      ) : null}
    </div>
  );
};

export default DateRangeBar;
