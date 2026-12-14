import Modal from "@/Components/ReusableComponents/Modal/Modal";
import { confirmationModal } from "@/Components/utils/commonModal";
import {
  copyToClipboard,
  getCustomerType,
} from "@/Components/utils/PriceCalculator";
import { ROUTES } from "@/Routes";
import {
  adminSuspendUserApi,
  adminSuspendUserIPApi,
} from "@/services/adminUsersServices";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { BiHistory } from "react-icons/bi";
import { CgUnblock } from "react-icons/cg";
import { FaEdit, FaShieldAlt, FaUser, FaUserCircle, FaWhatsapp } from "react-icons/fa";
import { FaMagnifyingGlass, FaMobileScreen } from "react-icons/fa6";
import { IoCall, IoLocation } from "react-icons/io5";
import { MdBlock, MdOutlineSpeakerNotes } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import UserIpInfoAndOrderDataMatchModal from "./UserIpInfoAndOrderDataMatchModal";

interface Props {
  order: AdminSingleOrderDetails;
  setEditUserDetailsModal: (value: boolean) => void;
  refetch: () => void;
  handleFraudCheck?: () => void;
}
const CustomerDetailsOnOrderTable = ({
  order,
  setEditUserDetailsModal,
  refetch,
  handleFraudCheck,
}: Props) => {
  const navigate = useNavigate();
  const customerType = getCustomerType(order?.userId);
  const [isIpInfoModalOpen, setIsIpInfoModalOpen] = useState(false);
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

  const historySegments = [
    {
      key: "success",
      label: "Success",
      count: history.success,
      status: "Confirmed",
      bar: "bg-gradient-to-r from-emerald-400 to-emerald-600",
      dot: "bg-emerald-500",
      text: "text-emerald-700",
    },
    {
      key: "pending",
      label: "Pending",
      count: history.pending,
      status: "Pending",
      bar: "bg-gradient-to-r from-amber-300 to-amber-500",
      dot: "bg-amber-400",
      text: "text-amber-700",
    },
    {
      key: "cancelled",
      label: "Cancelled",
      count: history.cancelled,
      status: "Cancelled",
      bar: "bg-gradient-to-r from-rose-400 to-rose-600",
      dot: "bg-rose-500",
      text: "text-rose-700",
    },
    {
      key: "other",
      label: "Other",
      count: otherCount,
      status: "",
      bar: "bg-slate-300",
      dot: "bg-slate-400",
      text: "text-slate-600",
    },
  ];

  const successTone =
    successRate >= 80
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
      : successRate >= 50
        ? "bg-amber-50 text-amber-700 ring-amber-200"
        : "bg-rose-50 text-rose-700 ring-rose-200";

  const iconButton =
    "inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded transition focus:outline-none focus:ring-2 focus:ring-[#8a1538]/40";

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

  const handleFilter = ({ orderStatus }: { orderStatus?: string }) => {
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

  return (
    <div className="min-w-[210px] max-w-[280px]">
      <div className="flex flex-col gap-1 text-[11px]">
        {/* Name + quick actions */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#da1849] to-[#6b1030] text-[10px] font-bold text-white uppercase">
              {order?.name?.trim()?.[0] ?? <FaUser className="text-[9px]" />}
            </span>
            <span
              className="cursor-pointer truncate text-[13px] font-bold text-gray-900 hover:text-[#8a1538]"
              title={`${order?.name} — click to copy`}
              onClick={() => copyToClipboard(order?.name, "Name")}
            >
              {order?.name}
            </span>
          </div>
          <div className="flex shrink-0 items-center">
            {order?.userId?._id ? (
              <Link
                to={ROUTES.USERS.VIEW(order.userId._id)}
                target="_blank"
                className={`${iconButton} text-[#8a1538] hover:bg-[#f3e2e6] hover:text-[#6b1030]`}
                title="Open customer profile"
                aria-label="Open customer profile"
              >
                <FaUserCircle className="text-[12px]" />
              </Link>
            ) : null}
            <button
              onClick={handleFraudCheck}
              className={`${iconButton} text-slate-400 hover:bg-slate-100 hover:text-blue-600`}
              title="Check Fraud"
            >
              <FaShieldAlt className="text-[11px]" />
            </button>
            <button
              onClick={() => handleFilter({ orderStatus: "" })}
              className={`${iconButton} text-slate-400 hover:bg-slate-100 hover:text-blue-600`}
              title="Find Orders"
            >
              <FaMagnifyingGlass className="text-[11px]" />
            </button>
            <button
              onClick={() => setEditUserDetailsModal(true)}
              className={`${iconButton} text-slate-400 hover:bg-slate-100 hover:text-orange-500`}
              title="Edit Customer Details"
            >
              <FaEdit className="text-[11px]" />
            </button>
          </div>
        </div>

        {/* Phone */}
        <div className="flex items-center gap-1">
          <span
            className="mr-0.5 cursor-pointer text-[12px] font-bold whitespace-nowrap text-gray-800 tabular-nums hover:text-[#8a1538]"
            title={`${order?.phoneNumber} — click to copy`}
            onClick={() => copyToClipboard(order?.phoneNumber, "Phone Number")}
          >
            {order?.phoneNumber}
          </span>
          {telPhone ? (
            <a
              href={`tel:${telPhone}`}
              className={`${iconButton} text-green-600 hover:bg-green-50`}
              title="Call customer"
              aria-label="Call customer"
            >
              <IoCall className="text-[11px]" />
            </a>
          ) : null}
          {whatsappPhone ? (
            <a
              href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
                whatsappDefaultMessage,
              )}`}
              target="_blank"
              rel="noreferrer"
              className={`${iconButton} text-emerald-600 hover:bg-emerald-50`}
              title="Message customer on WhatsApp"
              aria-label="Message customer on WhatsApp"
            >
              <FaWhatsapp className="text-[11px]" />
            </a>
          ) : null}
          <button
            className={`${iconButton} ${
              order?.userId?.isSuspended
                ? "text-green-600 hover:bg-green-50"
                : "text-rose-500 hover:bg-rose-50"
            }`}
            title={order?.userId?.isSuspended ? "Unblock Phone" : "Block Phone"}
            onClick={() =>
              handleSuspendUser({
                id: order?.userId?._id,
                isSuspended: !order?.userId?.isSuspended,
              })
            }
          >
            {order?.userId?.isSuspended ? (
              <CgUnblock className="text-[11px]" />
            ) : (
              <MdBlock className="text-[11px]" />
            )}
          </button>
        </div>

        {/* Address */}
        <div className="flex items-start gap-1">
          <IoLocation className="mt-px shrink-0 text-[11px] text-blue-500" />
          <span
            className="line-clamp-2 cursor-pointer leading-snug text-gray-600 hover:text-[#8a1538]"
            title={`${order?.deliveryAddress} — click to copy`}
            onClick={() => copyToClipboard(order?.deliveryAddress, "Address")}
          >
            {order?.deliveryAddress}
          </span>
        </div>

        {/* First note */}
        {order?.notes?.[0]?.message ? (
          <div
            className="flex cursor-pointer items-start gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-amber-900 hover:bg-amber-100/70"
            title="Click to copy"
            onClick={() =>
              copyToClipboard(order?.notes[0]?.message, "Order Note")
            }
          >
            <MdOutlineSpeakerNotes className="mt-px shrink-0 text-[11px] text-amber-500" />
            <span className="line-clamp-2 leading-snug">
              {order?.notes[0]?.message}
            </span>
          </div>
        ) : null}

        {/* IP */}
        <div className="flex items-center gap-1">
          <FaMobileScreen className="shrink-0 text-[11px] text-yellow-600" />
          <span
            className="truncate font-mono text-[10px] text-slate-500"
            title={order?.userIpAddress}
          >
            {displayIp || "—"}
          </span>
          <button
            title={
              order?.userId?.suspendedIpAddress ? "Unblock IP" : "Block IP"
            }
            className={`${iconButton} ${
              order?.userId?.suspendedIpAddress
                ? "text-green-600 hover:bg-green-50"
                : "text-rose-500 hover:bg-rose-50"
            }`}
            onClick={() =>
              handleSuspendIP({
                id: order?.userId?._id,
                isSuspended: !order?.userId?.suspendedIpAddress,
              })
            }
          >
            {order?.userId?.suspendedIpAddress ? (
              <CgUnblock className="text-[11px]" />
            ) : (
              <MdBlock className="text-[11px]" />
            )}
          </button>
          <button
            onClick={() => setIsIpInfoModalOpen(true)}
            className={`${iconButton} text-slate-400 hover:bg-slate-100 hover:text-blue-600`}
            title="Match IP info with order data"
          >
            <FaMagnifyingGlass className="text-[10px]" />
          </button>
        </div>

        {/* Order history: one header line, thin bar, inline legend */}
        <div className="mt-0.5 border-t border-dashed border-gray-200 pt-1.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleFilter({ orderStatus: "" })}
              className="flex cursor-pointer items-center gap-0.5 font-semibold text-slate-500 hover:text-blue-600"
              title="View all orders from this customer"
            >
              <BiHistory className="text-xs text-[#8a1538]" />
              <span className="font-bold text-gray-900 tabular-nums">
                {history.total}
              </span>
              order{history.total === 1 ? "" : "s"}
            </button>
            {history.total ? (
              <span
                className={`rounded px-1 text-[10px] font-bold ring-1 ${successTone}`}
                title="Confirmed + completed orders out of all orders"
              >
                {successRate.toFixed(0)}% success
              </span>
            ) : null}
            <span
              className={`ml-auto rounded px-1.5 text-[10px] leading-4 font-bold ${customerType.color}`}
            >
              {customerType.label}
            </span>
          </div>

          {history.total ? (
            <>
              <div className="mt-1 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                {historySegments.map((segment) =>
                  segment.count ? (
                    <button
                      key={segment.key}
                      type="button"
                      disabled={!segment.status}
                      onClick={() =>
                        handleFilter({ orderStatus: segment.status })
                      }
                      title={`${segment.label}: ${segment.count} (${percent(
                        segment.count,
                      ).toFixed(1)}%)`}
                      className={`h-full transition-opacity hover:opacity-80 enabled:cursor-pointer ${segment.bar}`}
                      style={{ width: `${percent(segment.count)}%` }}
                    />
                  ) : null,
                )}
              </div>
              <div className="mt-1 flex flex-nowrap items-center gap-x-2 overflow-hidden text-[10px]">
                {historySegments
                  .filter(
                    (segment) => segment.key !== "other" || segment.count > 0,
                  )
                  .map((segment) => (
                    <button
                      key={segment.key}
                      type="button"
                      disabled={!segment.status}
                      onClick={() =>
                        handleFilter({ orderStatus: segment.status })
                      }
                      title={`${segment.label}: ${segment.count} (${percent(
                        segment.count,
                      ).toFixed(1)}%)`}
                      className="flex items-center gap-1 whitespace-nowrap enabled:cursor-pointer enabled:hover:underline"
                    >
                      <span
                        className={`size-1.5 shrink-0 rounded-full ${segment.dot}`}
                      />
                      <span className="text-slate-500">{segment.label}</span>
                      <span className={`font-bold tabular-nums ${segment.text}`}>
                        {segment.count}
                      </span>
                    </button>
                  ))}
              </div>
            </>
          ) : (
            <p className="mt-0.5 text-[10px] text-slate-400 italic">
              First order — no history yet
            </p>
          )}
        </div>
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
