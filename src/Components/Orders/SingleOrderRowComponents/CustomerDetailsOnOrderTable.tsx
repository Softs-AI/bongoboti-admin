import Modal from "@/Components/ReusableComponents/Modal/Modal";
import { Badge } from "@/Components/ui";
import { confirmationModal } from "@/Components/utils/commonModal";
import { copyToClipboard } from "@/Components/utils/PriceCalculator";
import { ROUTES } from "@/Routes";
import {
  adminSuspendUserApi,
  adminSuspendUserIPApi,
} from "@/services/adminUsersServices";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaWhatsapp } from "react-icons/fa";
import {
  FiEdit2,
  FiPhone,
  FiSearch,
  FiShield,
  FiSlash,
  FiUnlock,
  FiUser,
} from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { getCustomerBadge, rowIconClass } from "./orderRowHelpers";
import UserIpInfoAndOrderDataMatchModal from "./UserIpInfoAndOrderDataMatchModal";

interface Props {
  order: AdminSingleOrderDetails;
  setEditUserDetailsModal: (value: boolean) => void;
  refetch: () => void;
  handleFraudCheck?: () => void;
}

const copyClass =
  "min-w-0 cursor-pointer truncate rounded text-left hover:text-brand-600";

const useCustomerOrdersFilter = (order: AdminSingleOrderDetails) => {
  const navigate = useNavigate();

  return ({ orderStatus }: { orderStatus?: string }) => {
    navigate(
      ROUTES.ORDERS.FILTER({
        phoneNumber: order?.phoneNumber,
        name: "",
        orderId: "",
        orderStatus: orderStatus ?? "",
        page: 1,
      })
    );
  };
};

