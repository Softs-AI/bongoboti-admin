import { ROUTES } from "@/Routes";
import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import {
  Avatar,
  CellFigure,
  Column,
  DataTable,
  EmptyState,
  FilterBar,
  FilterSelect,
  formatNumber,
  formatTaka,
  IconButton,
  PageHeader,
  SearchField,
  StatStrip,
  formatDay,
} from "@/Components/ui";
import {
  adminSuspendUserApi,
  adminSuspendUserIPApi,
  getAdminCustomerStatsApi,
  getAdminUsersListApi,
} from "@/services/adminUsersServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import toast from "react-hot-toast";
import {
  FiCheckCircle,
  FiCopy,
  FiHash,
  FiPhone,
  FiSlash,
  FiUser,
} from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import { parseIp } from "../UserDetails/CustomerProfile/customerProfileUtils";
import { confirmationModal } from "../utils/commonModal";

const PAGE_SIZE = 20;

const SEGMENTS = [
  { value: "ordered", label: "Placed an order" },
  { value: "noOrders", label: "No orders yet" },
  { value: "delivered", label: "Has a delivered order" },
  { value: "repeat", label: "Repeat buyers (2+ delivered)" },
  { value: "hasPoints", label: "Has wallet points" },
  { value: "canRedeem", label: "Can redeem points" },
  { value: "referred", label: "Joined via referral" },
  { value: "suspended", label: "Suspended" },
];

const SORTS = [
  { value: "oldest", label: "Oldest first" },
  { value: "topSpenders", label: "Top spenders" },
  { value: "mostOrders", label: "Most orders" },
  { value: "mostPoints", label: "Most points" },
  { value: "mostCancelled", label: "Most cancellations" },
];

const formatDate = (value?: Date | string) => (value ? formatDay(value) : "");

/** Delivered share of the orders that reached an outcome. */
const successRate = (user: AdminSingleUserDetails) => {
  const delivered = Number(user.totalCompletedOrderCount ?? 0);
  const failed =
    Number(user.totalCanceledOrderCount ?? 0) +
    Number(user.totalReturnedOrderCount ?? 0);
  const settled = delivered + failed;
  return settled ? Math.round((delivered / settled) * 100) : null;
};

/** Non-zero order outcomes in words, e.g. "2 delivered, 1 cancelled". */
/** "–" until the figure is known, so a failed request never reads as zero. */
const figure = (value?: number) =>
  value === undefined ? "–" : formatNumber(value);

const orderOutcomes = (user: AdminSingleUserDetails) =>
  [
    [user.totalCompletedOrderCount, "delivered"],
    [user.totalPendingOrderCount, "pending"],
    [user.totalCanceledOrderCount, "cancelled"],
    [user.totalReturnedOrderCount, "returned"],
  ]
    .filter(([count]) => Number(count))
    .map(([count, label]) => `${formatNumber(count)} ${label}`)
    .join(", ");

