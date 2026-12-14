import SingleOrderRow from "@/Components/Orders/SingleOrderRowComponents/SingleOrderRow";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { useContext, useState } from "react";

interface Props {
  orderList: AdminSingleOrderDetails[];
  refetch: () => void;
}

const OrderListViewer = ({ orderList, refetch }: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [recentClick, setRecentClick] = useState<string>();
  const [selectedOrders, setSelectedOrders] =
    useState<AdminSingleOrderDetails[]>();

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
    <table className="relative w-full  border border-black">
      <thead className="bg-gray-100">
        <tr>
          <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
            <input
              type="checkbox"
              /* checked={
                        selectedOrders?.length === orders?.results?.length
                      } */
              // onClick={() => handleSelectOrUnselectAll()}
            />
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
          {userDetails?.role !== "biller" ? (
            <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
              TP
            </th>
          ) : (
            ""
          )}
          <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
            POS
          </th>
          <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
            Status & Tracking
          </th>
          <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
            From
          </th>
          {/* <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
            Tracking
          </th> */}
          <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
            Actions
          </th>
        </tr>
      </thead>
      <tbody className="divide-y bg-slate-200">
        {orderList?.map((order: AdminSingleOrderDetails, index) => (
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
        ))}
      </tbody>
    </table>
  );
};

export default OrderListViewer;