/** Name, phone and the quick actions staff use on every order. */
const CustomerDetailsOnOrderTable = ({
  order,
  setEditUserDetailsModal,
  refetch,
  handleFraudCheck,
}: Props) => {
  const handleFilter = useCustomerOrdersFilter(order);
  const isSuspended = Boolean(order?.userId?.isSuspended);

  const normalizePhoneForWhatsApp = (phone?: string) => {
    const digits = (phone ?? "").replace(/\D/g, "");
    if (digits.startsWith("880")) return digits;
    if (digits.startsWith("0")) return `88${digits}`;
    return digits;
  };

  const whatsappPhone = normalizePhoneForWhatsApp(order?.phoneNumber);
  const telPhone = (order?.phoneNumber ?? "").replace(/[^\d+]/g, "");
  const whatsappDefaultMessage = `Assalamualaikum\n"Bongoboti" Theke order confirmation er jonno apnake call deya hoyeche\nApnar response na thakay apnar order ta confirm hoi nai.\nOrder confirm korte 01XXX-XXXXXX number e call korun\nThank You`;

  const { api: BlockUserPhoneApi } = adminSuspendUserApi();

  const { mutateAsync: blockPhoneNumberMutedAsync } = useMutation(
    BlockUserPhoneApi,
    {
      onSuccess: () => {
        refetch();
      },
    }
  );

  const handleSuspendUser = async ({
    id,
    isSuspended,
  }: {
    id: string;
    isSuspended: boolean;
  }) => {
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
          {
            id: "suspend-user",
          }
        )
    );
  };

  return (
    <div className="min-w-0">
      <button
        type="button"
        className={`${copyClass} block min-h-6 max-w-full text-sm font-medium text-gray-900`}
        title={`${order?.name} (click to copy)`}
        onClick={() => copyToClipboard(order?.name, "Name")}
      >
        {order?.name}
      </button>

      <div className="mt-0.5 flex flex-wrap items-center">
        <button
          type="button"
          className={`${copyClass} mr-1 min-h-6 text-sm whitespace-nowrap text-gray-700 tabular-nums @4xl:text-xs`}
          title={`${order?.phoneNumber} (click to copy)`}
          onClick={() => copyToClipboard(order?.phoneNumber, "Phone Number")}
        >
          {order?.phoneNumber}
        </button>
        {telPhone ? (
          <a
            href={`tel:${telPhone}`}
            className={rowIconClass}
            title="Call customer"
            aria-label="Call customer"
          >
            <FiPhone />
          </a>
        ) : null}
        {whatsappPhone ? (
          <a
            href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
              whatsappDefaultMessage,
            )}`}
            target="_blank"
            rel="noreferrer"
            className={rowIconClass}
            title="Message customer on WhatsApp"
            aria-label="Message customer on WhatsApp"
          >
            <FaWhatsapp />
          </a>
        ) : null}
        <button
          type="button"
          onClick={() => handleFilter({ orderStatus: "" })}
          className={rowIconClass}
          title="Find this customer's orders"
          aria-label="Find this customer's orders"
        >
          <FiSearch />
        </button>
        <button
          type="button"
          onClick={() => setEditUserDetailsModal(true)}
          className={rowIconClass}
          title="Edit customer details"
          aria-label="Edit customer details"
        >
          <FiEdit2 />
        </button>
        <button
          type="button"
          onClick={handleFraudCheck}
          className={rowIconClass}
          title="Check fraud"
          aria-label="Check fraud"
        >
          <FiShield />
        </button>
        {order?.userId?._id ? (
          <Link
            to={ROUTES.USERS.VIEW(order.userId._id)}
            target="_blank"
            className={rowIconClass}
            title="Open customer profile"
            aria-label="Open customer profile"
          >
            <FiUser />
          </Link>
        ) : null}
        <button
          type="button"
          className={`${rowIconClass} ${
            isSuspended ? "text-red-700" : "hover:bg-red-50 hover:text-red-700"
          }`}
          title={isSuspended ? "Unblock phone" : "Block phone"}
          aria-label={isSuspended ? "Unblock phone" : "Block phone"}
          onClick={() =>
            handleSuspendUser({
              id: order?.userId?._id,
              isSuspended: !order?.userId?.isSuspended,
            })
          }
        >
          {isSuspended ? <FiUnlock /> : <FiSlash />}
        </button>
        {isSuspended ? (
          <Badge tone="danger" className="ml-1">
            Blocked
          </Badge>
        ) : null}
      </div>
    </div>
  );
};

/** Past orders of this customer: total, success rate and a split by result. */
export const CustomerOrderHistory = ({
  order,
}: {
  order: AdminSingleOrderDetails;
}) => {
  const handleFilter = useCustomerOrdersFilter(order);
  const customerType = getCustomerBadge(order?.userId);
  const history = {
    total: Number(order?.userId?.totalOrderCount ?? 0),
    success:
      Number(order?.userId?.totalConfirmedOrderCount ?? 0) +
      Number(order?.userId?.totalCompletedOrderCount ?? 0),
    pending: Number(order?.userId?.totalPendingOrderCount ?? 0),
    cancelled: Number(order?.userId?.totalCanceledOrderCount ?? 0),
  };
  // Returned, in-transit etc. — whatever the three buckets above don't cover.
  const otherCount = Math.max(
    history.total - history.success - history.pending - history.cancelled,
    0,
  );
  const percent = (count: number) =>
    history.total ? (count / history.total) * 100 : 0;
  const successRate = percent(history.success);

  const segments = [
    {
      key: "success",
      label: "success",
      count: history.success,
      status: "Confirmed",
      dot: "bg-emerald-500",
    },
    {
      key: "pending",
      label: "pending",
      count: history.pending,
      status: "Pending",
      dot: "bg-amber-500",
    },
    {
      key: "cancelled",
      label: "cancelled",
      count: history.cancelled,
      status: "Cancelled",
      dot: "bg-red-500",
    },
    {
      key: "other",
      label: "other",
      count: otherCount,
      status: "",
      dot: "bg-gray-400",
    },
  ];

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <button
          type="button"
          onClick={() => handleFilter({ orderStatus: "" })}
          className="min-h-6 rounded font-medium text-gray-700 tabular-nums hover:text-brand-600 hover:underline"
          title="View all orders from this customer"
        >
          {history.total} order{history.total === 1 ? "" : "s"}
        </button>
        {history.total ? (
          <span
            className="tabular-nums"
            title="Confirmed + completed orders out of all orders"
          >
            {successRate.toFixed(0)}% success
          </span>
        ) : (
          <span>First order</span>
        )}
        <Badge tone={customerType.tone} className="px-1.5 py-0">
          {customerType.label}
        </Badge>
      </div>

      {history.total ? (
        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
          {segments
            .filter((segment) => segment.count > 0)
            .map((segment) => (
              <button
                key={segment.key}
                type="button"
                disabled={!segment.status}
                onClick={() => handleFilter({ orderStatus: segment.status })}
                title={`${segment.label}: ${segment.count} (${percent(
                  segment.count,
                ).toFixed(1)}%)`}
                className="flex min-h-6 items-center gap-1 rounded whitespace-nowrap tabular-nums enabled:hover:text-gray-900 enabled:hover:underline"
              >
                <span
                  aria-hidden
                  className={`size-1.5 rounded-full ${segment.dot}`}
                />
                {segment.count} {segment.label}
              </button>
            ))}
        </div>
      ) : null}
    </div>
  );
};

/** Address, IP and the block / match actions for that IP. */
export const CustomerLocation = ({
  order,
  refetch,
}: {
  order: AdminSingleOrderDetails;
  refetch: () => void;
}) => {
  const [isIpInfoModalOpen, setIsIpInfoModalOpen] = useState(false);
  const isIpBlocked = Boolean(order?.userId?.suspendedIpAddress);

  // The stored IP is sometimes a JSON blob ({"at":…,"value":"1.2.3.4"}).
  const displayIp = (() => {
    const raw = order?.userIpAddress ?? "";
    try {
      const parsed = JSON.parse(raw);
      return typeof parsed?.value === "string" ? parsed.value : raw;
    } catch {
      return raw;
    }
  })();

  const { api: BlockUserIPApi } = adminSuspendUserIPApi();

  const { mutateAsync: blockIPMutedAsync } = useMutation(BlockUserIPApi, {
    onSuccess: () => {
      refetch();
    },
  });

  const handleSuspendIP = async ({
    id,
    isSuspended,
  }: {
    id: string;
    isSuspended: boolean;
  }) => {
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
          {
            id: "suspend-user-ip",
          }
        )
    );
  };

  return (
    <div className="min-w-0">
      <button
        type="button"
        className={`${copyClass} line-clamp-2 max-w-full py-1 whitespace-normal`}
        title={`${order?.deliveryAddress} (click to copy)`}
        onClick={() => copyToClipboard(order?.deliveryAddress, "Address")}
      >
        {order?.deliveryAddress}
      </button>

      <div className="flex items-center">
        <span className="mr-1 truncate" title={order?.userIpAddress}>
          IP <span className="tabular-nums">{displayIp || "not recorded"}</span>
        </span>
        <button
          type="button"
          onClick={() => setIsIpInfoModalOpen(true)}
          className={rowIconClass}
          title="Match IP info with order data"
          aria-label="Match IP info with order data"
        >
          <FiSearch />
        </button>
        <button
          type="button"
          title={isIpBlocked ? "Unblock IP" : "Block IP"}
          aria-label={isIpBlocked ? "Unblock IP" : "Block IP"}
          className={`${rowIconClass} ${
            isIpBlocked ? "text-red-700" : "hover:bg-red-50 hover:text-red-700"
          }`}
          onClick={() =>
            handleSuspendIP({
              id: order?.userId?._id,
              isSuspended: !order?.userId?.suspendedIpAddress,
            })
          }
        >
          {isIpBlocked ? <FiUnlock /> : <FiSlash />}
        </button>
        {isIpBlocked ? <span className="text-red-700">Blocked</span> : null}
      </div>

      <Modal setShowModal={setIsIpInfoModalOpen} showModal={isIpInfoModalOpen}>
        <UserIpInfoAndOrderDataMatchModal
          order={order}
          handleClose={() => setIsIpInfoModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default CustomerDetailsOnOrderTable;
