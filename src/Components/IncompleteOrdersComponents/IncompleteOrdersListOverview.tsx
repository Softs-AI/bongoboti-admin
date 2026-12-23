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
import { FiInbox, FiRefreshCw, FiSearch, FiX } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import AddNoteToIncompleteOrderModal from "../ReusableComponents/AddNoteToIncompleteOrderModal";
import {
  AdminListFooter,
  adminTableWrapClass,
} from "../ReusableComponents/AdminTable/AdminTable";
import { getFieldClass } from "../ReusableComponents/formFieldStyles";
import Modal from "../ReusableComponents/Modal/Modal";
import FraudCheckModal from "../SingleOrderDetails/FraudCheckModal";
import {
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  TableSkeleton,
  Tabs,
} from "../ui";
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
    isError,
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

  return (
    <div className="flex h-full min-h-0 flex-col max-lg:h-auto">
      <PageHeader
        title="Incomplete orders"
        count={total}
        description="Checkouts that were started but not placed."
        actions={
          <>
            <form
              onSubmit={handleSearch}
              role="search"
              className="relative w-64 sm:w-72"
            >
              <FiSearch
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                aria-label="Search by phone or name"
                placeholder="Search phone or name"
                className={getFieldClass(false, "pr-9 pl-9")}
              />
              {phoneNumber || name ? (
                <button
                  type="button"
                  onClick={() => handleFilter({ phoneNumber: "", name: "" })}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-1 flex size-7 -translate-y-1/2 items-center justify-center rounded text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                >
                  <FiX className="size-3.5" />
                </button>
              ) : null}
            </form>
            <IconButton label="Refresh" size="md" onClick={() => refetch()}>
              <FiRefreshCw
                className={`size-4 ${isFetching ? "animate-spin" : ""}`}
              />
            </IconButton>
          </>
        }
      />

      <Tabs
        label="Status"
        className="mb-3"
        value={orderStatus}
        options={STATUS_TABS}
        onChange={(status) => handleFilter({ status })}
      />

      <div className={adminTableWrapClass}>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState
            message="Incomplete orders could not be loaded."
            onRetry={() => refetch()}
          />
        ) : orders?.data?.length ? (
          <div className="divide-y divide-line">
            {orders.data.map((order: SingleIncompleteOrderDetails, index: number) => (
              <IncompleteOrderCard
                key={order._id}
                order={order}
                serial={(Number(page) - 1) * PAGE_SIZE + index + 1}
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
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FiInbox />}
            title="No incomplete orders here"
            message="Checkouts that customers leave unfinished appear in this list."
            action={
              phoneNumber || name ? (
                <Button
                  onClick={() => handleFilter({ phoneNumber: "", name: "" })}
                >
                  Clear search
                </Button>
              ) : undefined
            }
          />
        )}
      </div>

      <AdminListFooter
        totalCount={total}
        page={Number(page)}
        pageSize={PAGE_SIZE}
        totalPages={Number(orders?.pages) || 1}
        onPageChange={(nextPage: number) =>
          handleFilter({ page: Number(nextPage) })
        }
        emptyLabel="No orders"
      />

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
