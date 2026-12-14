import { NoCartItemFound } from "@/Components/ReusableComponents/NoResultFound/NoResultFound";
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
import { useLocation, useNavigate } from "react-router-dom";
import ProductsListSkeleton from "../ReusableComponents/Loaders/ProductListSkeleton";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import ReusableFilterInput from "../ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import SingleOrderRowForCouponOrders from "./SingleOrderRowForCouponOrders";

const CouponOrdersList = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [selectedOrders, setSelectedOrders] =
    useState<AdminSingleOrderDetails[]>();
  const searchParams = new URLSearchParams(useLocation().search);
  const navigate = useNavigate();

  const phoneNumber = searchParams.get("phoneNumber") || "";
  const name = searchParams.get("name") || "";
  const size = searchParams.get("size") || "20";
  const orderStatus = searchParams.get("orderStatus") || "";
  const orderId = searchParams.get("orderId") || "";
  const page = searchParams.get("page") || 1;
  const [recentClick, setRecentClick] = useState<string>();

  const { api: couponOrdersApi, getKey: couponOrdersKey } =
    getAdminCouponOrdersListApi({
      couponType: userDetails?.role === "super-admin" ? "all" : "only-me",
    });
  const { data, isLoading } = useQuery(couponOrdersKey(), couponOrdersApi, {
    refetchOnWindowFocus: true,
  });

  const handleFilter = (value: string, type: string) => {
    navigate(
      ROUTES.ORDERS.FILTER({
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

  return (
    <div>
      <div className=" mb-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <ReusableFilterInput
            previousValue={phoneNumber}
            handleClick={(value: string) => handleFilter(value, "phoneNumber")}
            placeholder="Phone Number"
          />
          <ReusableFilterInput
            previousValue={name}
            handleClick={(value: string) => handleFilter(value, "name")}
            placeholder="Customer Name"
          />
          <ReusableFilterInput
            previousValue={orderId}
            handleClick={(value: string) => handleFilter(value, "orderId")}
            placeholder="Order ID"
          />
          <select
            className="focus:shadow-outline border-primary w-full appearance-none rounded border px-1 py-2 text-xs font-normal leading-tight focus:outline-none"
            style={{ width: "200px" }}
            name="orderStatus"
            onChange={(e) => handleFilter(e.target.value, "orderStatus")}
            value={orderStatus}
          >
            <option value="" label="All" />
            {orderStatusList?.map((option: Option) => (
              <option
                key={option.value}
                value={option.value}
                label={option.label}
              />
            ))}
          </select>
        </div>
      </div>

      {!isLoading ? (
        <div className="h-[77vh] overflow-auto 2xl:h-[82vh]">
          {data?.results?.length ? (
            <table className="relative w-full  border border-black">
              <thead className="bg-gray-100">
                <tr>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    {/* <input
                      type="checkbox"
                      checked={
                        selectedOrders?.length === orders?.results?.length
                      }
                      onClick={() => handleSelectOrUnselectAll()}
                    /> */}
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    No
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Order No
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Date
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    User Details
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Items(Q)
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Total
                  </th>
                  {userDetails?.role !== "biller" &&
                  userDetails?.role !== "collaborator" ? (
                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      TP
                    </th>
                  ) : (
                    ""
                  )}
                  {userDetails?.role !== "biller" ? (
                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      Coupon
                    </th>
                  ) : (
                    ""
                  )}
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Status
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    From
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Tracking
                  </th>
                  {/* <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Actions
                  </th> */}
                </tr>
              </thead>
              <tbody className="divide-y bg-slate-200">
                {data?.results?.map((order: CouponOrderDetails, index) => (
                  <SingleOrderRowForCouponOrders
                    key={order._id}
                    order={order.orderDetails}
                    index={index}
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
            <NoCartItemFound />
          )}
        </div>
      ) : (
        <ProductsListSkeleton />
      )}
      <div className="grid w-full grid-cols-12 items-center">
        <div className="col-span-2">
          {data?.totalCount ? (
            <span className="text-xs">
              Showing {(Number(page) - 1) * Number(size) + 1}-
              {Number(page) * Number(size) < data?.totalCount
                ? Number(page) * Number(size)
                : data?.totalCount}{" "}
              out of {data?.totalCount}
            </span>
          ) : (
            ""
          )}
        </div>
        <div className="col-span-10">
          <CustomPagination
            currentPage={Number(page)}
            currentSize={20}
            totalPages={Math.ceil(Number(data?.totalCount) / 20) ?? 1}
            handlePageChange={(page: number) =>
              handleFilter(page.toString(), "page")
            }
            handleLimitChange={(page: number) =>
              handleFilter(page.toString(), "size")
            }
            showSize={false}
          />
        </div>
      </div>
    </div>
  );
};

export default CouponOrdersList;
