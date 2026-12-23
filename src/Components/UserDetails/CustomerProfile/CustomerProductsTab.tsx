import {
  AdminTable,
  adminRowClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "@/Components/ReusableComponents/AdminTable/AdminTable";
import { Badge, Panel } from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { CustomerProfile } from "@/services/adminCustomerProfileServices";
import { Link } from "react-router-dom";
import { BarList, Empty, Thumb } from "./CustomerProfileParts";
import { formatDate, taka } from "./customerProfileUtils";

const CustomerProductsTab = ({ profile }: { profile: CustomerProfile }) => {
  const { products, brands, categories } = profile;
  if (!products.length)
    return (
      <Panel>
        <Empty>No purchases yet (cancelled and failed orders are not counted).</Empty>
      </Panel>
    );

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <Panel title={`Products bought (${products.length})`} flush>
        <div className="overflow-x-auto rounded-b-lg">
          <AdminTable minWidth="min-w-[680px]">
            <thead>
              <tr>
                <th className={adminTh}>Product</th>
                <th className={adminThRight}>Qty</th>
                <th className={adminThRight}>Orders</th>
                <th className={adminThRight}>Spent</th>
                <th className={adminTh}>Last bought</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={`${p.productId}-${p.name}`} className={adminRowClass()}>
                  <td className={adminTd}>
                    <div className="flex items-center gap-3">
                      <Thumb src={p.image} alt={p.name} />
                      <div className="min-w-0">
                        <p className="max-w-[320px] truncate font-medium text-gray-900" title={p.name}>
                          {p.name}
                        </p>
                        <p className="text-xs text-gray-500">{[p.brand, p.size].filter(Boolean).join(", ")}</p>
                      </div>
                      {p.orders > 1 ? <Badge tone="success">Bought again</Badge> : null}
                    </div>
                  </td>
                  <td className={adminTdRight}>
                    {p.quantity}
                    {p.delivered !== p.quantity ? (
                      <p className="text-xs text-gray-500">{p.delivered} delivered</p>
                    ) : null}
                  </td>
                  <td className={adminTdRight}>{p.orders}</td>
                  <td className={`${adminTdRight} font-medium text-gray-900`}>{taka(p.amount)}</td>
                  <td className={`${adminTd} whitespace-nowrap`}>
                    {formatDate(p.lastOrderedAt)}
                    <Link
                      to={ROUTES.ORDERS.VIEW(p.lastOrderId)}
                      target="_blank"
                      className="block text-xs font-medium text-brand-600 hover:underline"
                    >
                      {p.lastOrderId}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        </div>
      </Panel>

      <div className="min-w-0 space-y-4">
        <Panel title="Favourite brands">
          <BarList
            rows={brands.slice(0, 8).map((b) => ({ key: b.name, label: b.name, value: b.amount, sub: `${b.quantity} pcs` }))}
            format={taka}
          />
        </Panel>
        <Panel title="Categories">
          <BarList
            rows={categories.slice(0, 8).map((c) => ({ key: c.name, label: c.name, value: c.amount, sub: `${c.quantity} pcs` }))}
            format={taka}
          />
        </Panel>
      </div>
    </div>
  );
};

export default CustomerProductsTab;
