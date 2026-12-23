import { useId } from "react";
import DateRangeBar from "../ReusableComponents/ReportsUI/DateRangeBar";
import { reportControlClass } from "../ReusableComponents/ReportsUI/reportStyles";
import { Option, orderStatusList } from "../utils/filterOptionData";
import { ReportFilters, quickRanges } from "./productSalesReportHelpers";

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
  const statusId = useId();

  return (
    <DateRangeBar
      range={draft}
      onChange={({ startDate, endDate }) =>
        onChange({ ...draft, startDate, endDate })
      }
      quickRanges={quickRanges()}
      onApply={onApply}
      hasPendingChanges={hasPendingChanges}
      isFetching={isFetching}
    >
      <div>
        <label
          htmlFor={statusId}
          className="mb-1.5 block text-xs font-medium text-gray-700"
        >
          Order status
        </label>
        <select
          id={statusId}
          name="orderStatus"
          value={draft.orderStatus}
          onChange={(e) => onChange({ ...draft, orderStatus: e.target.value })}
          className={`${reportControlClass} w-48`}
        >
          <option value="">All statuses</option>
          {orderStatusList?.map((option: Option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </DateRangeBar>
  );
};

export default ReportFilterBar;
