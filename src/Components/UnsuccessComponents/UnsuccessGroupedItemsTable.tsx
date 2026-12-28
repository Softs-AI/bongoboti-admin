import { CellFigure, Column, formatTaka } from "@/Components/ui";
import {
  GetUnsuccessGroupedItemsResponse,
  UnsuccessItemGroup,
} from "@/services/unsuccessItemsServices";
import {
  CustomerCell,
  OrderSummaryCell,
  ProductLine,
  ProductLines,
  RowActions,
  UnsuccessPageLayout,
} from "./UnsuccessShared";
import {
  formatDate,
  toOrderDraft,
} from "./unsuccessUtils";

interface Props {
  title: string;
  /** Which list this is; saved on orders created from it. */
  source: "cart" | "wishlist";
  data?: GetUnsuccessGroupedItemsResponse;
  isLoading: boolean;
  isError: boolean;
  /** Called after an order is created so the list can refresh. */
  onOrderCreated: () => void;
}

/** Cart/wishlist leftovers, one row per customer with their products listed. */
const UnsuccessGroupedItemsTable = ({
  title,
  source,
  data,
  isLoading,
  isError,
  onOrderCreated,
}: Props) => {
  const showQuantity = source === "cart";

  const columns: Column<UnsuccessItemGroup>[] = [
    {
      key: "customer",
      header: "Customer",
      cell: (group) => (
        <CustomerCell
          user={group.user}
          phoneSummary={`${group.itemCount} item${group.itemCount === 1 ? "" : "s"}, ${formatTaka(group.totalValue)}`}
        />
      ),
    },
    {
      key: "products",
      header: "Products",
      wideOnPhone: true,
      cell: (group) => (
        <ProductLines>
          {group.items.map((item) => (
            <ProductLine
              key={item._id}
              product={item.product}
              quantity={showQuantity ? item.quantity : undefined}
              date={item.createdAt}
            />
          ))}
        </ProductLines>
      ),
    },
    {
      key: "items",
      header: "Items",
      align: "right",
      cell: (group) => (
        <CellFigure
          value={group.itemCount}
          meta={
            showQuantity && group.totalQuantity !== group.itemCount
              ? `${group.totalQuantity} pcs`
              : undefined
          }
        />
      ),
    },
    {
      key: "value",
      header: "Value",
      align: "right",
      cell: (group) => (
        <CellFigure strong value={formatTaka(group.totalValue)} />
      ),
    },
    {
      key: "date",
      header: "Last added",
      className: "whitespace-nowrap",
      cell: (group) => formatDate(group.lastAddedAt),
    },
    {
      key: "orders",
      header: "Past orders",
      cell: (group) => <OrderSummaryCell summary={group.orderSummary} />,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      sticky: "right",
      cell: ({ user, lastAddedAt, items }) =>
        user ? (
          <RowActions
            user={user}
            source={source}
            buildDraft={() => toOrderDraft(user, lastAddedAt, items)}
            onOrderCreated={onOrderCreated}
          />
        ) : (
          <></>
        ),
    },
  ];

  return (
    <UnsuccessPageLayout
      title={title}
      summary={
        data
          ? `${data.totalItems} items left by ${data.totalCount} customers`
          : undefined
      }
      isLoading={isLoading}
      isError={isError}
      onRetry={onOrderCreated}
      totalCount={data?.totalCount ?? 0}
      rows={data?.results ?? []}
      rowKey={(group, index) => group.user?._id ?? `deleted-${index}`}
      columns={columns}
    />
  );
};

export default UnsuccessGroupedItemsTable;
