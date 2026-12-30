import { CellFigure, Column,
  formatTaka,
} from "@/Components/ui";
import {
  getAdminUnsuccessCheckoutListApi,
  UnsuccessCheckoutItemsResponse,
} from "@/services/unsuccessItemsServices";
import { useQuery } from "@tanstack/react-query";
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
  usePageParams,
} from "./unsuccessUtils";

const toItems = (row: UnsuccessCheckoutItemsResponse) =>
  row.products.map((prod) => ({
    quantity: prod.quantity,
    product: prod.productDetails,
  }));

const totalValue = (row: UnsuccessCheckoutItemsResponse) =>
  toItems(row).reduce(
    (sum, { product, quantity }) =>
      sum + Number(product?.discountPrice ?? 0) * (quantity || 1),
    0,
  );

const UnsuccessCheckoutComponent = () => {
  const { page, size } = usePageParams();
  const { api, getKey } = getAdminUnsuccessCheckoutListApi({ page, size });

  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const columns: Column<UnsuccessCheckoutItemsResponse>[] = [
    {
      key: "customer",
      header: "Customer",
      cell: (row) => (
        <CustomerCell
          user={row.userId}
          phoneSummary={`${row.products.length} item${row.products.length === 1 ? "" : "s"}, ${formatTaka(totalValue(row))}`}
        />
      ),
    },
    {
      key: "products",
      header: "Products",
      wideOnPhone: true,
      cell: (row) => (
        <ProductLines>
          {row.products.map((prod) => (
            <ProductLine
              key={prod._id}
              product={prod.productDetails}
              quantity={prod.quantity}
            />
          ))}
        </ProductLines>
      ),
    },
    {
      key: "value",
      header: "Value",
      align: "right",
      cell: (row) => <CellFigure strong value={formatTaka(totalValue(row))} />,
    },
    {
      key: "date",
      header: "Date",
      className: "whitespace-nowrap",
      cell: (row) => formatDate(row.createdAt),
    },
    {
      key: "orders",
      header: "Past orders",
      cell: (row) => <OrderSummaryCell summary={row.orderSummary} />,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      sticky: "right",
      cell: ({ userId: user, ...row }) =>
        user ? (
          <RowActions
            user={user}
            source="checkout"
            buildDraft={() =>
              toOrderDraft(
                user,
                row.createdAt,
                toItems({ ...row, userId: user }),
              )
            }
            onOrderCreated={refetch}
          />
        ) : (
          <></>
        ),
    },
  ];

  return (
    <UnsuccessPageLayout
      title="Abandoned checkouts"
      summary="Customers who reached checkout but did not place the order"
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
      totalCount={data?.totalCount ?? 0}
      rows={data?.result ?? []}
      rowKey={(row) => row._id}
      columns={columns}
    />
  );
};

export default UnsuccessCheckoutComponent;
