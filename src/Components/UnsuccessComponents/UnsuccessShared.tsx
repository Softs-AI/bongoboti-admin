import Modal from "@/Components/ReusableComponents/Modal/Modal";
import CustomPagination from "@/Components/ReusableComponents/PaginationComponent/CustomPagination";
import { ROUTES } from "@/Routes";
import {
  UnsuccessOrderSummary,
  UnsuccessUserDetails,
} from "@/services/unsuccessItemsServices";
import { SingleIncompleteOrderDetails } from "@/Types/adminOrdersTypes";
import { useState, type ReactNode } from "react";
import { FiClock, FiShoppingBag } from "react-icons/fi";
import { Link } from "react-router-dom";
import ProcessIncompleteOrderModal from "../IncompleteOrdersComponents/ProcessIncompleteOrderModal";
import CustomerOrderHistoryModal from "./CustomerOrderHistoryModal";
import { formatAmount, formatDate, usePageParams } from "./unsuccessUtils";

export type UnsuccessSource = "cart" | "wishlist" | "checkout";

const SOURCE_LABELS: Record<UnsuccessSource, string> = {
  cart: "Cart",
  wishlist: "Wishlist",
  checkout: "Checkout",
};

export const CustomerCell = ({ user }: { user: UnsuccessUserDetails | null }) =>
  user ? (
    <div className="space-y-0.5">
      <Link
        to={ROUTES.USERS.VIEW(user._id)}
        className="font-semibold text-blue-700 hover:underline"
      >
        {user.name || "Unnamed"}
      </Link>
      {user.mobileNumber ? (
        <p>{user.mobileNumber}</p>
      ) : (
        <p className="text-slate-400">No phone</p>
      )}
      {user.email && <p className="break-all text-slate-500">{user.email}</p>}
    </div>
  ) : (
    <span className="text-slate-400">Deleted customer</span>
  );

export const OrderSummaryCell = ({
  summary,
}: {
  summary: UnsuccessOrderSummary;
}) =>
  summary.orderCount ? (
    <div className="space-y-0.5">
      <p>
        <span className="font-semibold">
          {summary.orderCount} order{summary.orderCount > 1 ? "s" : ""}
        </span>{" "}
        · {formatAmount(summary.totalSpent)}
      </p>
      {summary.cancelledCount > 0 && (
        <p className="text-red-600">{summary.cancelledCount} cancelled</p>
      )}
      {summary.lastOrderId && (
        <p className="text-slate-500">
          Last:{" "}
          <Link
            to={ROUTES.ORDERS.VIEW(summary.lastOrderId)}
            className="text-blue-700 hover:underline"
          >
            {summary.lastOrderId}
          </Link>
          {summary.lastOrderStatus && ` (${summary.lastOrderStatus})`}
          {summary.lastOrderAt && `, ${formatDate(summary.lastOrderAt)}`}
        </p>
      )}
    </div>
  ) : (
    <span className="whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
      Never ordered
    </span>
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
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={() => setOrderDraft(buildDraft())}
        className="bg-primary inline-flex items-center justify-center gap-1 whitespace-nowrap rounded px-2 py-1 text-[11px] font-semibold text-white hover:opacity-90"
      >
        <FiShoppingBag /> Create Order
      </button>
      <button
        type="button"
        onClick={() => setShowHistory(true)}
        className="inline-flex items-center justify-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
      >
        <FiClock /> History
      </button>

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
            title={`Create Order from ${SOURCE_LABELS[source]}`}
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
  totalCount,
  unit,
  children,
}: {
  title: string;
  summary?: ReactNode;
  isLoading: boolean;
  totalCount: number;
  /** What one row is, e.g. "customers". */
  unit: string;
  children: ReactNode;
}) => {
  const { page, size, setPage, setSize } = usePageParams();

  return (
    <div className="p-1">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-xl font-bold">{title}</h2>
        {summary && <p className="text-xs text-slate-500">{summary}</p>}
      </div>

      <div className="max-h-[calc(100vh-190px)] overflow-auto rounded border border-gray-300">
        {isLoading ? <div className="p-4">Loading...</div> : children}
      </div>

      <div className="grid w-full grid-cols-12 items-center pt-1">
        <div className="col-span-2">
          {totalCount ? (
            <span className="text-xs">
              Showing {(page - 1) * size + 1}-
              {Math.min(page * size, totalCount)} of {totalCount} {unit}
            </span>
          ) : (
            ""
          )}
        </div>
        <div className="col-span-10">
          <CustomPagination
            currentPage={page}
            currentSize={size}
            totalPages={totalCount ? Math.ceil(totalCount / size) : 1}
            handlePageChange={setPage}
            handleLimitChange={setSize}
            showSize
          />
        </div>
      </div>
    </div>
  );
};
