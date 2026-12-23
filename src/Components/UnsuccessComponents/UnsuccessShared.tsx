import {
  Badge,
  Button,
  Column,
  DataTable,
  EmptyState,
  PageHeader,
  formatNumber,
  formatTaka,
} from "@/Components/ui";
import ImageViewer from "@/Components/ReusableComponents/ImageViewer/ImageViewer";
import RowActionMenu from "@/Components/ReusableComponents/RowActionMenu/RowActionMenu";
import { ROUTES } from "@/Routes";
import {
  UnsuccessOrderSummary,
  UnsuccessUserDetails,
  unsuccessProductDetails,
} from "@/services/unsuccessItemsServices";
import { SingleIncompleteOrderDetails } from "@/Types/adminOrdersTypes";
import { Children, useState, type ReactNode } from "react";
import { FiClock, FiShoppingBag } from "react-icons/fi";
import { Link } from "react-router-dom";
import ProcessIncompleteOrderModal from "../IncompleteOrdersComponents/ProcessIncompleteOrderModal";
import CustomerOrderHistoryModal from "./CustomerOrderHistoryModal";
import { formatDate, usePageParams } from "./unsuccessUtils";

export type UnsuccessSource = "cart" | "wishlist" | "checkout";

export const CustomerCell = ({
  user,
  phoneSummary,
}: {
  user: UnsuccessUserDetails | null;
  /** What was left, for phones, where the other columns are out of sight. */
  phoneSummary?: ReactNode;
}) =>
  user ? (
    <div className="max-w-50">
      <Link
        to={ROUTES.USERS.VIEW(user._id)}
        className="font-medium text-gray-900 hover:text-brand-600 hover:underline"
      >
        {user.name || "Unnamed"}
      </Link>
      <p className="tabular-nums">
        {user.mobileNumber || <span className="text-gray-500">No phone</span>}
      </p>
      {user.email ? (
        <p className="truncate text-xs text-gray-500" title={user.email}>
          {user.email}
        </p>
      ) : null}
      {phoneSummary ? (
        <p className="font-medium text-gray-900 tabular-nums sm:hidden">
          {phoneSummary}
        </p>
      ) : null}
    </div>
  ) : (
    <span className="text-gray-500">Deleted customer</span>
  );

export const ProductLine = ({
  product,
  quantity,
  date,
}: {
  product: unsuccessProductDetails | null;
  /** Omit for lists that have no quantity. */
  quantity?: number;
  date?: string;
}) => (
  <li className="flex items-center gap-2.5">
    <ImageViewer
      imageUrl={product?.mainImageUrl}
      alt={product?.name}
      size="size-9"
    />
    <div className="min-w-0 flex-1">
      <p className="line-clamp-2 text-gray-900" title={product?.name}>
        {product?.name ?? (
          <span className="text-gray-500">Deleted product</span>
        )}
      </p>
      <p className="flex flex-wrap items-center gap-x-2 text-xs text-gray-500 tabular-nums">
        {product ? (
          <span>
            {formatTaka(product.discountPrice)}
            {product.price !== product.discountPrice ? (
              <span className="ml-1 line-through">
                {formatTaka(product.price)}
              </span>
            ) : null}
          </span>
        ) : null}
        {quantity !== undefined ? <span>Qty {quantity}</span> : null}
        {date ? <span>{formatDate(date)}</span> : null}
        {product?.isAvailable === false ? (
          <span className="font-medium text-red-700">Out of stock</span>
        ) : null}
      </p>
    </div>
  </li>
);

export const OrderSummaryCell = ({
  summary,
}: {
  summary: UnsuccessOrderSummary;
}) =>
  summary.orderCount ? (
    <div className="tabular-nums">
      <p>
        {formatNumber(summary.orderCount)} order{summary.orderCount > 1 ? "s" : ""},{" "}
        {formatTaka(summary.totalSpent)}
        {summary.cancelledCount > 0 ? (
          <span className="text-red-700">
            , {formatNumber(summary.cancelledCount)} cancelled
          </span>
        ) : null}
      </p>
      {summary.lastOrderId ? (
        <p className="text-xs text-gray-500">
          Last:{" "}
          <Link
            to={ROUTES.ORDERS.VIEW(summary.lastOrderId)}
            className="font-medium text-gray-700 hover:text-brand-600 hover:underline"
          >
            {summary.lastOrderId}
          </Link>
          {summary.lastOrderStatus && ` (${summary.lastOrderStatus})`}
          {summary.lastOrderAt && `, ${formatDate(summary.lastOrderAt)}`}
        </p>
      ) : null}
    </div>
  ) : (
    <Badge tone="info">Never ordered</Badge>
  );

