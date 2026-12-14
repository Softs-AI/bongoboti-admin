import {
  NotificationIcon,
  SeverityBadge,
} from "@/Components/NotificationComponents/notificationUi";
import {
  formatDateTime,
  NOTIFICATION_ROLES,
  timeAgo,
  TYPE_LABELS,
} from "@/Components/NotificationComponents/notificationUtils";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AWS_IMAGE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import {
  getNotificationDetailsApi,
  markNotificationReadApi,
  markNotificationUnreadApi,
  NotificationPerson,
  NOTIFICATIONS_KEY,
} from "@/services/notificationServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useContext } from "react";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiClock,
  FiExternalLink,
  FiEye,
  FiEyeOff,
  FiMail,
  FiUser,
} from "react-icons/fi";
import { Link, useNavigate, useParams } from "react-router-dom";

const META_LABELS: Record<string, string> = {
  customerName: "Customer",
  phoneNumber: "Phone",
  orderStatus: "Order status",
  totalAmount: "Total amount",
  paidAmount: "Paid amount",
  itemCount: "Items",
  note: "Status note",
  sku: "SKU",
  brand: "Brand",
  category: "Category",
  price: "Price",
  discountPrice: "Discount price",
  availableQuantity: "Stock at deletion",
  slug: "Slug",
};

const avatarOf = (person?: NotificationPerson | null) => {
  const pic = person?.profilePicture;
  if (!pic) return "";
  return pic.includes("http") ? pic : `${AWS_IMAGE_URL}/${pic}`;
};

const Avatar = ({ person }: { person?: NotificationPerson | null }) => {
  const src = avatarOf(person);
  return src ? (
    <img src={src} alt="" className="size-8 shrink-0 rounded-full object-cover" />
  ) : (
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#8a1538]/10 text-xs font-semibold text-[#8a1538] uppercase">
      {(person?.name ?? "?").slice(0, 1)}
    </span>
  );
};

