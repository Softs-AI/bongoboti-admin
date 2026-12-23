import { ROUTES } from "@/Routes";
import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  PageHeader,
  StatStrip,
  TableSkeleton,
  Toolbar,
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
  FiEye,
  FiHash,
  FiPhone,
  FiSlash,
  FiUser,
} from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AdminListFooter,
  AdminTable,
  AdminTableWrap,
  adminListPageClass,
  adminRowClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "../ReusableComponents/AdminTable/AdminTable";
import {
  SearchField,
  SelectField,
} from "../ReusableComponents/FilterControls/FilterControls";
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

const taka = (value?: number) =>
  `৳${Number(value ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const formatDate = (value?: Date | string) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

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
const orderOutcomes = (user: AdminSingleUserDetails) =>
  [
    [user.totalCompletedOrderCount, "delivered"],
    [user.totalPendingOrderCount, "pending"],
    [user.totalCanceledOrderCount, "cancelled"],
    [user.totalReturnedOrderCount, "returned"],
  ]
    .filter(([count]) => Number(count))
    .map(([count, label]) => `${count} ${label}`)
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

  return (
    <div className={`${adminListPageClass} max-md:h-auto`}>
      <PageHeader title="Customers" count={totalCount.toLocaleString()} />

      <StatStrip
        className="mb-4"
        items={[
          {
            key: "total",
            label: "All customers",
            value: (stats?.totalCustomers ?? 0).toLocaleString(),
            hint: `${stats?.suspendedCustomers ?? 0} suspended`,
          },
          {
            key: "new",
            label: "New this month",
            value: (stats?.newThisMonth ?? 0).toLocaleString(),
          },
          {
            key: "ordering",
            label: "Placed an order",
            value: (stats?.orderingCustomers ?? 0).toLocaleString(),
            hint: stats?.totalCustomers
              ? `${Math.round(
                  (stats.orderingCustomers / stats.totalCustomers) * 100,
                )}% of all`
              : undefined,
          },
          {
            key: "repeat",
            label: "Repeat buyers",
            value: (stats?.repeatCustomers ?? 0).toLocaleString(),
            hint: "2+ delivered orders",
          },
          {
            key: "referred",
            label: "Joined by referral",
            value: (stats?.referredCustomers ?? 0).toLocaleString(),
          },
          {
            key: "points",
            label: "Points outstanding",
            value: (stats?.pointsOutstanding ?? 0).toLocaleString(),
            hint: `${stats?.customersCanRedeem ?? 0} can redeem (${minRedeemPoints}+)`,
          },
        ]}
      />

      <Toolbar>
        <SearchField
          icon={FiPhone}
          placeholder="Phone number"
          value={phoneNumber}
          onSubmit={(value) => goTo({ phoneNumber: value })}
          className="w-full sm:w-44"
        />
        <SearchField
          icon={FiUser}
          placeholder="Customer name"
          value={name}
          onSubmit={(value) => goTo({ name: value })}
          className="w-full sm:w-44"
        />
        <SearchField
          icon={FiHash}
          placeholder="Referral code"
          value={referralCode}
          onSubmit={(value) => goTo({ referralCode: value })}
          className="w-full sm:w-44"
        />
        <SelectField
          value={segment === "all" ? "" : segment}
          allLabel="All customers"
          options={SEGMENTS}
          onChange={(value) => goTo({ segment: value || "all" })}
        />
        <SelectField
          value={sort === "newest" ? "" : sort}
          allLabel="Newest first"
          options={SORTS}
          onChange={(value) => goTo({ sort: value || "newest" })}
        />
        {hasFilters ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(ROUTES.USERS.HOME)}
          >
            Clear filters
          </Button>
        ) : null}
      </Toolbar>

      <AdminTableWrap>
        {isLoading ? (
          <TableSkeleton rows={10} />
        ) : isError ? (
          <ErrorState
            message="Customers could not be loaded."
            onRetry={() => refetch()}
          />
        ) : !users?.results?.length ? (
          <EmptyState
            title={hasFilters ? "No matching customers" : "No customers yet"}
            message={
              hasFilters
                ? "Try a different search or clear the filters."
                : "People who sign up on the store will be listed here."
            }
          />
        ) : (
          <AdminTable minWidth="min-w-[1040px]">
            <thead>
              <tr>
                <th className={`${adminTh} w-10`}>#</th>
                <th className={adminTh}>Customer</th>
                <th className={adminTh}>Contact</th>
                <th className={adminTh}>Address</th>
                <th className={adminTh}>Referral</th>
                <th className={adminThRight}>Points</th>
                <th className={adminThRight}>Orders</th>
                <th className={adminThRight}>Spent</th>
                <th className={adminThRight}>Success</th>
                <th className={adminTh}>Status</th>
                <th className={`${adminTh} w-12`}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {users.results.map((user: AdminSingleUserDetails, index) => {
                const ip = parseIp(user.userIpAddress);
                const rate = successRate(user);
                const points = Number(user.walletPoints ?? 0);
                const outcomes = orderOutcomes(user);
                const address = [user.district, user.deliveryAddress]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <tr key={user._id} className={adminRowClass()}>
                    <td className={`${adminTd} text-xs text-gray-500`}>
                      {(page - 1) * PAGE_SIZE + index + 1}
                    </td>

                    <td className={adminTd}>
                      <Link
                        to={ROUTES.USERS.VIEW(user._id)}
                        className="group flex items-center gap-2.5"
                      >
                        {user.profilePicture ? (
                          <img
                            src={user.profilePicture}
                            alt=""
                            className="size-8 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <span
                            aria-hidden
                            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-600 uppercase"
                          >
                            {user.name?.trim()?.[0] ?? <FiUser />}
                          </span>
                        )}
                        <span className="min-w-0">
                          <span
                            title={user.name}
                            className="block max-w-[180px] truncate font-medium text-gray-900 group-hover:text-brand-600 group-hover:underline"
                          >
                            {user.name || "Unnamed"}
                          </span>
                          <span className="block text-xs text-gray-500">
                            Joined {formatDate(user.createdAt)}
                          </span>
                        </span>
                      </Link>
                    </td>

                    <td className={adminTd}>
                      {user.mobileNumber ? (
                        <CopyValue
                          value={user.mobileNumber}
                          label="phone"
                          onCopy={() => copy(user.mobileNumber, "Phone")}
                        />
                      ) : (
                        "–"
                      )}
                      {user.email ? (
                        <p
                          title={user.email}
                          className="max-w-[200px] truncate text-xs text-gray-500"
                        >
                          {user.email}
                        </p>
                      ) : null}
                    </td>

                    <td className={adminTd}>
                      <p className="max-w-[220px] truncate" title={address}>
                        {address || (
                          <span className="text-gray-500">No address</span>
                        )}
                      </p>
                      {ip ? (
                        <p className="max-w-[220px] truncate text-xs text-gray-500">
                          IP {ip}
                        </p>
                      ) : null}
                    </td>

                    <td className={adminTd}>
                      {user.referralCode ? (
                        <CopyValue
                          value={user.referralCode}
                          label="referral code"
                          onCopy={() =>
                            copy(user.referralCode ?? "", "Referral code")
                          }
                        />
                      ) : (
                        <span className="text-gray-500">–</span>
                      )}
                      {user.referredBy ? (
                        <Link
                          to={ROUTES.USERS.VIEW(user.referredBy._id)}
                          className="block max-w-[160px] truncate text-xs text-gray-500 hover:text-brand-600 hover:underline"
                          title={`Used code ${user.referralCodeUsed}`}
                        >
                          Referred by {user.referredBy.name}
                        </Link>
                      ) : null}
                    </td>

                    <td className={adminTdRight}>
                      <span className={points ? "text-gray-900" : "text-gray-500"}>
                        {points.toLocaleString()}
                      </span>
                      {points >= minRedeemPoints ? (
                        <p className="text-xs text-emerald-700">Can redeem</p>
                      ) : null}
                    </td>

                    <td className={adminTdRight}>
                      <p className="text-gray-900">
                        {user.totalOrderCount ?? 0}
                        {Number(user.totalOrderCount) ? (
                          <span className="text-gray-500">
                            {" "}
                            ({taka(user.totalOrderAmount)})
                          </span>
                        ) : null}
                      </p>
                      {outcomes ? (
                        <p className="text-xs text-gray-500">{outcomes}</p>
                      ) : null}
                    </td>

                    <td className={adminTdRight}>
                      <p className="font-medium text-gray-900">
                        {taka(user.totalCompletedOrderAmount)}
                      </p>
                      {Number(user.totalCompletedOrderCount) > 1 ? (
                        <p className="text-xs text-gray-500">Repeat buyer</p>
                      ) : null}
                    </td>

                    <td className={adminTdRight}>
                      {rate === null ? (
                        <span className="text-gray-500">–</span>
                      ) : (
                        <span
                          className={
                            rate >= 70
                              ? "text-emerald-700"
                              : rate >= 40
                                ? "text-amber-800"
                                : "text-red-700"
                          }
                        >
                          {rate}%
                        </span>
                      )}
                    </td>

                    <td className={adminTd}>
                      {user.isSuspended || user.isIpSuspended ? (
                        <div className="flex flex-col items-start gap-1">
                          {user.isSuspended ? (
                            <Badge tone="danger">Mobile blocked</Badge>
                          ) : null}
                          {user.isIpSuspended ? (
                            <Badge tone="danger">IP blocked</Badge>
                          ) : null}
                        </div>
                      ) : (
                        <span className="text-gray-500">Active</span>
                      )}
                    </td>

                    <td className={adminTdRight}>
                      <RowActionMenu
                        label={`Actions for ${user.name || "customer"}`}
                        groups={[
                          [
                            {
                              key: "view",
                              label: "See details",
                              icon: <FiEye />,
                              to: ROUTES.USERS.VIEW(user._id),
                            },
                          ],
                          [
                            {
                              key: "mobile",
                              label: user.isSuspended
                                ? "Unblock mobile"
                                : "Block mobile",
                              icon: user.isSuspended ? (
                                <FiCheckCircle />
                              ) : (
                                <FiSlash />
                              ),
                              danger: !user.isSuspended,
                              onClick: () =>
                                handleSuspendUser(user._id, !user.isSuspended),
                            },
                            {
                              key: "ip",
                              label: user.isIpSuspended
                                ? "Unblock IP"
                                : "Block IP",
                              icon: user.isIpSuspended ? (
                                <FiCheckCircle />
                              ) : (
                                <FiSlash />
                              ),
                              danger: !user.isIpSuspended,
                              onClick: () =>
                                handleSuspendIP(user._id, !user.isIpSuspended),
                            },
                          ],
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </AdminTable>
        )}
      </AdminTableWrap>

      <AdminListFooter
        totalCount={totalCount}
        page={page}
        pageSize={PAGE_SIZE}
        totalPages={Number(users?.totalPage) || 1}
        onPageChange={(nextPage) => goTo({ page: nextPage })}
        emptyLabel="No customers"
      />
    </div>
  );
};

const CopyValue = ({
  value,
  label,
  onCopy,
}: {
  value: string;
  label: string;
  onCopy: () => void;
}) => (
  <button
    type="button"
    onClick={onCopy}
    title={`Copy ${label}`}
    className="group inline-flex items-center gap-1.5 text-gray-900 tabular-nums hover:text-brand-600"
  >
    {value}
    <FiCopy
      aria-hidden
      className="size-3 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
    />
  </button>
);

export default UsersOverview;
