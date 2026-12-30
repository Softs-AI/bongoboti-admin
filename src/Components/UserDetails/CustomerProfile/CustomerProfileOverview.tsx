import { confirmationModal } from "@/Components/utils/commonModal";
import {
  Avatar,
  Badge,
  Button,
  buttonClass,
  DescriptionList,
  ErrorState,
  IconButton,
  PageHeader,
  Panel,
  Skeleton,
  StatStrip,
  StatusBadge,
  TabOption,
  Tabs,
  Thumb,
  formatNumber,
  formatTaka,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { getAdminCustomerProfileApi } from "@/services/adminCustomerProfileServices";
import { adminSuspendUserApi, adminSuspendUserIPApi } from "@/services/adminUsersServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaWhatsapp } from "react-icons/fa";
import { FiCopy, FiList, FiPhone, FiSlash } from "react-icons/fi";
import { Link } from "react-router-dom";
import UserWalletSection from "../UserWalletSection";
import CustomerActivityTab, { Timeline } from "./CustomerActivityTab";
import CustomerMessengerPanel from "./CustomerMessengerPanel";
import CustomerOrdersTab from "./CustomerOrdersTab";
import CustomerProductsTab from "./CustomerProductsTab";
import { BarList, Empty } from "./CustomerProfileParts";
import {
  customerSegment,
  formatDate,
  formatDateTime,
  imageUrl,
  parseIp,
  statusColor,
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
  const { data: profile, isLoading, isError, error, refetch } = useQuery(getKey(), api, {
    enabled: Boolean(userId),
    refetchOnWindowFocus: false,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["getAdminCustomerProfileApi", userId] });
  const { mutateAsync: suspendPhone } = useMutation(adminSuspendUserApi().api, { onSuccess: refresh });
  const { mutateAsync: suspendIp } = useMutation(adminSuspendUserIPApi().api, { onSuccess: refresh });

  if (isLoading) {
    return (
      <div role="status" aria-label="Loading customer">
        <PageHeader title="Customer" />
        <div className="space-y-5">
          <Skeleton className="h-16 w-full max-w-xl" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }
  if (isError || !profile) {
    return (
      <>
        <PageHeader title="Customer" />
        <Panel flush>
          <ErrorState
            message={
              (error as { response?: { data?: { message?: string } } })?.response?.data?.message ??
              "Could not load this customer."
            }
            onRetry={() => refetch()}
          />
        </Panel>
      </>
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

  const tabs: TabOption<Tab>[] = [
    { value: "overview", label: "Overview" },
    { value: "orders", label: "Orders", count: profile.orders.length },
    { value: "products", label: "Purchases", count: profile.products.length },
    { value: "activity", label: "Activity" },
    { value: "wallet", label: "Wallet and referral" },
  ];

  return (
    <div className="min-w-0">
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <Avatar
              size="md"
              name={user.name}
              picture={imageUrl(user.profilePicture)}
              className="tracking-normal"
            />
            <span className="min-w-0">{user.name || "Unnamed customer"}</span>
          </span>
        }
        status={
          <>
            <Badge tone={segment.tone}>{segment.label}</Badge>
            {user.isSuspended ? <Badge tone="danger">Blocked</Badge> : null}
            {user.suspendedIpAddress ? (
              <Badge tone="danger">IP blocked</Badge>
            ) : null}
          </>
        }
        actions={
          <>
            {phone ? (
              <Link
                to={ROUTES.ORDERS.FILTER({ phoneNumber: phone, name: "", orderId: "", orderStatus: "", page: 1 })}
                className={buttonClass("secondary")}
              >
                <FiList /> Orders in order list
              </Link>
            ) : null}
            {user.userIpAddress || user.suspendedIpAddress ? (
              <Button onClick={() => toggleBlock("ip")}>
                {user.suspendedIpAddress ? "Unblock IP" : "Block IP"}
              </Button>
            ) : null}
            <Button
              variant={user.isSuspended ? "secondary" : "danger-soft"}
              icon={<FiSlash />}
              onClick={() => toggleBlock("phone")}
            >
              {user.isSuspended ? "Unblock" : "Block"}
            </Button>
          </>
        }
      />

      <dl className="mb-5 flex flex-wrap items-start gap-x-8 gap-y-3 text-ui text-gray-900">
        {phone ? (
          <Contact label="Phone" onCopy={() => copy(phone, "Phone")}>
            <span className="font-medium tabular-nums">{phone}</span>
            <a
              href={`tel:${phone}`}
              aria-label="Call"
              title="Call"
              className={buttonClass("ghost", "sm", "ml-1 px-2!")}
            >
              <FiPhone className="size-3.5" />
            </a>
            {wa ? (
              <a
                href={`https://wa.me/${wa}`}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
                className={buttonClass("ghost", "sm", "px-2! text-emerald-700!")}
              >
                <FaWhatsapp className="size-3.5" />
              </a>
            ) : null}
          </Contact>
        ) : null}
        {user.email ? (
          <Contact label="Email" onCopy={() => copy(user.email!, "Email")}>
            <span className="break-all">{user.email}</span>
          </Contact>
        ) : null}
        {address ? (
          <Contact label="Address" onCopy={() => copy(address, "Address")}>
            <span className="max-w-md">{address}</span>
          </Contact>
        ) : null}
        <Contact label="Customer since">
          {formatDate(user.createdAt)} ({timeAgo(user.createdAt)})
          {user.signUpMethod && user.signUpMethod !== "none" ? `, with ${user.signUpMethod}` : ""}
        </Contact>
      </dl>

      <StatStrip
        className="mb-5"
        items={[
          { key: "ltv", label: "Lifetime value", value: formatTaka(stats.lifetimeValue), hint: "Delivered orders" },
          { key: "orders", label: "Orders", value: formatNumber(stats.totalOrders), hint: `${formatNumber(stats.deliveredOrders)} delivered` },
          {
            key: "average",
            label: "Average order",
            value: formatTaka(stats.averageOrderValue),
            hint: `${stats.itemsBought} items bought`,
          },
          {
            key: "success",
            label: "Success rate",
            value:
              stats.successRate === null ? (
                "–"
              ) : (
                <span
                  className={
                    stats.successRate >= 80
                      ? "text-emerald-700"
                      : stats.successRate >= 50
                        ? "text-amber-800"
                        : "text-red-700"
                  }
                >
                  {stats.successRate}%
                </span>
              ),
            hint: `${stats.lostOrders} cancelled or failed`,
          },
          {
            key: "open",
            label: "In progress",
            value: stats.openOrders,
            hint: stats.openOrders ? formatTaka(stats.openAmount) : "None open",
          },
          {
            key: "last",
            label: "Last order",
            value:
              stats.daysSinceLastOrder === null
                ? "–"
                : stats.daysSinceLastOrder === 0
                  ? "Today"
                  : `${stats.daysSinceLastOrder}d ago`,
            hint: stats.lastOrderAt ? formatDate(stats.lastOrderAt) : "Never ordered",
          },
          {
            key: "every",
            label: "Orders every",
            value: stats.averageDaysBetweenOrders === null ? "–" : `${stats.averageDaysBetweenOrders}d`,
            hint: stats.firstOrderAt ? `Since ${formatDate(stats.firstOrderAt)}` : undefined,
          },
          {
            key: "saved",
            label: "Saved",
            value: formatTaka(stats.totalDiscount),
            hint: `${user.walletPoints ?? 0} points in wallet`,
          },
        ]}
      />

      <Tabs className="mb-5" label="Customer sections" value={tab} options={tabs} onChange={setTab} />

      {tab === "overview" ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-5">
            <Panel
              title="Recent orders"
              flush
              className="overflow-hidden"
              actions={
                profile.orders.length > 5 ? (
                  <Button size="sm" variant="ghost" onClick={() => setTab("orders")}>See all {profile.orders.length}</Button>
                ) : null
              }
            >
              {profile.orders.length ? (
                <ul className="m-0 list-none p-0 divide-y divide-line">
                  {profile.orders.slice(0, 5).map((o) => (
                    <li key={o.orderId} className="m-0 flex items-center gap-3 px-5 py-2.5">
                      <Thumb src={imageUrl(o.items[0]?.image)} title={o.items[0]?.name} />
                      <div className="min-w-0 flex-1">
                        <Link
                          to={ROUTES.ORDERS.VIEW(o.orderId)}
                          target="_blank"
                          className="text-ui font-medium text-gray-900 hover:text-brand-600 hover:underline"
                        >
                          {o.orderId}
                        </Link>
                        <p className="truncate text-xs text-gray-500" title={o.items.map((i) => i.name).join("\n")}>
                          {formatDateTime(o.createdAt)}, {o.items[0]?.name ?? "no items"}
                          {o.items.length > 1 ? ` and ${o.items.length - 1} more` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col-reverse items-end gap-1 sm:flex-row sm:items-center sm:gap-3">
                        <StatusBadge status={o.orderStatus} />
                        <span className="min-w-20 text-right text-ui font-medium text-gray-900 tabular-nums">
                          {formatTaka(o.totalAmount)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>No orders yet.</Empty>
              )}
            </Panel>

            <div className="grid items-start gap-5 lg:grid-cols-2">
              <Panel title="Order status">
                {profile.statusBreakdown.length ? (
                  <BarList
                    rows={profile.statusBreakdown.map((s) => ({
                      key: s.status,
                      label: s.status,
                      value: s.count,
                      sub: formatTaka(s.amount),
                      color: statusColor(s.status),
                    }))}
                    format={formatNumber}
                  />
                ) : (
                  <Empty>No orders yet.</Empty>
                )}
              </Panel>
              <Panel
                title="Most bought"
                actions={
                  profile.products.length ? (
                    <Button size="sm" variant="ghost" onClick={() => setTab("products")}>All purchases</Button>
                  ) : null
                }
              >
                {profile.products.length ? (
                  <ul className="m-0 list-none p-0 flex flex-col gap-3">
                    {profile.products.slice(0, 5).map((p) => (
                      <li key={`${p.productId}-${p.name}`} className="m-0 flex items-center gap-3">
                        <Thumb src={imageUrl(p.image)} title={p.name} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-ui text-gray-900" title={p.name}>{p.name}</p>
                          <p className="text-xs text-gray-500">
                            {formatNumber(p.quantity)} pcs in {formatNumber(p.orders)} order{p.orders === 1 ? "" : "s"}
                          </p>
                        </div>
                        <span className="text-ui font-medium text-gray-900 tabular-nums">{formatTaka(p.amount)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>No purchases yet.</Empty>
                )}
              </Panel>
            </div>

            <Panel
              title="Recent activity"
              actions={<Button size="sm" variant="ghost" onClick={() => setTab("activity")}>Full history</Button>}
            >
              <Timeline events={profile.timeline} limit={10} />
            </Panel>
          </div>

          <div className="min-w-0 space-y-5">
            {profile.messenger ? <CustomerMessengerPanel messenger={profile.messenger} /> : null}
            <Panel title="Account">
              <DescriptionList
                items={[
                  {
                    label: "Phones used on orders",
                    value: profile.phones
                      .map((p) => `${p.phone} (${formatNumber(p.count)})`)
                      .join(", "),
                  },
                  { label: "Referral code", value: user.referralCode },
                  {
                    label: "Referred by",
                    value: user.referredBy ? (
                      <Link
                        to={ROUTES.USERS.VIEW(user.referredBy._id)}
                        className="text-brand-600 hover:underline"
                      >
                        {user.referredBy.name}{" "}
                        {user.referredBy.mobileNumber
                          ? `(${user.referredBy.mobileNumber})`
                          : ""}
                      </Link>
                    ) : null,
                  },
                  { label: "Customers they referred", value: user.referredCount },
                  { label: "Wallet points", value: user.walletPoints ?? 0 },
                  { label: "Last IP", value: parseIp(user.userIpAddress) },
                  {
                    label: "Birthday",
                    value: formatDate(user.dateOfBirth),
                    hidden: !user.dateOfBirth,
                  },
                ]}
              />
            </Panel>
            <Panel title={`Delivery addresses (${profile.addresses.length})`}>
              {profile.addresses.length ? (
                <ul className="m-0 list-none p-0 flex flex-col gap-3 text-ui">
                  {profile.addresses.map((a) => (
                    <li key={`${a.address}-${a.district}`} className="m-0">
                      <p className="text-gray-900">{[a.address, a.district, a.division].filter(Boolean).join(", ")}</p>
                      <p className="text-xs text-gray-500">
                        Used {a.count === 1 ? "once" : `${formatNumber(a.count)} times`}, last {formatDate(a.lastUsedAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>No addresses yet.</Empty>
              )}
            </Panel>
          </div>
        </div>
      ) : null}

      {tab === "orders" ? <CustomerOrdersTab orders={profile.orders} /> : null}
      {tab === "products" ? <CustomerProductsTab profile={profile} /> : null}
      {tab === "activity" ? <CustomerActivityTab profile={profile} /> : null}
      {tab === "wallet" ? <UserWalletSection userId={user._id} /> : null}
    </div>
  );
};

const Contact = ({
  label,
  onCopy,
  children,
}: {
  label: string;
  onCopy?: () => void;
  children: React.ReactNode;
}) => (
  <div className="min-w-0">
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="flex min-h-7 items-center">
      {children}
      {onCopy ? (
        <IconButton label={`Copy ${label.toLowerCase()}`} onClick={onCopy}>
          <FiCopy className="size-3.5" />
        </IconButton>
      ) : null}
    </dd>
  </div>
);

export default CustomerProfileOverview;
