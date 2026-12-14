import { NoCartItemFound } from "@/Components/ReusableComponents/NoResultFound/NoResultFound";
import { ROUTES } from "@/Routes";
import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import {
  adminSuspendUserApi,
  adminSuspendUserIPApi,
  getAdminCustomerStatsApi,
  getAdminUsersListApi,
} from "@/services/adminUsersServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Menu } from "@headlessui/react";
import { IconType } from "react-icons";
import { BiDotsVertical } from "react-icons/bi";
import { FaMobileAlt } from "react-icons/fa";
import {
  FiAward,
  FiCopy,
  FiEye,
  FiGift,
  FiRepeat,
  FiShoppingBag,
  FiStar,
  FiUserPlus,
  FiUsers,
} from "react-icons/fi";
import { MdBlock, MdCheckCircle } from "react-icons/md";
import toast from "react-hot-toast";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ProductsListSkeleton from "../ReusableComponents/Loaders/ProductListSkeleton";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import ReusableFilterInput from "../ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import { confirmationModal } from "../utils/commonModal";

const PAGE_SIZE = 20;
const DEFAULT_AVATAR =
  "https://png.pngtree.com/element_our/20190604/ourmid/pngtree-user-avatar-boy-image_1482937.jpg";

const SEGMENTS = [
  { value: "all", label: "All customers" },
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
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "topSpenders", label: "Top spenders" },
  { value: "mostOrders", label: "Most orders" },
  { value: "mostPoints", label: "Most points" },
  { value: "mostCancelled", label: "Most cancellations" },
];

const taka = (value?: number) =>
  `৳${Number(value ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

/** userIpAddress is stored either as a plain IP or as {"at","value"} JSON. */
const parseIp = (raw?: string) => {
  if (!raw) return "";
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed?.value === "string" ? parsed.value : raw;
  } catch {
    return raw;
  }
};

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

const rateTone = (rate: number) =>
  rate >= 70 ? "bg-emerald-500" : rate >= 40 ? "bg-amber-500" : "bg-rose-500";

const StatCard = ({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: IconType;
  tone: string;
}) => (
  <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${tone}`}
    >
      <Icon />
    </div>
    <div className="min-w-0">
      <p className="truncate text-xs text-gray-500">{label}</p>
      <p className="text-lg font-bold leading-tight text-gray-900">{value}</p>
      {hint && <p className="truncate text-[11px] text-gray-400">{hint}</p>}
    </div>
  </div>
);

