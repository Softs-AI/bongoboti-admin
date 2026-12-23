import { CategoryWiseOrderSummeryResponseType } from "@/Types/dashboardTypes";
import ShareBars from "../Graphs/ShareBars";

interface Props {
  data?: CategoryWiseOrderSummeryResponseType["result"];
}

/** Status and source shares of the orders behind a report. */
const SalesSummaryGraphPieOnly = ({ data }: Props) => (
  <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-3">
    <ShareBars
      title="Order status"
      labels={(data?.status ?? []).map((entry) => entry.status)}
      series={(data?.status ?? []).map((entry) => entry.totalCount)}
    />
    <ShareBars
      title="Created from"
      labels={(data?.sources ?? []).map((entry) => entry.source)}
      series={(data?.sources ?? []).map((entry) => entry.totalCount)}
    />
    <ShareBars
      title="Customer source"
      labels={(data?.customerSources ?? []).map((entry) => entry.source)}
      series={(data?.customerSources ?? []).map((entry) => entry.totalCount)}
    />
  </div>
);

export default SalesSummaryGraphPieOnly;
