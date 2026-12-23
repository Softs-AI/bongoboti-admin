import { RankedBars } from "@/Components/ui/charts";
import { CategoryWiseOrderSummeryResponseType } from "@/Types/dashboardTypes";
import { toShares } from "./shares";

interface Props {
  data?: CategoryWiseOrderSummeryResponseType["result"];
}

/** Status and source shares of the orders behind a report. */
const SalesSummaryGraphPieOnly = ({ data }: Props) => (
  <div className="grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-3">
    <RankedBars
      title="Order status"
      items={toShares(
        data?.status,
        (entry) => entry.status,
        (entry) => entry.totalCount,
      )}
    />
    <RankedBars
      title="Created from"
      items={toShares(
        data?.sources,
        (entry) => entry.source,
        (entry) => entry.totalCount,
      )}
    />
    <RankedBars
      title="Customer source"
      items={toShares(
        data?.customerSources,
        (entry) => entry.source,
        (entry) => entry.totalCount,
      )}
    />
  </div>
);

export default SalesSummaryGraphPieOnly;
