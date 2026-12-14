import {
  IncompleteOrderProduct,
  SingleIncompleteOrderDetails,
} from "@/Types/adminOrdersTypes";
import { Menu } from "@headlessui/react";
import { ReactNode, useState } from "react";
import toast from "react-hot-toast";
import {
  FiClock,
  FiCopy,
  FiEdit3,
  FiGlobe,
  FiHash,
  FiMapPin,
  FiMoreVertical,
  FiPhone,
  FiSearch,
  FiShield,
  FiShoppingBag,
  FiXCircle,
} from "react-icons/fi";
import OrderNotesViewer from "../Orders/SingleOrderRowComponents/OrderNotesViewer";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import StatusViewer from "../ReusableComponents/StatusViewer";
import {
  STATUS_ACCENT,
  estimateIncompleteTotal,
  formatDateTimeFull,
  money,
  parseIpAddress,
  timeAgo,
} from "./incompleteOrderUtils";

interface Props {
  order: SingleIncompleteOrderDetails;
  serial: number;
  isCheckingHistory: boolean;
  onCheckHistory: () => void;
  onProcess: () => void;
  onFraudCheck: () => void;
  onAddNote: () => void;
  onCancel: () => void;
}

const IncompleteOrderCard = ({
  order,
  serial,
  isCheckingHistory,
  onCheckHistory,
  onProcess,
  onFraudCheck,
  onAddNote,
  onCancel,
}: Props) => {
  const status = order.status?.toLowerCase() ?? "";
  const isPending = status === "pending";
  const ip = parseIpAddress(order.userIpAddress);
  const itemCount = order.products?.reduce(
    (sum, product) => sum + product.quantity,
    0,
  );
  // the first note is the customer's checkout note, which the viewer skips
  const hasAdminNotes = (order.notes?.length ?? 0) > 1;

  // phones show the first few cart items until expanded
  const [showAllItems, setShowAllItems] = useState(false);
  const hiddenItemCount = Math.max(
    (order.products?.length ?? 0) - MOBILE_ITEM_LIMIT,
    0,
  );

  const copy = (value: string, label: string) => {
    navigator.clipboard
      ?.writeText(value)
      .then(() => toast.success(`${label} copied`))
      .catch(() => toast.error("Couldn't copy"));
  };

  return (
    <article
      className={`rounded-xl border border-l-4 border-gray-200 bg-white shadow-sm transition hover:shadow-md ${
        STATUS_ACCENT[status] ?? "border-l-gray-300"
      }`}
    >
      {/* header */}
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-gray-100 px-3 py-2.5 sm:px-4 sm:py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <span className="hidden size-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-500 sm:flex">
            {serial}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h3 className="truncate text-sm font-semibold text-gray-900 sm:text-base">
                {order.name || "Unnamed customer"}
              </h3>
              <StatusViewer status={order.status} />
            </div>
            <p
              className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-500"
              title={formatDateTimeFull(order.updatedAt)}
            >
              <FiClock className="size-3" />
              Updated {timeAgo(order.updatedAt)}
              <span className="hidden sm:inline">
                · {formatDateTimeFull(order.updatedAt)}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {isPending ? (
            <button
              type="button"
              onClick={onProcess}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#8a1538] px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#881733] sm:h-9"
            >
              <FiShoppingBag className="size-3.5" /> Process
              <span className="hidden sm:inline">Order</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={onCheckHistory}
            disabled={isCheckingHistory}
            title="Check this customer's previous orders"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-semibold text-gray-700 sm:h-9 sm:px-3 transition hover:border-gray-300 hover:bg-gray-50 disabled:cursor-wait disabled:opacity-60"
          >
            <FiSearch
              className={`size-3.5 ${isCheckingHistory ? "animate-pulse" : ""}`}
            />
            <span className="hidden sm:inline">
              {isCheckingHistory ? "Checking..." : "Order history"}
            </span>
          </button>

          <Menu as="div" className="relative">
            <Menu.Button
              aria-label="More actions"
              className="flex size-8 items-center justify-center rounded-lg border border-gray-200 sm:size-9 text-gray-600 transition hover:bg-gray-50 focus:ring-2 focus:ring-[#8a1538]/30 focus:outline-none"
            >
              <FiMoreVertical />
            </Menu.Button>
            <Menu.Items
              anchor="bottom end"
              transition
              className="z-[60] w-52 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-xl focus:outline-none [--anchor-gap:8px] transition duration-100 ease-out data-[closed]:scale-95 data-[closed]:opacity-0"
            >
              <MenuAction icon={<FiShield />} onClick={onFraudCheck}>
                Fraud check
              </MenuAction>
              {!isPending ? (
                <MenuAction icon={<FiShoppingBag />} onClick={onProcess}>
                  Process order
                </MenuAction>
              ) : null}
              <MenuAction icon={<FiEdit3 />} onClick={onAddNote}>
                Add note
              </MenuAction>
              {isPending ? (
                <div className="mt-1 border-t border-gray-100 pt-1">
                  <MenuAction icon={<FiXCircle />} onClick={onCancel} danger>
                    Cancel order
                  </MenuAction>
                </div>
              ) : null}
            </Menu.Items>
          </Menu>
        </div>
      </header>

      {/* body */}
      <div className="grid grid-cols-1 divide-y divide-gray-100 lg:grid-cols-[minmax(220px,280px)_minmax(0,1fr)_minmax(200px,280px)] lg:divide-x lg:divide-y-0">
        {/* customer */}
        <div className="space-y-1.5 px-3 py-2.5 text-xs sm:space-y-2 sm:p-4">
          <div className="hidden sm:block">
            <Label>Customer</Label>
          </div>
          <div className="flex items-center gap-2">
            <FiPhone className="size-3.5 shrink-0 text-gray-400" />
            <a
              href={`tel:${order.phoneNumber}`}
              className="font-semibold text-gray-900 hover:text-[#8a1538]"
            >
              {order.phoneNumber}
            </a>
            <button
              type="button"
              onClick={() => copy(order.phoneNumber, "Phone number")}
              aria-label="Copy phone number"
              className="rounded p-0.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
            >
              <FiCopy className="size-3" />
            </button>
          </div>
          <div className="flex items-start gap-2">
            <FiMapPin className="mt-0.5 size-3.5 shrink-0 text-gray-400" />
            <span className="line-clamp-2 break-words text-gray-700 sm:line-clamp-none">
              {order.deliveryAddress || (
                <span className="text-gray-400 italic">No address</span>
              )}
            </span>
          </div>
          {ip ? (
            <div className="hidden items-center gap-2 text-[11px] text-gray-500 sm:flex">
              <FiGlobe className="size-3.5 shrink-0 text-gray-400" />
              <span className="font-mono">{ip}</span>
            </div>
          ) : null}
          {order.sessionId ? (
            <div className="hidden items-center gap-2 text-[11px] text-gray-500 sm:flex">
              <FiHash className="size-3.5 shrink-0 text-gray-400" />
              <span className="truncate font-mono" title={order.sessionId}>
                {order.sessionId}
              </span>
            </div>
          ) : null}
        </div>

        {/* items */}
        <div className="min-w-0 px-3 py-2.5 sm:p-4">
          <div className="mb-2 flex items-center justify-between">
            <Label>
              Cart · {itemCount} item{itemCount === 1 ? "" : "s"}
            </Label>
            <span className="text-xs font-semibold text-gray-900">
              {money(estimateIncompleteTotal(order))}
              <span className="ml-1 font-normal text-gray-400">+ delivery</span>
            </span>
          </div>
          <ul className="space-y-1.5 sm:max-h-72 sm:space-y-2 sm:overflow-y-auto sm:pr-1">
            {order.products?.map((product: IncompleteOrderProduct, index) => (
              <li
                key={product.productDetails?._id}
                className={`items-center gap-2.5 rounded-lg border border-gray-100 bg-gray-50/60 p-1.5 sm:gap-3 sm:p-2 ${
                  !showAllItems && index >= MOBILE_ITEM_LIMIT
                    ? "hidden sm:flex"
                    : "flex"
                }`}
              >
                <ImageViewer
                  imageUrl={product.productDetails?.mainImageUrl}
                  alt={product.productDetails?.name}
                  size="size-9 sm:size-11"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-xs font-semibold text-gray-800 sm:line-clamp-2">
                    {product.productDetails?.name}
                  </p>
                  <div className="mt-1 hidden flex-wrap items-center gap-1 sm:flex">
                    {product.productDetails?.brand ? (
                      <Chip>{product.productDetails.brand}</Chip>
                    ) : null}
                    {product.productDetails?.size ? (
                      <Chip>{product.productDetails.size}</Chip>
                    ) : null}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-bold text-gray-900">
                    {money(product.productDetails?.discountPrice)}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    × {product.quantity}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          {hiddenItemCount > 0 ? (
            <button
              type="button"
              onClick={() => setShowAllItems((prev) => !prev)}
              className="mt-1.5 w-full rounded-lg py-1 text-[11px] font-semibold text-[#8a1538] hover:bg-[#8a1538]/5 sm:hidden"
            >
              {showAllItems
                ? "Show less"
                : `+${hiddenItemCount} more item${hiddenItemCount === 1 ? "" : "s"}`}
            </button>
          ) : null}
        </div>

        {/* notes */}
        <div
          className={`min-w-0 px-3 py-2.5 text-xs sm:p-4 ${
            hasAdminNotes ? "" : "hidden lg:block"
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <Label>Notes</Label>
            <button
              type="button"
              onClick={onAddNote}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8a1538] hover:underline"
            >
              <FiEdit3 className="size-3" /> Add
            </button>
          </div>
          <OrderNotesViewer notes={order.notes as never} />
        </div>
      </div>
    </article>
  );
};

export default IncompleteOrderCard;

const MOBILE_ITEM_LIMIT = 2;

const Label = ({ children }: { children: ReactNode }) => (
  <p className="text-[10px] font-semibold tracking-wide text-gray-400 uppercase">
    {children}
  </p>
);

const Chip = ({ children }: { children: ReactNode }) => (
  <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-medium text-gray-600 ring-1 ring-gray-200">
    {children}
  </span>
);

const MenuAction = ({
  icon,
  onClick,
  danger,
  children,
}: {
  icon: ReactNode;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) => (
  <Menu.Item>
    {({ active }) => (
      <button
        type="button"
        onClick={onClick}
        className={`flex w-full items-center gap-2.5 px-4 py-2 text-sm transition ${
          danger
            ? active
              ? "bg-rose-50 text-rose-700"
              : "text-rose-600"
            : active
              ? "bg-[#8a1538]/10 text-[#8a1538]"
              : "text-gray-700"
        }`}
      >
        <span className="text-base">{icon}</span>
        {children}
      </button>
    )}
  </Menu.Item>
);
