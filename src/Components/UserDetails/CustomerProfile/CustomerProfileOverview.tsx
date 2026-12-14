import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import StatusViewer from "@/Components/ReusableComponents/StatusViewer";
import { confirmationModal } from "@/Components/utils/commonModal";
import { ROUTES } from "@/Routes";
import { getAdminCustomerProfileApi } from "@/services/adminCustomerProfileServices";
import { adminSuspendUserApi, adminSuspendUserIPApi } from "@/services/adminUsersServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaWhatsapp } from "react-icons/fa";
import { FiCopy, FiList, FiMail, FiMapPin, FiPhone, FiSlash } from "react-icons/fi";
import { Link } from "react-router-dom";
import UserWalletSection from "../UserWalletSection";
import CustomerActivityTab, { Timeline } from "./CustomerActivityTab";
import CustomerOrdersTab from "./CustomerOrdersTab";
import CustomerProductsTab from "./CustomerProductsTab";
import { BarList, Card, Empty, Kpi, Thumb } from "./CustomerProfileParts";
import {
  customerSegment,
  formatDate,
  formatDateTime,
  imageUrl,
  initials,
  statusColor,
  taka,
  timeAgo,
  whatsappNumber,
} from "./customerProfileUtils";

type Tab = "overview" | "orders" | "products" | "activity" | "wallet";

const copy = (value: string, label: string) => {
  navigator.clipboard?.writeText(value).then(() => toast.success(`${label} copied`));
};