const TOP_PRODUCTS = 2;

/** Product lines of one row; a long list opens on request. */
export const ProductLines = ({ children }: { children: ReactNode }) => {
  const [showAll, setShowAll] = useState(false);
  const lines = Children.toArray(children);
  // One hidden line would cost as much space as the button.
  const isLong = lines.length > TOP_PRODUCTS + 1;

  return (
    <div className="py-1">
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {isLong && !showAll ? lines.slice(0, TOP_PRODUCTS) : lines}
      </ul>
      {isLong ? (
        <Button
          size="sm"
          variant="ghost"
          className="mt-1 -ml-2.5"
          aria-expanded={showAll}
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Show fewer" : `Show all ${lines.length} products`}
        </Button>
      ) : null}
    </div>
  );
};

/** "Create order" (prefilled with the customer's products) and their history. */
export const RowActions = ({
  user,
  source,
  buildDraft,
  onOrderCreated,
}: {
  user: UnsuccessUserDetails;
  source: UnsuccessSource;
  buildDraft: () => SingleIncompleteOrderDetails;
  onOrderCreated: () => void;
}) => {
  const [showHistory, setShowHistory] = useState(false);
  const [orderDraft, setOrderDraft] = useState<SingleIncompleteOrderDetails>();

  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        size="sm"
        className="max-sm:px-2"
        title="Create order"
        onClick={() => setOrderDraft(buildDraft())}
      >
        <FiShoppingBag aria-hidden className="size-4 sm:hidden" />
        <span className="max-sm:sr-only">Create order</span>
      </Button>
      <RowActionMenu
        label={`More actions for ${user.name || "unnamed customer"}`}
        groups={[
          [
            {
              key: "history",
              label: "Order history",
              icon: <FiClock />,
              onClick: () => setShowHistory(true),
            },
          ],
        ]}
      />

      {showHistory ? (
        <CustomerOrderHistoryModal
          user={user}
          handleClose={() => setShowHistory(false)}
        />
      ) : null}
      {orderDraft ? (
        <ProcessIncompleteOrderModal
          selectedOrderForProcess={orderDraft}
          title={`Create order from ${source}`}
          createdFrom={`unsuccess ${source}`}
          customerId={user._id}
          handleClose={() => setOrderDraft(undefined)}
          onOrderCreated={onOrderCreated}
        />
      ) : null}
    </div>
  );
};

/** Title, table and pagination shared by the three lists. */
export const UnsuccessPageLayout = <T,>({
  title,
  summary,
  isLoading,
  isError,
  onRetry,
  totalCount,
  rows,
  rowKey,
  columns,
}: {
  title: string;
  summary?: ReactNode;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  totalCount: number;
  rows: T[];
  rowKey: (row: T, index: number) => string;
  columns: Column<T>[];
}) => {
  const { page, size, setPage, setSize } = usePageParams();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader title={title} count={isLoading || isError ? undefined : totalCount} description={summary} />
      <DataTable
        fill
        label={title}
        rows={rows}
        rowKey={rowKey}
        columns={columns}
        // Product lists make tall rows; the other cells start with them.
        rowClassName={() => "*:align-top! *:pt-3!"}
        loading={isLoading}
        error={isError ? "This list could not be loaded." : undefined}
        onRetry={onRetry}
        minWidth={1080}
        pagination={{
          page,
          pageSize: size,
          total: totalCount,
          onPageChange: setPage,
          onPageSizeChange: setSize,
        }}
        empty={
          <EmptyState
            title="Nothing left behind"
            message="Customers with products they did not order will be listed here."
          />
        }
      />
    </div>
  );
};
