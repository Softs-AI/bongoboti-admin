import { ROUTES } from "@/Routes";
import {
  adminUpdateIncompleteOrderStatusApi,
  getAdminIncompleteOrdersListApi,
  getAdminOrdersListApi,
} from "@/services/adminOrdersServices";
import {
  AdminSingleOrderDetails,
  SingleIncompleteOrderDetails,
} from "@/Types/adminOrdersTypes";
import { useMutation, useQuery } from "@tanstack/react-query";
import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiRefreshCw, FiSearch, FiX } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import AddNoteToIncompleteOrderModal from "../ReusableComponents/AddNoteToIncompleteOrderModal";
import ProductsListSkeleton from "../ReusableComponents/Loaders/ProductListSkeleton";
import Modal from "../ReusableComponents/Modal/Modal";
import { NoCartItemFound } from "../ReusableComponents/NoResultFound/NoResultFound";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import FraudCheckModal from "../SingleOrderDetails/FraudCheckModal";
import { confirmationModal } from "../utils/commonModal";
import IncompleteOrderCard from "./IncompleteOrderCard";
import IncompleteOrderHistoryModal from "./IncompleteOrderHistoryModal";
import ProcessIncompleteOrderModal from "./ProcessIncompleteOrderModal";

const PAGE_SIZE = 20;

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "Pending", label: "Pending" },
  { value: "Cancelled", label: "Cancelled" },
];

