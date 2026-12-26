import { SeverityBadge } from "@/Components/NotificationComponents/notificationUi";
import {
  formatDateTime,
  NOTIFICATION_ROLES,
  timeAgo,
  TYPE_LABELS,
} from "@/Components/NotificationComponents/notificationUtils";
import {
  Avatar,
  Button,
  buttonClass,
  DataTable,
  DescriptionList,
  EmptyState,
  PageHeader,
  Panel,
} from "@/Components/ui";
import { RecordPageState } from "@/Components/SettingsUI/SettingsUI";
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
import axios from "axios";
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
  <div className="px-5 py-4 not-first:border-t not-first:border-line">
    <h3 className="text-xs font-medium text-gray-500">
      {title} <span className="tabular-nums">{people.length}</span>
    </h3>
    {people.length ? (
      <ul className="m-0 mt-2.5 grid list-none grid-cols-1 gap-3">
        {people.map(({ person, note }) => (
          <li key={person._id} className="m-0 flex items-center gap-2.5">
            <Avatar name={person.name} picture={person.profilePicture} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-ui text-gray-900">
                {person.name}
                {selfId && person._id === selfId ? " (you)" : ""}
              </p>
              <p className="truncate text-xs text-gray-500">{note}</p>
            </div>
          </li>
        ))}
      </ul>
    ) : (
      <p className="mt-1 text-ui text-gray-500">{emptyLabel}</p>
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
  const { data, isLoading, isError, error, refetch } = useQuery(getKey(), api, {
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

  const item = data?.result;
  const isMissing =
    (axios.isAxiosError(error) && error.response?.status === 404) ||
    (!isLoading && !isError && !item);
  if (!item)
    return (
      <RecordPageState
        title="Notification"
        error={
          isMissing
            ? "Notification not found. It may have been removed, or the link is wrong."
            : isError
              ? "This notification could not be loaded."
              : undefined
        }
        onRetry={isMissing ? undefined : () => refetch()}
      />
    );

  const metaEntries = Object.entries(item.meta ?? {}).filter(
    ([key, value]) =>
      key !== "mainImageUrl" &&
      value !== "" &&
      value !== null &&
      value !== undefined,
  );
  const image = item.meta?.mainImageUrl
    ? String(item.meta.mainImageUrl).includes("http")
      ? item.meta.mainImageUrl
      : `${AWS_IMAGE_URL}/${item.meta.mainImageUrl}`
    : "";

  const facts = [
    { label: "Type", value: TYPE_LABELS[item.type] ?? item.type },
    {
      label: "When",
      value: (
        <span title={timeAgo(item.createdAt)}>
          {formatDateTime(item.createdAt)}
        </span>
      ),
    },
    {
      label: "By",
      value: `${item.actor?.name || item.actorName || (item.entityType === "conversation" ? "Messenger AI" : "Unknown")}${
        item.actorRole ? `, ${item.actorRole}` : ""
      }`,
    },
    {
      label: item.entityType === "order" ? "Order" : "Product",
      value: `${item.entityLabel}${
        item.entityType === "product" && item.entityId
          ? ` (${item.entityId})`
          : ""
      }`,
      hidden: !item.entityLabel,
    },
  ];

  return (
    <div>
      <PageHeader
        title={item.title}
        status={<SeverityBadge severity={item.severity} />}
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
                Open {item.entityType}
              </Link>
            )}
          </>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* changes + context */}
        <div className="min-w-0 space-y-5">
          {item.entityType !== "conversation" && (
            <Panel title="What changed" flush>
              {item.changes?.length ? (
                <DataTable
                  bare
                  label="Changed fields"
                  rows={item.changes}
                  rowKey={(change, index) => `${change.field}-${index}`}
                  minWidth={340}
                  columns={[
                    {
                      key: "field",
                      header: "Field",
                      width: "28%",
                      className: "align-top font-medium text-gray-900",
                      cell: (change) => change.label,
                    },
                    {
                      key: "from",
                      header: "Before",
                      className: "max-w-80 align-top break-words text-gray-500",
                      cell: (change) => change.from,
                    },
                    {
                      key: "to",
                      header: "After",
                      className:
                        "max-w-80 align-top font-medium break-words text-gray-900",
                      cell: (change) => change.to,
                    },
                  ]}
                />
              ) : (
                <p className="px-5 py-5 text-sm text-gray-500">
                  {item.type === "product_deleted"
                    ? "The product was deleted. Its last details are listed below."
                    : "No field-level changes were recorded."}
                </p>
              )}
            </Panel>
          )}

          {(metaEntries.length > 0 || image) && (
            <Panel
              title={
                item.entityType === "order"
                  ? "Order snapshot"
                  : "Product snapshot"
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
                <DescriptionList
                  cols={2}
                  className="min-w-0 flex-1"
                  items={metaEntries.map(([key, value]) => ({
                    key,
                    label: META_LABELS[key] ?? key,
                    value: String(value),
                  }))}
                />
              </div>
            </Panel>
          )}
        </div>

        <div className="min-w-0 space-y-5">
          <Panel title="Details">
            <DescriptionList layout="inline" items={facts} />
          </Panel>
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
    </div>
  );
};

export default NotificationDetailsPage;
