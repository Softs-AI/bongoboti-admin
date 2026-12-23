import { IconButton, Panel } from "@/Components/ui";
import { downloadCsv, RankedBars, RankedItem } from "@/Components/ui/charts";
import { CustomerTypeAnalytic, DailySummery } from "@/Types/dashboardTypes";
import { FiDownload } from "react-icons/fi";
import { toShares } from "./shares";

interface Props {
  data: DailySummery;
  hideGraph?: boolean;
  customerTypes?: CustomerTypeAnalytic[];
}

/** Who ordered, from where, and (outside the dashboard) what sold. */
const SalesSummeryGraphs = ({
  data,
  hideGraph = true,
  customerTypes = [],
}: Props) => (
  <div className="space-y-5">
    <Panel title="Order breakdown">
      <div className="grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
        <RankedBars
          title="Status"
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
        <RankedBars
          title="Customer type"
          items={toShares(
            customerTypes,
            (entry) => entry.customerType,
            (entry) => entry.count,
          )}
        />
      </div>
    </Panel>

    {!hideGraph ? (
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <UnitsPanel
          title="Units sold by category"
          column="Category"
          items={toShares(
            data?.categories,
            (entry) => entry.category,
            (entry) => entry.quantity,
          )}
        />
        <UnitsPanel
          title="Units sold by brand"
          column="Brand"
          items={toShares(
            data?.brands,
            (entry) => entry.brand,
            (entry) => entry.quantity,
          )}
        />
      </div>
    ) : null}
  </div>
);

const UnitsPanel = ({
  title,
  column,
  items,
}: {
  title: string;
  column: string;
  items: RankedItem[];
}) => (
  <Panel
    title={title}
    actions={
      items.length ? (
        <IconButton
          label={`Download ${title.toLowerCase()} as CSV`}
          onClick={() =>
            downloadCsv(title, [
              [column, "Units sold"],
              ...[...items]
                .sort((a, b) => b.value - a.value)
                .map(({ name, value }) => [name, value]),
            ])
          }
        >
          <FiDownload aria-hidden className="size-4" />
        </IconButton>
      ) : undefined
    }
  >
    <RankedBars label={title} items={items} scale="peak" />
  </Panel>
);

export default SalesSummeryGraphs;
