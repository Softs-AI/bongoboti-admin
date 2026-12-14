import { ROUTES } from "@/Routes";
import { CustomerProfile } from "@/services/adminCustomerProfileServices";
import { Link } from "react-router-dom";
import { BarList, Card, Empty, Thumb } from "./CustomerProfileParts";
import { formatDate, taka } from "./customerProfileUtils";

const CustomerProductsTab = ({ profile }: { profile: CustomerProfile }) => {
  const { products, brands, categories } = profile;
  if (!products.length) return <Empty>No purchases yet (cancelled and failed orders are not counted).</Empty>;

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <Card title={`Products bought (${products.length})`}>
        <div className="-m-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="bg-gray-50 text-[11px] tracking-wide text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-2.5 font-medium">Product</th>
                <th className="px-3 py-2.5 text-right font-medium">Qty</th>
                <th className="px-3 py-2.5 text-right font-medium">Orders</th>
                <th className="px-3 py-2.5 text-right font-medium">Spent</th>
                <th className="px-4 py-2.5 font-medium">Last bought</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => (
                <tr key={`${p.productId}-${p.name}`} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <Thumb src={p.image} alt={p.name} />
                      <div className="min-w-0">
                        <p className="max-w-[320px] truncate font-medium text-gray-800">{p.name}</p>
                        <p className="text-gray-500">{[p.brand, p.size].filter(Boolean).join(" · ")}</p>
                      </div>
                      {p.orders > 1 ? (
                        <span className="shrink-0 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                          Re-bought
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    <span className="font-semibold text-gray-900">{p.quantity}</span>
                    {p.delivered !== p.quantity ? (
                      <p className="text-[10px] text-gray-400">{p.delivered} delivered</p>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5 text-right text-gray-700 tabular-nums">{p.orders}</td>
                  <td className="px-3 py-2.5 text-right font-semibold text-gray-900 tabular-nums">{taka(p.amount)}</td>
                  <td className="px-4 py-2.5">
                    <p className="text-gray-700">{formatDate(p.lastOrderedAt)}</p>
                    <Link
                      to={ROUTES.ORDERS.VIEW(p.lastOrderId)}
                      target="_blank"
                      className="text-[#8a1538] hover:underline"
                    >
                      {p.lastOrderId}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="space-y-4">
        <Card title="Favourite brands">
          <BarList
            rows={brands.slice(0, 8).map((b) => ({ key: b.name, label: b.name, value: b.amount, sub: `${b.quantity} pcs` }))}
            format={taka}
          />
        </Card>
        <Card title="Categories">
          <BarList
            rows={categories.slice(0, 8).map((c) => ({ key: c.name, label: c.name, value: c.amount, sub: `${c.quantity} pcs` }))}
            format={taka}
            color="bg-sky-500"
          />
        </Card>
      </div>
    </div>
  );
};

export default CustomerProductsTab;
