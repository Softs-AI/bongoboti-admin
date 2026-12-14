import { Option, orderStatusList } from "../utils/filterOptionData";
import {
  ReportFilters,
  isFilterRangeValid,
  quickRanges,
  toInputValue,
} from "./productSalesReportHelpers";

interface Props {
  draft: ReportFilters;
  onChange: (filters: ReportFilters) => void;
  onApply: () => void;
  hasPendingChanges: boolean;
  isFetching: boolean;
}

const ReportFilterBar = ({
  draft,
  onChange,
  onApply,
  hasPendingChanges,
  isFetching,
}: Props) => {
  const maxDate = toInputValue(new Date());
  const isValid = isFilterRangeValid(draft);

  const setField = (field: keyof ReportFilters, value: string) =>
    onChange({ ...draft, [field]: value });

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="mb-1.5 block text-xs font-bold tracking-wide text-gray-500">
            START DATE
          </label>
          <input
            type="date"
            value={draft.startDate}
            max={draft.endDate || maxDate}
            onChange={(e) => setField("startDate", e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold tracking-wide text-gray-500">
            END DATE
          </label>
          <input
            type="date"
            value={draft.endDate}
            min={draft.startDate}
            max={maxDate}
            onChange={(e) => setField("endDate", e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold tracking-wide text-gray-500">
            ORDER STATUS
          </label>
          <select
            name="orderStatus"
            value={draft.orderStatus}
            onChange={(e) => setField("orderStatus", e.target.value)}
            className="w-[180px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">All statuses</option>
            {orderStatusList?.map((option: Option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onApply}
          disabled={!isValid || isFetching}
          className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {isFetching ? "Loading..." : "Apply"}
        </button>

        {hasPendingChanges && isValid && !isFetching && (
          <span className="pb-2 text-xs font-semibold text-amber-600">
            Filters changed - press Apply to update
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
        <span className="text-xs font-bold tracking-wide text-gray-400">
          QUICK RANGE
        </span>
        {quickRanges().map((option) => {
          const isActive =
            draft.startDate === option.range.startDate &&
            draft.endDate === option.range.endDate;

          return (
            <button
              key={option.label}
              type="button"
              onClick={() =>
                onChange({
                  ...draft,
                  startDate: option.range.startDate,
                  endDate: option.range.endDate,
                })
              }
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                isActive
                  ? "border-blue-500 bg-blue-50 text-blue-600"
                  : "border-gray-200 text-gray-600 hover:border-blue-400 hover:text-blue-600"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {!isValid && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
          End date cannot be before start date.
        </p>
      )}
    </div>
  );
};

export default ReportFilterBar;