const UsersOverview = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const searchParams = new URLSearchParams(useLocation().search);

  const phoneNumber = searchParams.get("phoneNumber") || "";
  const name = searchParams.get("name") || "";
  const referralCode = searchParams.get("referralCode") || "";
  const segment = searchParams.get("segment") || "all";
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page") || 1);

  const filters = { phoneNumber, name, referralCode, segment, sort };
  const goTo = (changes: Partial<typeof filters> & { page?: number }) =>
    navigate(ROUTES.USERS.FILTER({ ...filters, page: 1, ...changes }));

  const { api, getKey } = getAdminUsersListApi({
    phoneNumber,
    name,
    referralCode,
    segment: segment === "all" ? "" : segment,
    sort: sort === "newest" ? "" : sort,
    size: PAGE_SIZE,
    page,
  });
  const {
    data: users,
    isLoading,
    isError,
    isPreviousData,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });

  const statsQuery = getAdminCustomerStatsApi();
  const { data: statsData } = useQuery(statsQuery.getKey(), statsQuery.api, {
    refetchOnWindowFocus: false,
  });
  const stats = statsData?.result;

  const refreshAll = () => {
    refetch();
    queryClient.invalidateQueries({ queryKey: ["getAdminCustomerStatsApi"] });
  };

  const { api: BlockUserPhoneApi } = adminSuspendUserApi();
  const { mutateAsync: blockPhoneNumberMutedAsync } = useMutation(
    BlockUserPhoneApi,
    { onSuccess: refreshAll }
  );

  const handleSuspendUser = async (id: string, isSuspended: boolean) => {
    confirmationModal(
      isSuspended
        ? "Are you sure you want to suspend user"
        : "Are you sure you want to unblock user",
      "user",
      () =>
        toast.promise(
          blockPhoneNumberMutedAsync({ id, isSuspended }),
          {
            success: isSuspended
              ? "User Suspended Successful"
              : "User Unblocked Successful",
            error: "Error Blocking User order",
            loading: "Blocking User",
          },
          { id: "suspend-user" }
        )
    );
  };

  const { api: BlockUserIPApi } = adminSuspendUserIPApi();
  const { mutateAsync: blockIPMutedAsync } = useMutation(BlockUserIPApi, {
    onSuccess: refreshAll,
  });

  const handleSuspendIP = async (id: string, isSuspended: boolean) => {
    confirmationModal(
      isSuspended
        ? "Are you sure you want to suspend user ip address"
        : "Are you sure you want to unblock user ip address",
      "user",
      () =>
        toast.promise(
          blockIPMutedAsync({ id, isSuspended }),
          {
            success: isSuspended
              ? "User IP Suspended Successful"
              : "User IP Unblocked Successful",
            error: "Error Blocking User order",
            loading: "Blocking User",
          },
          { id: "suspend-user-ip" }
        )
    );
  };

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied`);
    } catch {
      toast.error("Could not copy");
    }
  };

  const hasFilters =
    phoneNumber || name || referralCode || segment !== "all" || sort !== "newest";
  const totalCount = users?.totalCount ?? 0;
  const minRedeemPoints = stats?.minRedeemPoints ?? 100;

  const columns: Column<AdminSingleUserDetails>[] = [
    {
      key: "customer",
      header: "Customer",
      sticky: "left",
      cell: (user) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={user.name} picture={user.profilePicture} />
          <div className="max-w-45 min-w-0">
            <Link
              to={ROUTES.USERS.VIEW(user._id)}
              title={user.name}
              className="block truncate rounded-sm font-medium text-gray-900 underline-offset-2 hover:text-brand-600 hover:underline"
            >
              {user.name || "Unnamed"}
            </Link>
            {/* One line either way, so a blocked customer keeps the row height. */}
            {user.isSuspended || user.isIpSuspended ? (
              <p
                className="text-xs font-medium whitespace-nowrap text-red-700"
                title={`Joined ${formatDate(user.createdAt)}`}
              >
                {user.isSuspended && user.isIpSuspended
                  ? "Mobile and IP blocked"
                  : user.isSuspended
                    ? "Mobile blocked"
                    : "IP blocked"}
              </p>
            ) : (
              <p className="text-xs whitespace-nowrap text-gray-500">
                Joined {formatDate(user.createdAt)}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      wideOnPhone: true,
      cell: (user) =>
        user.mobileNumber || user.email ? (
          <>
            {user.mobileNumber ? (
              <span className="flex items-center gap-0.5 text-gray-900 tabular-nums">
                {user.mobileNumber}
                <IconButton
                  label="Copy phone"
                  className="-my-1.5"
                  onClick={() => copy(user.mobileNumber, "Phone")}
                >
                  <FiCopy aria-hidden className="size-3" />
                </IconButton>
              </span>
            ) : null}
            {user.email ? (
              <p
                title={user.email}
                className="max-w-36 truncate text-xs text-gray-500"
              >
                {user.email}
              </p>
            ) : null}
          </>
        ) : null,
    },
    {
      key: "address",
      header: "Address",
      wideOnPhone: true,
      cell: (user) => {
        const ip = parseIp(user.userIpAddress);
        const address = [user.district, user.deliveryAddress]
          .filter(Boolean)
          .join(", ");
        return (
          <>
            <p className="max-w-36 truncate" title={address}>
              {address || <span className="text-gray-500">No address</span>}
            </p>
            {ip ? (
              <p className="max-w-36 truncate text-xs text-gray-500">IP {ip}</p>
            ) : null}
          </>
        );
      },
    },
    {
      key: "referral",
      header: "Referral",
      cell: (user) =>
        user.referralCode || user.referredBy ? (
          <>
            {user.referralCode}
            {user.referredBy ? (
              <Link
                to={ROUTES.USERS.VIEW(user.referredBy._id)}
                className="block max-w-28 truncate text-xs text-gray-500 hover:text-brand-600 hover:underline"
                title={`Used code ${user.referralCodeUsed}`}
              >
                Referred by {user.referredBy.name}
              </Link>
            ) : null}
          </>
        ) : null,
    },
    {
      key: "points",
      header: "Points",
      align: "right",
      cell: (user) => {
        const points = Number(user.walletPoints ?? 0);
        return (
          <CellFigure
            value={formatNumber(points)}
            meta={
              points >= minRedeemPoints ? (
                <span className="text-emerald-700">Can redeem</span>
              ) : undefined
            }
          />
        );
      },
    },
    {
      key: "orders",
      header: "Orders",
      align: "right",
      cell: (user) => (
        <CellFigure
          value={
            <>
              {formatNumber(user.totalOrderCount)}
              {Number(user.totalOrderCount) ? (
                <span className="text-gray-500">
                  {" "}
                  ({formatTaka(user.totalOrderAmount)})
                </span>
              ) : null}
            </>
          }
          meta={
            <span
              className="block max-w-32 truncate"
              title={orderOutcomes(user)}
            >
              {orderOutcomes(user)}
            </span>
          }
        />
      ),
    },
    {
      key: "spent",
      header: "Spent",
      align: "right",
      cell: (user) => {
        const rate = successRate(user);
        return (
          <CellFigure
            strong
            value={formatTaka(user.totalCompletedOrderAmount)}
            meta={
              rate === null ? undefined : (
                <span
                  className={
                    rate >= 70
                      ? "text-emerald-700"
                      : rate >= 40
                        ? "text-amber-800"
                        : "text-red-700"
                  }
                >
                  {rate}% success
                </span>
              )
            }
          />
        );
      },
    },
    {
      key: "actions",
      header: "",
      align: "right",
      sticky: "right",
      width: 56,
      cell: (user) => (
        <RowActionMenu
          label={`Actions for ${user.name || "customer"}`}
          groups={[
            [
              {
                key: "referral",
                label: "Copy referral code",
                icon: <FiCopy />,
                hidden: !user.referralCode,
                onClick: () => copy(user.referralCode ?? "", "Referral code"),
              },
            ],
            [
              {
                key: "mobile",
                label: user.isSuspended ? "Unblock mobile" : "Block mobile",
                icon: user.isSuspended ? <FiCheckCircle /> : <FiSlash />,
                danger: !user.isSuspended,
                onClick: () => handleSuspendUser(user._id, !user.isSuspended),
              },
              {
                key: "ip",
                label: user.isIpSuspended ? "Unblock IP" : "Block IP",
                icon: user.isIpSuspended ? <FiCheckCircle /> : <FiSlash />,
                danger: !user.isIpSuspended,
                onClick: () => handleSuspendIP(user._id, !user.isIpSuspended),
              },
            ],
          ]}
        />
      ),
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader title="Customers" count={users?.totalCount} />

      <StatStrip
        className="mb-3"
        items={[
          {
            key: "total",
            label: "All customers",
            value: figure(stats?.totalCustomers),
            hint: stats && `${formatNumber(stats.suspendedCustomers)} suspended`,
          },
          {
            key: "new",
            label: "New this month",
            value: figure(stats?.newThisMonth),
          },
          {
            key: "ordering",
            label: "Placed an order",
            value: figure(stats?.orderingCustomers),
            hint: stats?.totalCustomers
              ? `${Math.round(
                  (stats.orderingCustomers / stats.totalCustomers) * 100,
                )}% of all`
              : undefined,
          },
          {
            key: "repeat",
            label: "Repeat buyers",
            value: figure(stats?.repeatCustomers),
            hint: "2+ delivered orders",
          },
          {
            key: "referred",
            label: "Joined by referral",
            value: figure(stats?.referredCustomers),
          },
          {
            key: "points",
            label: "Points outstanding",
            value: figure(stats?.pointsOutstanding),
            hint:
              stats &&
              `${formatNumber(stats.customersCanRedeem)} can redeem (${minRedeemPoints}+)`,
          },
        ]}
      />

      <FilterBar
        search={{
          icon: <FiPhone />,
          inputMode: "tel",
          placeholder: "Phone number",
          value: phoneNumber,
          onSubmit: (value) => goTo({ phoneNumber: value }),
          className: "min-w-0 max-sm:flex-1 sm:w-44",
        }}
        foldedCount={
          [name, referralCode, segment !== "all", sort !== "newest"].filter(
            Boolean,
          ).length
        }
        onClear={hasFilters ? () => navigate(ROUTES.USERS.HOME) : undefined}
      >
        <SearchField
          icon={<FiUser />}
          placeholder="Customer name"
          value={name}
          onSubmit={(value) => goTo({ name: value })}
          className="w-full sm:w-44"
        />
        <SearchField
          icon={<FiHash />}
          placeholder="Referral code"
          value={referralCode}
          onSubmit={(value) => goTo({ referralCode: value })}
          className="w-full sm:w-44"
        />
        <FilterSelect
          value={segment === "all" ? "" : segment}
          allLabel="All customers"
          options={SEGMENTS}
          onChange={(value) => goTo({ segment: value || "all" })}
        />
        <FilterSelect
          value={sort === "newest" ? "" : sort}
          allLabel="Newest first"
          options={SORTS}
          onChange={(value) => goTo({ sort: value || "newest" })}
        />
      </FilterBar>

      <DataTable
        fill
        label="Customers"
        rows={users?.results ?? []}
        rowKey={(user) => user._id}
        columns={columns}
        loading={isLoading}
        fetching={isPreviousData}
        error={isError ? "Customers could not be loaded." : undefined}
        onRetry={() => refetch()}
        minWidth={1040}
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: totalCount,
          totalPages: Number(users?.totalPage) || 1,
          onPageChange: (nextPage) => goTo({ page: nextPage }),
        }}
        empty={
          <EmptyState
            title={hasFilters ? "No matching customers" : "No customers yet"}
            message={
              hasFilters
                ? "Try a different search or clear the filters."
                : "People who sign up on the store will be listed here."
            }
          />
        }
      />
    </div>
  );
};

export default UsersOverview;
