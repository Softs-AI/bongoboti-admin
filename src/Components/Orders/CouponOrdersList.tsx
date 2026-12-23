import {
  AdminListFooter,
  AdminTableWrap,
  adminTableClass,
  adminThLeft,
} from "@/Components/ReusableComponents/AdminTable/AdminTable";
import { SelectField } from "@/Components/ReusableComponents/FilterControls/FilterControls";
import {
  EmptyState,
  ErrorState,
  PageHeader,
  TableSkeleton,
  Toolbar,
} from "@/Components/ui";
import { Option, orderStatusList } from "@/Components/utils/filterOptionData";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { useQuery } from "@tanstack/react-query";

import {
  CouponOrderDetails,
  getAdminCouponOrdersListApi,
} from "@/services/couponServices";
import { useContext, useState } from "react";
import { FiActivity, FiTag } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import ReusableFilterInput from "../ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import SingleOrderRowForCouponOrders from "./SingleOrderRowForCouponOrders";

const PAGE_SIZE = 20;

const includesText = (value: unknown, search: string) =>
  String(value ?? "")
    .toLowerCase()
    .includes(search.trim().toLowerCase());

const CouponOrdersList = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [selectedOrders, setSelectedOrders] =
    useState<AdminSingleOrderDetails[]>();
  const searchParams = new URLSearchParams(useLocation().search);
  const navigate = useNavigate();

  const phoneNumber = searchParams.get("phoneNumber") || "";
  const name = searchParams.get("name") || "";
  const orderStatus = searchParams.get("orderStatus") || "";
  const orderId = searchParams.get("orderId") || "";
  const [recentClick, setRecentClick] = useState<string>();

  const { api: couponOrdersApi, getKey: couponOrdersKey } =
    getAdminCouponOrdersListApi({
      couponType: userDetails?.role === "super-admin" ? "all" : "only-me",
    });
  const { data, isLoading, isError, refetch } = useQuery(couponOrdersKey(), couponOrdersApi, {
    refetchOnWindowFocus: true,
  });

  // The API returns every coupon order at once, so filters and pages apply here.
  const filteredOrders = (data?.results ?? []).filter(
    ({ orderDetails }) =>
      orderDetails &&
      includesText(orderDetails.phoneNumber, phoneNumber) &&
      includesText(orderDetails.name, name) &&
      includesText(orderDetails.orderId, orderId) &&
      (!orderStatus || orderDetails.orderStatus === orderStatus)
  );
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const page = Math.min(
    Math.max(1, Number(searchParams.get("page")) || 1),
    totalPages
  );
  const firstIndex = (page - 1) * PAGE_SIZE;
  const visibleOrders = filteredOrders.slice(
    firstIndex,
    firstIndex + PAGE_SIZE
  );
  const hasFilters = Boolean(phoneNumber || name || orderId || orderStatus);

  const handleFilter = (value: string, type: string) => {
    navigate(
      ROUTES.COUPON_ORDERS_FILTER({
        phoneNumber: type === "phoneNumber" ? value : phoneNumber,
        name: type === "name" ? value : name,
        orderId: type === "orderId" ? value : orderId,
        orderStatus: type === "orderStatus" ? value : orderStatus,
        page: type === "page" ? Number(value) : 1,
      })
    );
  };

  const handleSelectOrUnSelect = (order: AdminSingleOrderDetails) => {
    const isExist = selectedOrders?.some(
      (singleOrder: AdminSingleOrderDetails) =>
        singleOrder?.orderId === order?.orderId
    );
    if (isExist) {
      const others = selectedOrders?.filter(
        (single: AdminSingleOrderDetails) => single.orderId !== order?.orderId
      );
      setSelectedOrders(others);
    } else {
      if (selectedOrders?.length) {
        setSelectedOrders([...selectedOrders, order]);
      } else {
        setSelectedOrders([order]);
      }
    }
  };

  const canSeeCost =
    userDetails?.role !== "biller" && userDetails?.role !== "collaborator";

  return (
    <div className="flex h-full min-h-0 flex-col max-lg:h-auto">
      <PageHeader
        title="Coupon orders"
        count={data ? filteredOrders.length : undefined}
        description="Orders placed with an affiliate or staff coupon."
      />
      <Toolbar>
        <div className="w-full sm:w-44">
          <ReusableFilterInput
            previousValue={phoneNumber}
            handleClick={(value: string) => handleFilter(value, "phoneNumber")}
            placeholder="Phone number"
          />
        </div>
        <div className="w-full sm:w-44">
          <ReusableFilterInput
            previousValue={name}
            handleClick={(value: string) => handleFilter(value, "name")}
            placeholder="Customer name"
          />
        </div>
        <div className="w-full sm:w-40">
          <ReusableFilterInput
            previousValue={orderId}
            handleClick={(value: string) => handleFilter(value, "orderId")}
            placeholder="Order ID"
          />
        </div>
        <SelectField
          icon={FiActivity}
          value={orderStatus}
          allLabel="All statuses"
          options={orderStatusList.map((option: Option) => ({
            value: String(option.value),
            label: String(option.label),
          }))}
          onChange={(value) => handleFilter(value, "orderStatus")}
          className="w-full sm:w-44"
        />
      </Toolbar>

      <AdminTableWrap>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState
            message="Coupon orders could not be loaded."
            onRetry={() => refetch()}
          />
        ) : visibleOrders.length ? (
          <table className={`${adminTableClass} min-w-[1040px]`}>
            <thead>
              <tr>
                <th className={`${adminThLeft} w-10`}>
                  <span className="sr-only">Select</span>
                </th>
                <th className={adminThLeft}>Order</th>
                <th className={adminThLeft}>Customer</th>
                <th className={adminThLeft}>Items</th>
                <th className={`${adminThLeft} text-right!`}>Total (৳)</th>
                {canSeeCost ? (
                  <th className={`${adminThLeft} text-right!`}>Profit (৳)</th>
                ) : null}
                {userDetails?.role !== "biller" ? (
                  <th className={adminThLeft}>Coupon</th>
                ) : null}
                <th className={adminThLeft}>Status</th>
                <th className={adminThLeft}>Source</th>
                <th className={adminThLeft}>Tracking</th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.map((order: CouponOrderDetails, index) => (
                <SingleOrderRowForCouponOrders
                  key={order._id}
                  order={order.orderDetails}
                  index={firstIndex + index}
                  selectedOrders={selectedOrders}
                  handleSelectOrUnSelect={handleSelectOrUnSelect}
                  recentClick={recentClick}
                  setRecentClick={setRecentClick}
                  couponOrderDetails={order}
                />
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState
            icon={<FiTag />}
            title={hasFilters ? "No matching orders" : "No coupon orders"}
            message={
              hasFilters
                ? "Change or clear the filters to see more."
                : "Orders that use a coupon code appear here."
            }
          />
        )}
      </AdminTableWrap>

      <AdminListFooter
        totalCount={filteredOrders.length}
        page={page}
        pageSize={PAGE_SIZE}
        totalPages={totalPages}
        onPageChange={(page: number) => handleFilter(page.toString(), "page")}
        emptyLabel="No coupon orders"
      />
    </div>
  );
};

export default CouponOrdersList;