const NotificationDetailsPage = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { userDetails }: ContextDataType = useContext(DataContext);
  const allowed = NOTIFICATION_ROLES.includes(userDetails?.role ?? "");

  const { api, getKey } = getNotificationDetailsApi(id);
  const { data, isLoading, isError } = useQuery(getKey(), api, {
    enabled: allowed && Boolean(id),
    // Opening marks it read on the server: refresh the badge and lists.
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: [NOTIFICATIONS_KEY],
        predicate: (query) => query.queryKey[1] !== "details",
      }),
  });

  const markUnread = useMutation(() => markNotificationUnreadApi(id), {
    onSuccess: () => {
      toast.success("Marked as unread");
      queryClient.invalidateQueries({
        queryKey: [NOTIFICATIONS_KEY],
        predicate: (query) => query.queryKey[1] !== "details",
      });
      navigate(ROUTES.NOTIFICATIONS.HOME);
    },
  });
  const markRead = useMutation(() => markNotificationReadApi(id), {
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_KEY] }),
  });

  if (userDetails && !allowed) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
        Notifications are available to admins only.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-xl bg-gray-100" />
        <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
      </div>
    );
  }

  const item = data?.result;
  if (isError || !item) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <p className="text-sm font-medium text-gray-700">
          Notification not found
        </p>
        <Link
          to={ROUTES.NOTIFICATIONS.HOME}
          className="mt-3 inline-block text-sm font-semibold text-[#8a1538]"
        >
          Back to notifications
        </Link>
      </div>
    );
  }

  const metaEntries = Object.entries(item.meta ?? {}).filter(
    ([key, value]) =>
      key !== "mainImageUrl" && value !== "" && value !== null && value !== undefined,
  );
  const image = item.meta?.mainImageUrl
    ? String(item.meta.mainImageUrl).includes("http")
      ? item.meta.mainImageUrl
      : `${AWS_IMAGE_URL}/${item.meta.mainImageUrl}`
    : "";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to={ROUTES.NOTIFICATIONS.HOME}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-[#8a1538]"
        >
          <FiArrowLeft className="size-4" /> All notifications
        </Link>
        <div className="flex gap-2">
          {item.isRead ? (
            <button
              type="button"
              disabled={markUnread.isLoading}
              onClick={() => markUnread.mutate()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-[#8a1538] hover:text-[#8a1538] disabled:opacity-50"
            >
              <FiMail className="size-3.5" /> Mark as unread
            </button>
          ) : (
            <button
              type="button"
              disabled={markRead.isLoading}
              onClick={() => markRead.mutate()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-[#8a1538] hover:text-[#8a1538] disabled:opacity-50"
            >
              <FiCheck className="size-3.5" /> Mark as read
            </button>
          )}
          {item.link && (
            <Link
              to={item.link}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8a1538] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#850f2c]"
            >
              <FiExternalLink className="size-3.5" /> Open{" "}
              {item.entityType === "order" ? "order" : "product"}
            </Link>
          )}
        </div>
      </div>

      {/* summary */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-start gap-4">
          <NotificationIcon
            type={item.type}
            severity={item.severity}
            className="size-12"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold text-gray-900">
                {item.title}
              </h1>
              <SeverityBadge severity={item.severity} />
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600">
                {TYPE_LABELS[item.type] ?? item.type}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-gray-700">{item.message}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-500">
              <span className="inline-flex items-center gap-1">
                <FiClock className="size-3.5" /> {formatDateTime(item.createdAt)} (
                {timeAgo(item.createdAt)})
              </span>
              <span className="inline-flex items-center gap-1">
                <FiUser className="size-3.5" />
                {item.actor?.name ?? item.actorName ?? "Unknown"}
                {item.actorRole ? ` · ${item.actorRole}` : ""}
              </span>
              {item.entityLabel && (
                <span>
                  {item.entityType === "order" ? "Order" : "Product"}:{" "}
                  <span className="font-medium text-gray-700">
                    {item.entityLabel}
                  </span>
                  {item.entityType === "product" && item.entityId
                    ? ` (${item.entityId})`
                    : ""}
                </span>
              )}
            </div>
          </div>
          {image && (
            <img
              src={image}
              alt=""
              className="hidden size-20 shrink-0 rounded-lg border border-gray-100 object-cover sm:block"
            />
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* changes + context */}
        <div className="space-y-4 lg:col-span-2">
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="border-b border-gray-100 px-5 py-3">
              <h2 className="text-sm font-semibold text-gray-900">
                What changed
              </h2>
            </div>
            {item.changes?.length ? (
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500">
                  <tr>
                    <th className="px-5 py-2 font-medium">Field</th>
                    <th className="px-3 py-2 font-medium">Before</th>
                    <th className="w-6 px-1 py-2" />
                    <th className="px-3 py-2 font-medium">After</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {item.changes.map((change, index) => (
                    <tr key={`${change.field}-${index}`} className="align-top">
                      <td className="px-5 py-2.5 font-medium whitespace-nowrap text-gray-800">
                        {change.label}
                      </td>
                      <td className="px-3 py-2.5 break-words text-red-700">
                        <span className="rounded bg-red-50 px-1.5 py-0.5">
                          {change.from || "—"}
                        </span>
                      </td>
                      <td className="px-1 py-2.5 text-gray-400">
                        <FiArrowRight className="size-3.5" />
                      </td>
                      <td className="px-3 py-2.5 break-words text-emerald-700">
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5">
                          {change.to || "—"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="px-5 py-6 text-sm text-gray-500">
                {item.type === "product_deleted"
                  ? "The product was deleted. Its last details are listed below."
                  : "No field-level changes were recorded."}
              </p>
            )}
          </div>

          {metaEntries.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white">
              <div className="border-b border-gray-100 px-5 py-3">
                <h2 className="text-sm font-semibold text-gray-900">
                  {item.entityType === "order" ? "Order snapshot" : "Product snapshot"}
                </h2>
              </div>
              <dl className="grid gap-x-6 gap-y-3 p-5 text-sm sm:grid-cols-2">
                {metaEntries.map(([key, value]) => (
                  <div key={key}>
                    <dt className="text-xs text-gray-500">
                      {META_LABELS[key] ?? key}
                    </dt>
                    <dd className="font-medium break-words text-gray-800">
                      {String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        {/* read receipts */}
        <div className="space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                <FiEye className="size-4 text-emerald-600" /> Read by
              </h2>
              <span className="text-xs text-gray-500">{item.readBy.length}</span>
            </div>
            {item.readBy.length ? (
              <ul className="divide-y divide-gray-50">
                {item.readBy.map((entry) => (
                  <li key={entry.user._id} className="flex items-center gap-3 px-5 py-2.5">
                    <Avatar person={entry.user} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-800">
                        {entry.user.name}
                        {entry.user._id === userDetails?._id ? " (you)" : ""}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {entry.user.role} · {formatDateTime(entry.readAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-sm text-gray-500">Nobody yet.</p>
            )}
          </div>

          <div className="rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                <FiEyeOff className="size-4 text-amber-600" /> Not read yet
              </h2>
              <span className="text-xs text-gray-500">{item.notReadBy.length}</span>
            </div>
            {item.notReadBy.length ? (
              <ul className="divide-y divide-gray-50">
                {item.notReadBy.map((person) => (
                  <li key={person._id} className="flex items-center gap-3 px-5 py-2.5">
                    <Avatar person={person} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-800">
                        {person.name}
                      </p>
                      <p className="text-[11px] text-gray-500">{person.role}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-sm text-gray-500">
                Every admin has read this.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationDetailsPage;
