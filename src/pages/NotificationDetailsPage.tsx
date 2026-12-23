import Avatar from "@/Components/Navbar/Avatar";
import { SeverityBadge } from "@/Components/NotificationComponents/notificationUi";
import {
  formatDateTime,
  NOTIFICATION_ROLES,
  timeAgo,
  TYPE_LABELS,
} from "@/Components/NotificationComponents/notificationUtils";
import {
  Button,
  buttonClass,
  EmptyState,
  PageHeader,
  Panel,
  Skeleton,
} from "@/Components/ui";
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

const ReceiptGroup = ({
  title,
  people,
  emptyLabel,
  selfId,
}: {
  title: string;
  people: { person: NotificationPerson; note: string }[];
  emptyLabel: string;
  selfId?: string;
}) => (
  <div className="px-4 py-3 not-first:border-t not-first:border-line">
    <h3 className="text-xs font-medium text-gray-500">
      {title} <span className="tabular-nums">{people.length}</span>
    </h3>
    {people.length ? (
      <ul className="m-0 mt-2 list-none space-y-2.5">
        {people.map(({ person, note }) => (
          <li key={person._id} className="m-0 flex items-center gap-2.5">
            <Avatar
              name={person.name}
              picture={person.profilePicture}
              className="size-7 text-2xs"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] leading-4 text-gray-900">
                {person.name}
                {selfId && person._id === selfId ? " (you)" : ""}
              </p>
              <p className="truncate text-xs text-gray-500">{note}</p>
            </div>
          </li>
        ))}
      </ul>
    ) : (
      <p className="mt-1 text-sm text-gray-500">{emptyLabel}</p>
    )}
  </div>
);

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
      <EmptyState
        title="Admins only"
        message="Notifications are available to admins only."
      />
    );
  }

  if (isLoading) {
    return (
      <div role="status" aria-label="Loading">
        <Skeleton className="mb-5 h-7 w-64" />
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  const item = data?.result;
  if (isError || !item) {
    return (
      <EmptyState
        title="Notification not found"
        message="It may have been removed, or the link is wrong."
        action={
          <Link
            to={ROUTES.NOTIFICATIONS.HOME}
            className={buttonClass("secondary")}
          >
            Back to notifications
          </Link>
        }
      />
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
    <div>
      <PageHeader
        back={{ to: ROUTES.NOTIFICATIONS.HOME, label: "Notifications" }}
        title={item.title}
        description={item.message}
        actions={
          <>
            {item.isRead ? (
              <Button
                loading={markUnread.isLoading}
                onClick={() => markUnread.mutate()}
              >
                Mark as unread
              </Button>
            ) : (
              <Button
                loading={markRead.isLoading}
                onClick={() => markRead.mutate()}
              >
                Mark as read
              </Button>
            )}
            {item.link && (
              <Link to={item.link} className={buttonClass("primary")}>
                Open {item.entityType === "order" ? "order" : "product"}
              </Link>
            )}
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-gray-500">
        <SeverityBadge severity={item.severity} />
        <span>{TYPE_LABELS[item.type] ?? item.type}</span>
        <span>
          {formatDateTime(item.createdAt)} ({timeAgo(item.createdAt)})
        </span>
        <span>
          By {item.actor?.name ?? item.actorName ?? "Unknown"}
          {item.actorRole ? `, ${item.actorRole}` : ""}
        </span>
        {item.entityLabel && (
          <span>
            {item.entityType === "order" ? "Order" : "Product"}{" "}
            <span className="font-medium text-gray-700">{item.entityLabel}</span>
            {item.entityType === "product" && item.entityId
              ? ` (${item.entityId})`
              : ""}
          </span>
        )}
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* changes + context */}
        <div className="min-w-0 space-y-4">
          <Panel title="What changed" flush>
            {item.changes?.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] table-fixed text-left text-sm">
                  <thead className="text-xs text-gray-500">
                    <tr className="border-b border-line bg-gray-50">
                      <th scope="col" className="w-1/4 px-4 py-2 font-medium">
                        Field
                      </th>
                      <th scope="col" className="px-4 py-2 font-medium">
                        Before
                      </th>
                      <th scope="col" className="px-4 py-2 font-medium">
                        After
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {item.changes.map((change, index) => (
                      <tr key={`${change.field}-${index}`} className="align-top">
                        <th
                          scope="row"
                          className="px-4 py-2.5 font-medium text-gray-900"
                        >
                          {change.label}
                        </th>
                        <td className="px-4 py-2.5 break-words text-gray-500">
                          {change.from || "–"}
                        </td>
                        <td className="px-4 py-2.5 font-medium break-words text-gray-900">
                          {change.to || "–"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="px-4 py-5 text-sm text-gray-500">
                {item.type === "product_deleted"
                  ? "The product was deleted. Its last details are listed below."
                  : "No field-level changes were recorded."}
              </p>
            )}
          </Panel>

          {(metaEntries.length > 0 || image) && (
            <Panel
              title={
                item.entityType === "order" ? "Order snapshot" : "Product snapshot"
              }
            >
              <div className="flex items-start gap-5">
                {image && (
                  <img
                    src={image}
                    alt=""
                    className="size-20 shrink-0 rounded-md border border-line object-cover"
                  />
                )}
                <dl className="grid min-w-0 flex-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                  {metaEntries.map(([key, value]) => (
                    <div key={key} className="min-w-0">
                      <dt className="text-xs text-gray-500">
                        {META_LABELS[key] ?? key}
                      </dt>
                      <dd className="mt-0.5 break-words text-gray-900">
                        {String(value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Panel>
          )}
        </div>

        {/* read receipts */}
        <Panel title="Read receipts" flush>
          <ReceiptGroup
            title="Read by"
            emptyLabel="Nobody yet."
            people={item.readBy.map((entry) => ({
              person: entry.user,
              note: `${entry.user.role ?? ""} · ${formatDateTime(entry.readAt)}`,
            }))}
            selfId={userDetails?._id}
          />
          <ReceiptGroup
            title="Not read yet"
            emptyLabel="Every admin has read this."
            people={item.notReadBy.map((person) => ({
              person,
              note: person.role ?? "",
            }))}
          />
        </Panel>
      </div>
    </div>
  );
};

export default NotificationDetailsPage;
