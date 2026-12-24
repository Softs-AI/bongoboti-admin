import {
  Badge,
  CellFigure,
  CellMain,
  Column,
  DataTable,
  Panel,
  formatTaka,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { CustomerProfile } from "@/services/adminCustomerProfileServices";
import { Link } from "react-router-dom";
import { BarList, Empty } from "./CustomerProfileParts";
import { formatDate, imageUrl } from "./customerProfileUtils";

type Purchase = CustomerProfile["products"][number];

const columns: Column<Purchase>[] = [
  {
    key: "product",
    header: "Product",
    cell: (product) => (
      <CellMain
        image={imageUrl(product.image) || null}
        title={product.name}
        meta={[product.brand, product.variantLabel].filter(Boolean).join(", ")}
        aside={
          product.orders > 1 ? (
            <Badge tone="success" className="shrink-0">
              Bought again
            </Badge>
          ) : null
        }
      />
    ),
  },
  {
    key: "quantity",
    header: "Qty",
    align: "right",
    sortable: true,
    sortValue: (product) => product.quantity,
    cell: (product) => (
      <CellFigure
        value={product.quantity}
        meta={
          product.delivered !== product.quantity
            ? `${product.delivered} delivered`
            : undefined
        }
      />
    ),
  },
  {
    key: "orders",
    header: "Orders",
    align: "right",
    sortable: true,
    sortValue: (product) => product.orders,
    cell: (product) => product.orders,
  },
  {
    key: "spent",
    header: "Spent",
    align: "right",
    sortable: true,
    sortValue: (product) => product.amount,
    cell: (product) => <CellFigure strong value={formatTaka(product.amount)} />,
  },
  {
    key: "last",
    header: "Last bought",
    className: "whitespace-nowrap",
    cell: (product) => (
      <>
        {formatDate(product.lastOrderedAt)}
        <Link
          to={ROUTES.ORDERS.VIEW(product.lastOrderId)}
          target="_blank"
          className="block text-xs text-gray-500 hover:text-brand-600 hover:underline"
        >
          {product.lastOrderId}
        </Link>
      </>
    ),
  },
];

const CustomerProductsTab = ({ profile }: { profile: CustomerProfile }) => {
  const { products, brands, categories } = profile;
  if (!products.length)
    return (
      <Panel>
        <Empty>No purchases yet (cancelled and failed orders are not counted).</Empty>
      </Panel>
    );

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Panel
        title={`Products bought (${products.length})`}
        flush
        className="overflow-hidden"
      >
        <DataTable
          bare
          label="Products bought"
          rows={products}
          rowKey={(product) => `${product.productId}-${product.name}`}
          columns={columns}
          minWidth={680}
        />
      </Panel>

      <div className="min-w-0 space-y-5">
        <Panel title="Favourite brands">
          <BarList
            rows={brands.slice(0, 8).map((b) => ({ key: b.name, label: b.name, value: b.amount, sub: `${b.quantity} pcs` }))}
            format={formatTaka}
          />
        </Panel>
        <Panel title="Categories">
          <BarList
            rows={categories.slice(0, 8).map((c) => ({ key: c.name, label: c.name, value: c.amount, sub: `${c.quantity} pcs` }))}
            format={formatTaka}
          />
        </Panel>
      </div>
    </div>
  );
};

export default CustomerProductsTab;