const CustomerProfileOverview = ({ userId }: { userId: string }) => {
  const [tab, setTab] = useState<Tab>("overview");
  const queryClient = useQueryClient();

  const { api, getKey } = getAdminCustomerProfileApi(userId);
  const { data: profile, isLoading, isError, error } = useQuery(getKey(), api, {
    enabled: Boolean(userId),
    refetchOnWindowFocus: false,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["getAdminCustomerProfileApi", userId] });
  const { mutateAsync: suspendPhone } = useMutation(adminSuspendUserApi().api, { onSuccess: refresh });
  const { mutateAsync: suspendIp } = useMutation(adminSuspendUserIPApi().api, { onSuccess: refresh });

  if (isLoading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <SpinnerLoader />
      </div>
    );
  }
  if (isError || !profile) {
    return (
      <div className="p-6">
        <Empty>
          {(error as { response?: { data?: { message?: string } } })?.response?.data?.message ??
            "Could not load this customer."}
        </Empty>
      </div>
    );
  }

  const { user, stats } = profile;
  const segment = customerSegment(stats);
  const phone = user.mobileNumber ?? "";
  const wa = whatsappNumber(phone);
  const address = [user.deliveryAddress, user.district, user.division].filter(Boolean).join(", ");

  const toggleBlock = (kind: "phone" | "ip") => {
    const blocked = kind === "phone" ? Boolean(user.isSuspended) : Boolean(user.suspendedIpAddress);
    const label = kind === "phone" ? "account" : "IP address";
    confirmationModal(
      blocked ? `Unblock this customer's ${label}?` : `Block this customer's ${label}?`,
      "user",
      () =>
        toast.promise(
          (kind === "phone" ? suspendPhone : suspendIp)({ id: user._id, isSuspended: !blocked }),
          {
            loading: "Saving…",
            success: blocked ? "Unblocked" : "Blocked",
            error: "Could not update",
          },
          { id: `block-${kind}` },
        ),
    );
  };

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "overview", label: "Overview" },
    { key: "orders", label: "Orders", count: profile.orders.length },
    { key: "products", label: "Purchases", count: profile.products.length },
    { key: "activity", label: "Activity" },
    { key: "wallet", label: "Wallet & referral" },
  ];

  return (
    <div className="min-w-0 max-w-full space-y-4 overflow-x-hidden p-4">
      {/* ---------------- header */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex flex-wrap items-start gap-5">
          {user.profilePicture ? (
            <img
              src={imageUrl(user.profilePicture)}
              alt=""
              className="h-16 w-16 shrink-0 rounded-full object-cover ring-1 ring-gray-200"
            />
          ) : (
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#da1849] to-[#6b1030] text-xl font-bold text-white">
              {initials(user.name)}
            </span>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-gray-900">{user.name || "Unnamed customer"}</h1>
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${segment.tone}`}>{segment.label}</span>
              {user.isSuspended ? (
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white">Blocked</span>
              ) : null}
              {user.suspendedIpAddress ? (
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">IP blocked</span>
              ) : null}
            </div>
            <p className="mt-0.5 text-xs text-gray-500">
              Customer since {formatDate(user.createdAt)} ({timeAgo(user.createdAt)})
              {user.signUpMethod && user.signUpMethod !== "none" ? ` · signed up with ${user.signUpMethod}` : ""}
            </p>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-700">
              {phone ? (
                <span className="flex items-center gap-1.5">
                  <FiPhone className="text-gray-400" />
                  <button type="button" onClick={() => copy(phone, "Phone")} className="font-medium tabular-nums hover:text-[#8a1538]" title="Copy">
                    {phone}
                  </button>
                  <a href={`tel:${phone}`} className="rounded p-1 text-emerald-600 hover:bg-emerald-50" title="Call">
                    <FiPhone className="text-xs" />
                  </a>
                  {wa ? (
                    <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="rounded p-1 text-emerald-600 hover:bg-emerald-50" title="WhatsApp">
                      <FaWhatsapp className="text-xs" />
                    </a>
                  ) : null}
                </span>
              ) : null}
              {user.email ? (
                <span className="flex items-center gap-1.5">
                  <FiMail className="text-gray-400" />
                  <button type="button" onClick={() => copy(user.email!, "Email")} className="hover:text-[#8a1538]">
                    {user.email}
                  </button>
                </span>
              ) : null}
              {address ? (
                <span className="flex max-w-xl items-start gap-1.5">
                  <FiMapPin className="mt-0.5 shrink-0 text-gray-400" />
                  <span>{address}</span>
                  <button type="button" onClick={() => copy(address, "Address")} className="mt-0.5 text-gray-400 hover:text-[#8a1538]" title="Copy address">
                    <FiCopy className="text-xs" />
                  </button>
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {phone ? (
              <Link
                to={ROUTES.ORDERS.FILTER({ phoneNumber: phone, name: "", orderId: "", orderStatus: "", page: 1 })}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                <FiList /> Orders in order list
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => toggleBlock("phone")}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium ${
                user.isSuspended
                  ? "border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                  : "border border-rose-200 text-rose-600 hover:bg-rose-50"
              }`}
            >
              <FiSlash /> {user.isSuspended ? "Unblock" : "Block"}
            </button>
            {user.userIpAddress || user.suspendedIpAddress ? (
              <button
                type="button"
                onClick={() => toggleBlock("ip")}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-medium text-gray-600 hover:bg-gray-50"
              >
                {user.suspendedIpAddress ? "Unblock IP" : "Block IP"}
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {/* ---------------- KPIs */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
        <Kpi label="Lifetime value" value={taka(stats.lifetimeValue)} hint="Delivered orders" tone="text-[#6b1030]" />
        <Kpi label="Orders" value={stats.totalOrders} hint={`${stats.deliveredOrders} delivered`} />
        <Kpi label="Avg. order" value={taka(stats.averageOrderValue)} hint={`${stats.itemsBought} items bought`} />
        <Kpi
          label="Success rate"
          value={stats.successRate === null ? "—" : `${stats.successRate}%`}
          hint={`${stats.lostOrders} cancelled / failed`}
          tone={
            stats.successRate === null
              ? "text-gray-400"
              : stats.successRate >= 80
                ? "text-emerald-600"
                : stats.successRate >= 50
                  ? "text-amber-600"
                  : "text-rose-600"
          }
        />
        <Kpi label="In progress" value={stats.openOrders} hint={stats.openOrders ? taka(stats.openAmount) : "None open"} />
        <Kpi
          label="Last order"
          value={stats.daysSinceLastOrder === null ? "—" : stats.daysSinceLastOrder === 0 ? "Today" : `${stats.daysSinceLastOrder}d ago`}
          hint={stats.lastOrderAt ? formatDate(stats.lastOrderAt) : "Never ordered"}
        />
        <Kpi
          label="Orders every"
          value={stats.averageDaysBetweenOrders === null ? "—" : `${stats.averageDaysBetweenOrders}d`}
          hint={stats.firstOrderAt ? `Since ${formatDate(stats.firstOrderAt)}` : "—"}
        />
        <Kpi label="Saved" value={taka(stats.totalDiscount)} hint={`${user.walletPoints ?? 0} points in wallet`} tone="text-emerald-600" />
      </div>

      {/* ---------------- tabs */}
      <nav className="flex gap-1 overflow-x-auto border-b border-gray-200">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`-mb-px shrink-0 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              tab === t.key
                ? "border-[#8a1538] text-[#6b1030]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            {t.label}
            {t.count !== undefined ? (
              <span className="ml-1.5 rounded-full bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-600">{t.count}</span>
            ) : null}
          </button>
        ))}
      </nav>

      {tab === "overview" ? (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-4">
            <Card
              title="Recent orders"
              action={
                profile.orders.length > 5 ? (
                  <button type="button" onClick={() => setTab("orders")} className="text-xs font-medium text-[#8a1538] hover:underline">
                    See all {profile.orders.length}
                  </button>
                ) : null
              }
            >
              {profile.orders.length ? (
                <ul className="divide-y divide-gray-100">
                  {profile.orders.slice(0, 5).map((o) => (
                    <li key={o.orderId} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                      <div className="flex -space-x-2">
                        {o.items.slice(0, 2).map((item, i) => (
                          <Thumb key={i} src={item.image} alt={item.name} size="h-9 w-9 ring-2 ring-white" />
                        ))}
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link to={ROUTES.ORDERS.VIEW(o.orderId)} target="_blank" className="text-sm font-semibold text-gray-900 hover:text-[#8a1538]">
                          {o.orderId}
                        </Link>
                        <p
                          className="truncate text-xs text-gray-500"
                          title={o.items.map((i) => i.name).join("\n")}
                        >
                          {formatDateTime(o.createdAt)} · {o.items[0]?.name ?? "—"}
                          {o.items.length > 1 ? (
                            <span className="ml-1 font-medium text-gray-400">+{o.items.length - 1} more</span>
                          ) : null}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-gray-900 tabular-nums">{taka(o.totalAmount)}</span>
                      <StatusViewer status={o.orderStatus} />
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>No orders yet.</Empty>
              )}
            </Card>

            <div className="grid gap-4 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
              <Card title="Order status">
                {profile.statusBreakdown.length ? (
                  <BarList
                    rows={profile.statusBreakdown.map((s) => ({
                      key: s.status,
                      label: s.status,
                      value: s.count,
                      sub: taka(s.amount),
                      color: statusColor(s.status),
                    }))}
                    format={(v) => v}
                  />
                ) : (
                  <Empty>No orders yet.</Empty>
                )}
              </Card>
              <Card
                title="Most bought"
                action={
                  profile.products.length ? (
                    <button type="button" onClick={() => setTab("products")} className="text-xs font-medium text-[#8a1538] hover:underline">
                      All purchases
                    </button>
                  ) : null
                }
              >
                {profile.products.length ? (
                  <ul className="space-y-2.5">
                    {profile.products.slice(0, 5).map((p) => (
                      <li key={`${p.productId}-${p.name}`} className="flex items-center gap-3">
                        <Thumb src={p.image} alt={p.name} size="h-9 w-9" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-gray-800">{p.name}</p>
                          <p className="text-[11px] text-gray-500">
                            {p.quantity} pcs · {p.orders} order{p.orders === 1 ? "" : "s"}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-gray-900 tabular-nums">{taka(p.amount)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>No purchases yet.</Empty>
                )}
              </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
              <Card title={`Delivery addresses (${profile.addresses.length})`}>
                {profile.addresses.length ? (
                  <ul className="space-y-2.5 text-xs">
                    {profile.addresses.map((a) => (
                      <li key={`${a.address}-${a.district}`} className="flex gap-2">
                        <FiMapPin className="mt-0.5 shrink-0 text-gray-400" />
                        <div className="min-w-0">
                          <p className="text-gray-800">{[a.address, a.district, a.division].filter(Boolean).join(", ")}</p>
                          <p className="text-gray-400">
                            Used {a.count}× · last {formatDate(a.lastUsedAt)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>No addresses yet.</Empty>
                )}
              </Card>
              <Card title="Account">
                <dl className="space-y-2 text-xs">
                  <Info label="Phones used on orders" value={profile.phones.map((p) => `${p.phone} (${p.count})`).join(", ") || "—"} />
                  <Info label="Referral code" value={user.referralCode || "—"} mono />
                  <Info
                    label="Referred by"
                    value={
                      user.referredBy ? (
                        <Link to={ROUTES.USERS.VIEW(user.referredBy._id)} className="text-[#8a1538] hover:underline">
                          {user.referredBy.name} {user.referredBy.mobileNumber ? `(${user.referredBy.mobileNumber})` : ""}
                        </Link>
                      ) : (
                        "—"
                      )
                    }
                  />
                  <Info label="Customers they referred" value={user.referredCount} />
                  <Info label="Wallet points" value={user.walletPoints ?? 0} />
                  <Info label="Last IP" value={user.userIpAddress || "—"} mono />
                  {user.dateOfBirth ? <Info label="Birthday" value={formatDate(user.dateOfBirth)} /> : null}
                </dl>
              </Card>
            </div>
          </div>

          <Card
            title="Recent activity"
            action={
              <button type="button" onClick={() => setTab("activity")} className="text-xs font-medium text-[#8a1538] hover:underline">
                Full history
              </button>
            }
          >
            <Timeline events={profile.timeline} limit={10} />
          </Card>
        </div>
      ) : null}

      {tab === "orders" ? <CustomerOrdersTab orders={profile.orders} /> : null}
      {tab === "products" ? <CustomerProductsTab profile={profile} /> : null}
      {tab === "activity" ? <CustomerActivityTab profile={profile} /> : null}
      {tab === "wallet" ? <UserWalletSection userId={user._id} /> : null}
    </div>
  );
};

const Info = ({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) => (
  <div className="flex justify-between gap-4">
    <dt className="shrink-0 text-gray-400">{label}</dt>
    <dd className={`min-w-0 truncate text-right text-gray-800 ${mono ? "font-mono" : ""}`}>{value}</dd>
  </div>
);

export default CustomerProfileOverview;
