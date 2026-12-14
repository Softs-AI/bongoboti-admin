import { NoCartItemFound } from "@/Components/ReusableComponents/NoResultFound/NoResultFound";
import { orderStatusList } from "@/Components/utils/filterOptionData";
import { ROUTES } from "@/Routes";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import {
  getAdminOrderListSummaryApi,
  getAdminOrdersListApi,
} from "@/services/adminOrdersServices";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ProductsListSkeleton from "../ReusableComponents/Loaders/ProductListSkeleton";
import Modal from "../ReusableComponents/Modal/Modal";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import OrdersFilterBar from "./OrdersFilterBar";
import OrderSummaryStrip from "./OrderSummaryStrip";
import SingleOrderRow from "./SingleOrderRowComponents/SingleOrderRow";

const OrdersList = () => {
  // const { userDetails }: ContextDataType = useContext(DataContext);
  const [selectedOrders, setSelectedOrders] =
    useState<AdminSingleOrderDetails[]>();
  const searchParams = new URLSearchParams(useLocation().search);
  const navigate = useNavigate();

  const phoneNumber = searchParams.get("phoneNumber") || "";
  const name = searchParams.get("name") || "";
  const orderStatus = searchParams.get("orderStatus") || "";
  const orderId = searchParams.get("orderId") || "";
  const createdFrom = searchParams.get("createdFrom") || "";
  const customerSource = searchParams.get("customerSource") || "";
  const page = searchParams.get("page") || 1;
  const [recentClick, setRecentClick] = useState<string>();
  const [isSyncingWithPathao, setIsSyncingWithPathao] =
    useState<boolean>(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState<boolean>(false);

  const { api, getKey } = getAdminOrdersListApi({
    phoneNumber,
    name,
    orderStatus,
    orderId,
    createdFrom,
    customerSource,
    size: 20,
    page: Number(page),
  });

  const summaryQuery = getAdminOrderListSummaryApi({
    phoneNumber,
    name,
    orderId,
    createdFrom,
    customerSource,
  });
  const { data: summaryData } = useQuery(
    summaryQuery.getKey(),
    summaryQuery.api,
    { refetchOnWindowFocus: true, keepPreviousData: true }
  );
  const summary = summaryData?.result;

  const {
    data: orders,
    isLoading,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const handleFilter = (value: string, type: string) => {
    navigate(
      ROUTES.ORDERS.FILTER({
        phoneNumber: type === "phoneNumber" ? value : phoneNumber,
        name: type === "name" ? value : name,
        orderId: type === "orderId" ? value : orderId,
        orderStatus: type === "orderStatus" ? value : orderStatus,
        createdFrom: type === "createdFrom" ? value : createdFrom,
        customerSource: type === "customerSource" ? value : customerSource,
        page: type === "page" ? Number(value) : 1,
      })
    );
  };


  /*   const handleSyncOrders = async () => {
    setIsSyncingWithPathao(true);
    const dataArray: any = [];
    orders?.results.map((order: AdminSingleOrderDetails) => {
      if (
        order.courierTracking &&
        (order.orderStatus === "Tracking Id Added" ||
          order.orderStatus === "Parcel Sent")
      ) {
        dataArray.push({
          orderId: order.orderId,
          trackingId: order.courierTracking,
        });
      }
    });

    if (dataArray?.length) {
      try {
        await axios.post<any>(`${BASE_URL_ADMIN}/pathao/sync-orders`, {
          access_token: Cookies.get("pathao_access_token"),
          orders: dataArray,
        });
        setIsSyncingWithPathao(false);
        refetch();
      } catch (error) {
        console.log(error);
        setIsSyncingWithPathao(false);
      }
    } else {
      setIsSyncingWithPathao(false);
    }
  }; */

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

  /* const handleSelectOrUnselectAll = () => {
    if (selectedOrders?.length === orders?.results.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders?.results);
    }
  }; */

  /*  const handleMultiplePdf = async () => {
    const blob = await pdf(
      <Document>
        {selectedOrders?.map((order: AdminSingleOrderDetails) => (
          <SinglePage
            orderDetails={order}
            userDetails={userDetails}
            key={order?.orderId}
          />
        ))}
      </Document>
    ).toBlob();

    // Create a URL for the blob and open it in a new window
    const url = URL.createObjectURL(blob);
    window.open(url);
  }; */

  return (
    // Fills the layout's content area exactly; only the table body scrolls,
    // so the page itself never gets a vertical scrollbar.
    <div className="flex h-full min-h-0 flex-col pb-1">
      <div className="shrink-0">
      <OrdersFilterBar
        values={{
          phoneNumber,
          name,
          orderId,
          orderStatus,
          createdFrom,
          customerSource,
        }}
        statusOptions={orderStatusList}
        createdFromOptions={summary?.createdFromOptions}
        customerSourceOptions={summary?.customerSourceOptions}
        totalCount={orders?.totalCount}
        onChange={(key, value) => handleFilter(value, key)}
        onClear={() => navigate(ROUTES.ORDERS.HOME)}
      />

      <OrderSummaryStrip
        summary={summary}
        activeStatus={orderStatus}
        onSelect={(status) => handleFilter(status, "orderStatus")}
      />
      </div>

      {!isLoading ? (
        <div className="min-h-[320px] flex-1 overflow-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          {orders?.results?.length ? (
            <table className="relative w-full border-separate border-spacing-0">
              <thead>
                <tr>
                  {/* <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    <input
                      type="checkbox"
                      checked={
                        selectedOrders?.length === orders?.results?.length
                      }
                      onClick={() => handleSelectOrUnselectAll()}
                    />
                  </th> */}
                  <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    #
                  </th>
                  <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    Order Details
                  </th>
                  {/* <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    Date
                  </th> */}
                  <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    Customer & history
                  </th>
                  {/* <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    Items(Q)
                  </th> */}
                  <th className="hidden xl:table-cell sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    Notes
                  </th>
                  <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    Payment
                  </th>
                  {/* <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    Payment Details
                  </th> */}
                  {/* {userDetails?.role !== "biller" ? (
                    <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                      TP
                    </th>
                  ) : (
                    ""
                  )} */}
                  <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    POS & Tracking
                  </th>
                  <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-center text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    Status & Source
                  </th>
                  {/* <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    Tracking
                  </th> */}
                  <th className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-2 py-2.5 text-center text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders?.results?.map(
                  (order: AdminSingleOrderDetails, index) => (
                    <SingleOrderRow
                      key={order._id}
                      order={order}
                      index={index}
                      selectedOrders={selectedOrders}
                      handleSelectOrUnSelect={handleSelectOrUnSelect}
                      recentClick={recentClick}
                      setRecentClick={setRecentClick}
                      refetch={refetch}
                    />
                  ),
                )}
              </tbody>
            </table>
          ) : (
            <NoCartItemFound />
          )}
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-hidden">
          <ProductsListSkeleton />
        </div>
      )}
      <div className="grid w-full shrink-0 grid-cols-12 items-center pt-1">
        <div className="col-span-5">
          {orders?.totalCount ? (
            <span className="text-xs">
              Showing {(Number(page) - 1) * 20 + 1}-
              {Number(page) * 20 < orders?.totalCount
                ? Number(page) * 20
                : orders?.totalCount}{" "}
              out of {orders?.totalCount}
            </span>
          ) : (
            ""
          )}
        </div>
        <div className="col-span-7">
          <CustomPagination
            currentPage={Number(page)}
            totalPages={Number(orders?.totalPage) ?? 1}
            handlePageChange={(page: number) =>
              handleFilter(page.toString(), "page")
            }
          />
        </div>
      </div>
      <Modal
        showModal={isSyncingWithPathao}
        setShowModal={setIsSyncingWithPathao}
      >
        <div>
          <div
            className="flex items-center justify-center"
            style={{ height: "40vh" }}
          >
            <div className="h-20 w-20 animate-spin rounded-full border-t-4 border-blue-500"></div>
          </div>
          <h2 className="text-2xl font-bold text-red-600">
            Please wait Updating Order status...
          </h2>
        </div>
      </Modal>
      <Modal showModal={isPdfGenerating} setShowModal={setIsPdfGenerating}>
        <div>
          <div
            className="flex items-center justify-center"
            style={{ height: "40vh" }}
          >
            <div className="h-20 w-20 animate-spin rounded-full border-t-4 border-blue-500"></div>
          </div>
          <h2 className="text-2xl font-bold text-red-600">
            Please wait generating PDF...
          </h2>
        </div>
      </Modal>
    </div>
  );
};

export default OrdersList;
