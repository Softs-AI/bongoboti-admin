import { SelectField } from "@/Components/ui";
import DateRangeBar from "../ReusableComponents/ReportsUI/DateRangeBar";
import { orderStatusList } from "../utils/filterOptionData";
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
}: Props) => (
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
    <SelectField
      aria-label="Order status"
      className="w-full sm:w-48"
      name="orderStatus"
      value={draft.orderStatus}
      onChange={(e) => onChange({ ...draft, orderStatus: e.target.value })}
      options={[{ value: "", label: "All statuses" }, ...orderStatusList]}
    />
  </DateRangeBar>
);

export default ReportFilterBar;
