import { Panel } from "@/Components/ui";
import { CustomerTypeAnalytic, DailySummery } from "@/Types/dashboardTypes";
import ReusableBarChart from "../Graphs/ReusableBarChart";
import ShareBars from "../Graphs/ShareBars";

interface Props {
  data: DailySummery;
  hideGraph?: boolean;
  customerTypes?: CustomerTypeAnalytic[];
}

const SalesSummeryGraphs = ({
  data,
  hideGraph = true,
  customerTypes = [],
}: Props) => {
  const categories = data?.categories ?? [];
  const brands = data?.brands ?? [];

  return (
    <div className="space-y-4">
      <Panel title="Order breakdown">
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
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
            series={(data?.customerSources ?? []).map(
              (entry) => entry.totalCount,
            )}
          />
          <ShareBars
            title="Customer type"
            labels={customerTypes.map((entry) => entry.customerType)}
            series={customerTypes.map((entry) => entry.count)}
          />
        </div>
      </Panel>

      {!hideGraph ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Panel title="Units sold by category">
            <ReusableBarChart
              categories={categories.map((entry) => entry.category)}
              series={[
                {
                  name: "Units sold",
                  data: categories.map((entry) => entry.quantity),
                },
              ]}
              chartName="Units sold by category"
              height={220}
            />
          </Panel>
          <Panel title="Units sold by brand">
            <ReusableBarChart
              categories={brands.map((entry) => entry.brand)}
              series={[
                {
                  name: "Units sold",
                  data: brands.map((entry) => entry.quantity),
                },
              ]}
              chartName="Units sold by brand"
              height={220}
            />
          </Panel>
        </div>
      ) : null}
    </div>
  );
};

export default SalesSummeryGraphs;
