import { Button, DateRangeField } from "@/Components/ui";
import { ReactNode } from "react";
import { toInputValue } from "./reportFormatters";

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

/** Report period with shortcuts. Nothing loads until Apply is pressed. */
const DateRangeBar = ({
  range,
  onChange,
  quickRanges,
  onApply,
  hasPendingChanges,
  isFetching,
  children,
}: Props) => {
  const isValid =
    !!range.startDate && !!range.endDate && range.startDate <= range.endDate;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <DateRangeField
          aria-label="Period"
          className="w-full sm:w-60"
          value={{ from: range.startDate, to: range.endDate }}
          onChange={({ from, to }) => onChange({ startDate: from, endDate: to })}
          max={toInputValue(new Date())}
          presets={quickRanges.map((option) => ({
            label: option.label,
            from: option.range.startDate,
            to: option.range.endDate,
          }))}
        />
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
          <span role="status" className="text-xs text-amber-800">
            Not applied yet
          </span>
        ) : null}
      </div>
      {!isValid ? (
        <p role="alert" className="mt-1.5 text-xs text-red-700">
          Choose a start date that is before the end date.
        </p>
      ) : null}
    </div>
  );
};

export default DateRangeBar;