const MiniStat = ({
  label,
  count,
  tone,
}: {
  label: string;
  count?: number;
  tone: string;
}) => (
  <span
    className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${tone}`}
    title={label}
  >
    {label[0]} {count ?? 0}
  </span>
);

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
  const from = totalCount ? (page - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(page * PAGE_SIZE, totalCount);

  return (
    <div className="space-y-3">
      {/* Headline numbers */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total customers"
          value={(stats?.totalCustomers ?? 0).toLocaleString()}
          hint={`${stats?.suspendedCustomers ?? 0} suspended`}
          icon={FiUsers}
          tone="bg-orange-50 text-orange-600"
        />
        <StatCard
          label="New this month"
          value={(stats?.newThisMonth ?? 0).toLocaleString()}
          icon={FiUserPlus}
          tone="bg-sky-50 text-sky-600"
        />
        <StatCard
          label="Ordering customers"
          value={(stats?.orderingCustomers ?? 0).toLocaleString()}
          hint={
            stats?.totalCustomers
              ? `${Math.round(
                  (stats.orderingCustomers / stats.totalCustomers) * 100
                )}% of all`
              : undefined
          }
          icon={FiShoppingBag}
          tone="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          label="Repeat buyers"
          value={(stats?.repeatCustomers ?? 0).toLocaleString()}
          hint="2+ delivered orders"
          icon={FiRepeat}
          tone="bg-violet-50 text-violet-600"
        />
        <StatCard
          label="Joined via referral"
          value={(stats?.referredCustomers ?? 0).toLocaleString()}
          icon={FiGift}
          tone="bg-pink-50 text-pink-600"
        />
        <StatCard
          label="Points outstanding"
          value={(stats?.pointsOutstanding ?? 0).toLocaleString()}
          hint={`${stats?.customersCanRedeem ?? 0} can redeem (${
            stats?.minRedeemPoints ?? 100
          }+)`}
          icon={FiStar}
          tone="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-100 bg-white p-2 shadow-sm">
        <div className="w-[170px]">
          <ReusableFilterInput
            previousValue={phoneNumber}
            handleClick={(value: string) => goTo({ phoneNumber: value })}
            placeholder="Phone number"
          />
        </div>
        <div className="w-[170px]">
          <ReusableFilterInput
            previousValue={name}
            handleClick={(value: string) => goTo({ name: value })}
            placeholder="Customer name"
          />
        </div>
        <div className="w-[150px]">
          <ReusableFilterInput
            previousValue={referralCode}
            handleClick={(value: string) => goTo({ referralCode: value })}
            placeholder="Referral code"
          />
        </div>
        <select
          value={segment}
          onChange={(e) => goTo({ segment: e.target.value })}
          className="rounded border border-gray-300 px-2 py-1.5 text-sm"
        >
          {SEGMENTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => goTo({ sort: e.target.value })}
          className="rounded border border-gray-300 px-2 py-1.5 text-sm"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              Sort: {s.label}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button
            type="button"
            onClick={() => navigate(ROUTES.USERS.HOME)}
            className="text-sm font-medium text-gray-500 hover:text-red-600"
          >
            Clear filters
          </button>
        )}
        <span className="ml-auto text-xs text-gray-500">
          {totalCount.toLocaleString()} customers
        </span>
      </div>

      {/* Table */}
      <div className="h-[62vh] overflow-auto rounded-xl border border-gray-100 bg-white shadow-sm">
        {!isLoading ? (
          users?.results?.length ? (
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="sticky top-0 z-10 bg-gray-50 text-[11px] uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">Customer</th>
                  <th className="px-3 py-2.5 font-semibold">Contact</th>
                  <th className="px-3 py-2.5 font-semibold">Referral</th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Points
                  </th>
                  <th className="px-3 py-2.5 font-semibold">Orders</th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Spent
                  </th>
                  <th className="px-3 py-2.5 font-semibold">Success</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.results.map((user: AdminSingleUserDetails, index) => {
                  const ip = parseIp(user.userIpAddress);
                  const rate = successRate(user);
                  const points = Number(user.walletPoints ?? 0);
                  const suspended = user.isSuspended || user.isIpSuspended;
                  return (
                    <tr
                      key={user._id}
                      className={`align-top transition hover:bg-orange-50/40 ${
                        suspended ? "bg-red-50/40" : ""
                      }`}
                    >
                      <td className="px-3 py-3 text-xs text-gray-400">
                        {(page - 1) * PAGE_SIZE + index + 1}
                      </td>

                      {/* Customer */}
                      <td className="px-3 py-3">
                        <Link
                          to={ROUTES.USERS.VIEW(user._id)}
                          className="flex items-center gap-3"
                        >
                          <img
                            src={user.profilePicture || DEFAULT_AVATAR}
                            alt=""
                            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-gray-200"
                          />
                          <div className="min-w-0">
                            <p className="max-w-[180px] truncate font-semibold text-gray-900 hover:text-orange-600">
                              {user.name}
                            </p>
                            <p className="text-[11px] text-gray-400">
                              Joined {formatDate(user.createdAt)}
                            </p>
                          </div>
                        </Link>
                      </td>

                      {/* Contact */}
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => copy(user.mobileNumber, "Phone")}
                          className="font-medium text-gray-800 hover:text-orange-600"
                          title="Copy phone"
                        >
                          {user.mobileNumber || "—"}
                        </button>
                        {user.email && (
                          <p className="max-w-[200px] truncate text-[11px] text-gray-500">
                            {user.email}
                          </p>
                        )}
                        <p
                          className="max-w-[220px] truncate text-[11px] text-gray-400"
                          title={user.deliveryAddress}
                        >
                          {[user.district, user.deliveryAddress]
                            .filter(Boolean)
                            .join(" · ") || "No address"}
                        </p>
                        {ip && (
                          <p className="font-mono text-[10px] text-gray-400">
                            IP {ip}
                          </p>
                        )}
                      </td>

                      {/* Referral */}
                      <td className="px-3 py-3">
                        {user.referralCode ? (
                          <button
                            type="button"
                            onClick={() =>
                              copy(user.referralCode ?? "", "Referral code")
                            }
                            className="inline-flex items-center gap-1.5 rounded-md bg-orange-50 px-2 py-1 font-mono text-xs font-bold tracking-widest text-orange-700 hover:bg-orange-100"
                            title="Copy referral code"
                          >
                            {user.referralCode}
                            <FiCopy className="text-orange-400" />
                          </button>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                        {user.referredBy && (
                          <Link
                            to={ROUTES.USERS.VIEW(user.referredBy._id)}
                            className="mt-1 block max-w-[160px] truncate text-[11px] text-pink-600 hover:underline"
                            title={`Used code ${user.referralCodeUsed}`}
                          >
                            ↳ by {user.referredBy.name}
                          </Link>
                        )}
                      </td>

                      {/* Points */}
                      <td className="px-3 py-3 text-right">
                        <span
                          className={`font-bold ${
                            points >= (stats?.minRedeemPoints ?? 100)
                              ? "text-emerald-600"
                              : points > 0
                                ? "text-gray-900"
                                : "text-gray-300"
                          }`}
                        >
                          {points.toLocaleString()}
                        </span>
                        {points >= (stats?.minRedeemPoints ?? 100) && (
                          <p className="text-[10px] font-medium text-emerald-600">
                            can redeem
                          </p>
                        )}
                      </td>

                      {/* Orders */}
                      <td className="px-3 py-3">
                        <p className="font-semibold text-gray-900">
                          {user.totalOrderCount ?? 0}{" "}
                          <span className="text-xs font-normal text-gray-400">
                            orders · {taka(user.totalOrderAmount)}
                          </span>
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1">
                          <MiniStat
                            label="Delivered"
                            count={user.totalCompletedOrderCount}
                            tone="bg-emerald-50 text-emerald-700"
                          />
                          <MiniStat
                            label="Pending"
                            count={user.totalPendingOrderCount}
                            tone="bg-amber-50 text-amber-700"
                          />
                          <MiniStat
                            label="Cancelled"
                            count={user.totalCanceledOrderCount}
                            tone="bg-rose-50 text-rose-700"
                          />
                          <MiniStat
                            label="Returned"
                            count={user.totalReturnedOrderCount}
                            tone="bg-violet-50 text-violet-700"
                          />
                        </div>
                      </td>

                      {/* Spent (delivered) */}
                      <td className="px-3 py-3 text-right">
                        <p className="font-semibold text-gray-900">
                          {taka(user.totalCompletedOrderAmount)}
                        </p>
                        {Number(user.totalCompletedOrderCount) > 1 && (
                          <p className="inline-flex items-center gap-0.5 text-[10px] font-medium text-violet-600">
                            <FiAward /> repeat
                          </p>
                        )}
                      </td>

                      {/* Delivery success */}
                      <td className="px-3 py-3">
                        {rate === null ? (
                          <span className="text-xs text-gray-300">—</span>
                        ) : (
                          <div className="w-20">
                            <p className="text-xs font-semibold text-gray-700">
                              {rate}%
                            </p>
                            <div className="mt-1 h-1.5 rounded-full bg-gray-100">
                              <div
                                className={`h-1.5 rounded-full ${rateTone(rate)}`}
                                style={{ width: `${rate}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-3 py-3">
                        {suspended ? (
                          <div className="flex flex-col gap-1">
                            {user.isSuspended && (
                              <span className="w-fit rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
                                Mobile blocked
                              </span>
                            )}
                            {user.isIpSuspended && (
                              <span className="w-fit rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
                                IP blocked
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                            Active
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={ROUTES.USERS.VIEW(user._id)}
                            className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-orange-600"
                            title="See details"
                          >
                            <FiEye />
                          </Link>
                          <Menu
                            as="div"
                            className="relative inline-block text-left"
                          >
                            <Menu.Button className="rounded-md p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900">
                              <BiDotsVertical size={18} />
                            </Menu.Button>
                            <Menu.Items
                              anchor="bottom end"
                              transition
                              className="z-[60] w-56 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 transition duration-100 ease-out [--anchor-gap:8px] focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
                            >
                              <div className="space-y-1 p-2">
                                <Menu.Item>
                                  {({ active }) => (
                                    <button
                                      onClick={() =>
                                        handleSuspendIP(
                                          user._id,
                                          !user.isIpSuspended
                                        )
                                      }
                                      className={`flex w-full items-center gap-2 rounded px-3 py-2 text-sm font-medium transition-colors ${
                                        active
                                          ? user.isIpSuspended
                                            ? "bg-green-600 text-white"
                                            : "bg-red-600 text-white"
                                          : "text-gray-700"
                                      }`}
                                    >
                                      {user.isIpSuspended ? (
                                        <>
                                          <MdCheckCircle /> Unblock IP
                                        </>
                                      ) : (
                                        <>
                                          <MdBlock /> Block IP
                                        </>
                                      )}
                                    </button>
                                  )}
                                </Menu.Item>
                                <Menu.Item>
                                  {({ active }) => (
                                    <button
                                      onClick={() =>
                                        handleSuspendUser(
                                          user._id,
                                          !user.isSuspended
                                        )
                                      }
                                      className={`flex w-full items-center gap-2 rounded px-3 py-2 text-sm font-medium transition-colors ${
                                        active
                                          ? user.isSuspended
                                            ? "bg-green-600 text-white"
                                            : "bg-red-600 text-white"
                                          : "text-gray-700"
                                      }`}
                                    >
                                      {user.isSuspended ? (
                                        <>
                                          <MdCheckCircle /> Unblock mobile
                                        </>
                                      ) : (
                                        <>
                                          <FaMobileAlt /> Block mobile
                                        </>
                                      )}
                                    </button>
                                  )}
                                </Menu.Item>
                              </div>
                            </Menu.Items>
                          </Menu>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <NoCartItemFound />
          )
        ) : (
          <ProductsListSkeleton />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-gray-500">
          {totalCount
            ? `Showing ${from}-${to} of ${totalCount.toLocaleString()}`
            : ""}
        </span>
        {users?.totalPage && users.totalPage > 1 ? (
          <div>
            <CustomPagination
              currentPage={page}
              totalPages={Number(users.totalPage) ?? 1}
              handlePageChange={(nextPage: number) => goTo({ page: nextPage })}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default UsersOverview;