const IncompleteOrdersListOverview = () => {
  const [isFraudCheckModalOpen, setIsFraudCheckModalOpen] =
    useState<boolean>(false);
  const [isProcessOrderModalOpen, setIsProcessOrderModalOpen] = useState(false);
  const [selectedOrderForProcess, setSelectedOrderForProcess] =
    useState<SingleIncompleteOrderDetails>();
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState<boolean>(false);
  // history check: the order being checked and its customer's latest order
  const [historyOrder, setHistoryOrder] =
    useState<SingleIncompleteOrderDetails | null>(null);
  const [recentSuccessfulOrder, setRecentSuccessfulOrder] =
    useState<AdminSingleOrderDetails | null>(null);
  const [checkingOrderId, setCheckingOrderId] = useState<string>("");

  const searchParams = new URLSearchParams(useLocation().search);
  const navigate = useNavigate();

  const phoneNumber = searchParams.get("phoneNumber") || "";
  const name = searchParams.get("name") || "";
  const orderStatus = searchParams.get("status") || "";
  const orderId = searchParams.get("orderId") || "";
  const page = searchParams.get("page") || 1;

  const [searchText, setSearchText] = useState(phoneNumber || name);
  useEffect(() => {
    setSearchText(phoneNumber || name);
  }, [phoneNumber, name]);

  const { api, getKey } = getAdminIncompleteOrdersListApi({
    phoneNumber,
    name,
    orderStatus,
    orderId,
    size: PAGE_SIZE,
    page: Number(page),
  });

  const {
    data: orders,
    isLoading,
    isFetching,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const { api: updateOrderStatusApi } = adminUpdateIncompleteOrderStatusApi();

  const { mutateAsync: updateOrderStatusMutateAsync } = useMutation(
    updateOrderStatusApi,
    {
      onSuccess: () => {
        setHistoryOrder(null);
        refetch();
      },
    },
  );

  const handleCancelOrder = (order: SingleIncompleteOrderDetails) => {
    confirmationModal(
      "Are you sure you want to cancel this order?",
      "Cancel",
      () =>
        toast.promise(
          updateOrderStatusMutateAsync({
            orderId: order._id,
            status: "Cancelled",
          }),
          {
            success: "Order Status updated Successful",
            error: "Error updating status",
            loading: "Updating order status",
          },
          { id: "update-order-status" },
        ),
    );
  };

  const handleFilter = (filters: {
    phoneNumber?: string;
    name?: string;
    status?: string;
    page?: number;
  }) => {
    navigate(
      ROUTES.ORDERS.INCOMPLETE({
        phoneNumber: filters.phoneNumber ?? phoneNumber,
        name: filters.name ?? name,
        status: filters.status ?? orderStatus,
        page: filters.page ?? 1,
      }),
    );
  };

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const value = searchText.trim();
    const isPhone = /^[+\d\s-]+$/.test(value);
    handleFilter({
      phoneNumber: isPhone ? value.replace(/[\s-]/g, "") : "",
      name: isPhone ? "" : value,
    });
  };

  const handleCheckHistory = async (order: SingleIncompleteOrderDetails) => {
    setCheckingOrderId(order._id);
    try {
      const { api } = getAdminOrdersListApi({
        phoneNumber: order.phoneNumber,
        name: "",
        orderId: "",
        size: 1,
        page: 1,
      });
      const result = await api();
      setRecentSuccessfulOrder(result?.results?.[0] ?? null);
      setHistoryOrder(order);
    } catch {
      toast.error("Error searching for recent orders");
    } finally {
      setCheckingOrderId("");
    }
  };

  const openProcess = (order: SingleIncompleteOrderDetails) => {
    setSelectedOrderForProcess(order);
    setIsProcessOrderModalOpen(true);
  };

  const total = Number(orders?.total ?? 0);
  const firstShown = (Number(page) - 1) * PAGE_SIZE + 1;
  const lastShown = Math.min(Number(page) * PAGE_SIZE, total);

  return (
    <div className="flex h-full flex-col gap-3">
      {/* header */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
            Incomplete Orders
          </h1>
          <span className="rounded-full bg-[#8a1538]/10 px-2.5 py-0.5 text-xs font-semibold text-[#8a1538]">
            {total}
          </span>
          <button
            type="button"
            onClick={() => refetch()}
            aria-label="Refresh"
            title="Refresh"
            className="flex size-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          >
            <FiRefreshCw className={isFetching ? "animate-spin" : ""} />
          </button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-0.5 text-xs font-semibold">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.label}
                type="button"
                onClick={() => handleFilter({ status: tab.value })}
                className={`flex-1 rounded-md px-3 py-1.5 transition sm:flex-none ${
                  orderStatus === tab.value
                    ? "bg-white text-[#8a1538] shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <form onSubmit={handleSearch} className="relative sm:w-72">
            <FiSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search phone or name"
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pr-8 pl-9 text-sm shadow-sm outline-none transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20"
            />
            {phoneNumber || name ? (
              <button
                type="button"
                onClick={() => handleFilter({ phoneNumber: "", name: "" })}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <FiX className="size-3.5" />
              </button>
            ) : null}
          </form>
        </div>
      </div>

      {/* list */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {isLoading ? (
          <ProductsListSkeleton />
        ) : orders?.data?.length ? (
          <div className="space-y-3 pb-2">
            {orders.data.map(
              (order: SingleIncompleteOrderDetails, index: number) => (
                <IncompleteOrderCard
                  key={order._id}
                  order={order}
                  serial={firstShown + index}
                  isCheckingHistory={checkingOrderId === order._id}
                  onCheckHistory={() => handleCheckHistory(order)}
                  onProcess={() => openProcess(order)}
                  onFraudCheck={() => {
                    setSelectedOrderForProcess(order);
                    setIsFraudCheckModalOpen(true);
                  }}
                  onAddNote={() => {
                    setSelectedOrderForProcess(order);
                    setIsAddNoteModalOpen(true);
                  }}
                  onCancel={() => handleCancelOrder(order)}
                />
              ),
            )}
          </div>
        ) : (
          <NoCartItemFound />
        )}
      </div>

      {/* pagination */}
      <div className="flex flex-col items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 shadow-sm sm:flex-row">
        <span className="text-xs text-gray-500">
          {total
            ? `Showing ${firstShown}–${lastShown} of ${total}`
            : "No orders"}
        </span>
        <CustomPagination
          currentPage={Number(page)}
          totalPages={Number(orders?.pages) || 1}
          handlePageChange={(nextPage: number) =>
            handleFilter({ page: Number(nextPage) })
          }
        />
      </div>

      <Modal
        setShowModal={setIsProcessOrderModalOpen}
        showModal={isProcessOrderModalOpen}
      >
        <ProcessIncompleteOrderModal
          selectedOrderForProcess={selectedOrderForProcess}
          handleClose={() => {
            refetch();
            setHistoryOrder(null);
            setIsProcessOrderModalOpen(false);
          }}
        />
      </Modal>
      <Modal
        showModal={isFraudCheckModalOpen}
        setShowModal={setIsFraudCheckModalOpen}
      >
        <FraudCheckModal
          phoneNumber={selectedOrderForProcess?.phoneNumber as string}
          handleClose={() => setIsFraudCheckModalOpen(false)}
        />
      </Modal>
      <Modal
        showModal={isAddNoteModalOpen}
        setShowModal={setIsAddNoteModalOpen}
      >
        <AddNoteToIncompleteOrderModal
          handleClose={() => setIsAddNoteModalOpen(false)}
          orderDetails={selectedOrderForProcess}
          onNoteAdded={() => refetch()}
        />
      </Modal>
      <Modal showModal={Boolean(historyOrder)} setShowModal={() => undefined}>
        {historyOrder ? (
          <IncompleteOrderHistoryModal
            incompleteOrder={historyOrder}
            recentOrder={recentSuccessfulOrder}
            onClose={() => setHistoryOrder(null)}
            onProcess={() => {
              openProcess(historyOrder);
              setHistoryOrder(null);
            }}
            onCancelIncomplete={() => handleCancelOrder(historyOrder)}
          />
        ) : null}
      </Modal>
    </div>
  );
};

export default IncompleteOrdersListOverview;
