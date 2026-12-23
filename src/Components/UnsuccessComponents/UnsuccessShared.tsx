import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  PageHeader,
  TableSkeleton,
} from "@/Components/ui";
import {
  AdminTableWrap,
  adminListFooterClass,
  adminListPageClass,
} from "@/Components/ReusableComponents/AdminTable/AdminTable";
import ImageViewer from "@/Components/ReusableComponents/ImageViewer/ImageViewer";
import Modal from "@/Components/ReusableComponents/Modal/Modal";
import CustomPagination from "@/Components/ReusableComponents/PaginationComponent/CustomPagination";
import { ROUTES } from "@/Routes";
import {
  UnsuccessOrderSummary,
  UnsuccessUserDetails,
  unsuccessProductDetails,
} from "@/services/unsuccessItemsServices";
import { SingleIncompleteOrderDetails } from "@/Types/adminOrdersTypes";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import ProcessIncompleteOrderModal from "../IncompleteOrdersComponents/ProcessIncompleteOrderModal";
import CustomerOrderHistoryModal from "./CustomerOrderHistoryModal";
import { formatAmount, formatDate, usePageParams } from "./unsuccessUtils";

export type UnsuccessSource = "cart" | "wishlist" | "checkout";

const SOURCE_LABELS: Record<UnsuccessSource, string> = {
  cart: "cart",
  wishlist: "wishlist",
  checkout: "checkout",
};

export const CustomerCell = ({ user }: { user: UnsuccessUserDetails | null }) =>
  user ? (
    <div className="max-w-[200px]">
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
  <li className="m-0 flex items-center gap-2.5">
    <ImageViewer
      imageUrl={product?.mainImageUrl}
      alt={product?.name}
      size="size-9"
    />
    <div className="min-w-0 flex-1">
      <p className="text-gray-900">
        {product?.name ?? (
          <span className="text-gray-500">Deleted product</span>
        )}
      </p>
      <p className="flex flex-wrap items-center gap-x-2 text-xs text-gray-500 tabular-nums">
        {product ? (
          <span>
            {formatAmount(product.discountPrice)}
            {product.price !== product.discountPrice ? (
              <span className="ml-1 line-through">
                {formatAmount(product.price)}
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
        {summary.orderCount} order{summary.orderCount > 1 ? "s" : ""},{" "}
        {formatAmount(summary.totalSpent)}
        {summary.cancelledCount > 0 ? (
          <span className="text-red-700">
            , {summary.cancelledCount} cancelled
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

/** "Create Order" (prefilled with the customer's products) and "History". */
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
    <div className="flex justify-end gap-1">
      <Button size="sm" variant="ghost" onClick={() => setShowHistory(true)}>
        History
      </Button>
      <Button size="sm" onClick={() => setOrderDraft(buildDraft())}>
        Create order
      </Button>

      {/* Closed only through their own close buttons, so an outside click
          can't throw away a half-filled order form. */}
      <Modal showModal={showHistory} setShowModal={() => undefined}>
        <CustomerOrderHistoryModal
          user={user}
          handleClose={() => setShowHistory(false)}
        />
      </Modal>
      <Modal showModal={!!orderDraft} setShowModal={() => undefined}>
        {orderDraft && (
          <ProcessIncompleteOrderModal
            selectedOrderForProcess={orderDraft}
            title={`Create order from ${SOURCE_LABELS[source]}`}
            createdFrom={`unsuccess ${source}`}
            customerId={user._id}
            handleClose={() => setOrderDraft(undefined)}
            onOrderCreated={onOrderCreated}
          />
        )}
      </Modal>
    </div>
  );
};

/** Title, scrolling table with sticky header, and pagination footer. */
export const UnsuccessPageLayout = ({
  title,
  summary,
  isLoading,
  isError,
  onRetry,
  totalCount,
  children,
}: {
  title: string;
  summary?: ReactNode;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  totalCount: number;
  children: ReactNode;
}) => {
  const { page, size, setPage, setSize } = usePageParams();

  return (
    <div className={adminListPageClass}>
      <PageHeader title={title} count={totalCount} description={summary} />

      <AdminTableWrap>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState onRetry={onRetry} />
        ) : totalCount ? (
          children
        ) : (
          <EmptyState
            title="Nothing left behind"
            message="Customers with products they did not order will be listed here."
          />
        )}
      </AdminTableWrap>

      <div className={adminListFooterClass}>
        <span className="text-xs text-gray-500 tabular-nums">
          {totalCount
            ? `${(page - 1) * size + 1} to ${Math.min(page * size, totalCount)} of ${totalCount}`
            : ""}
        </span>
        <CustomPagination
          className=""
          currentPage={page}
          currentSize={size}
          totalPages={totalCount ? Math.ceil(totalCount / size) : 1}
          handlePageChange={setPage}
          handleLimitChange={setSize}
          showSize
        />
      </div>
    </div>
  );
};
