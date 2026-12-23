import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { CouponOrderDetails } from "@/services/couponServices";
import {
  AdminProduct,
  AdminSingleOrderDetails,
} from "@/Types/adminOrdersTypes";
import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/Routes";
import { adminTdLeft } from "../ReusableComponents/AdminTable/AdminTable";
import Modal from "../ReusableComponents/Modal/Modal";
import StatusViewer from "../ReusableComponents/StatusViewer";
import { formatOrderDate } from "./SingleOrderRowComponents/orderRowHelpers";
import ViewOrderItemsModal from "./ViewOrderItemsModal";

interface Props {
  order: AdminSingleOrderDetails;
  recentClick?: string;
  index: number;
  selectedOrders?: AdminSingleOrderDetails[];
  handleSelectOrUnSelect: (order: AdminSingleOrderDetails) => void;
  setRecentClick: (orderId: string) => void;
  couponOrderDetails: CouponOrderDetails;
}

const SingleOrderRowForCouponOrders = ({
  order,
  recentClick,
  index,
  selectedOrders,
  handleSelectOrUnSelect,
  setRecentClick,
  couponOrderDetails,
}: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [isViewOrderItemsModalOpen, setIsViewOrderItemsModalOpen] =
    useState(false);

  const getTotalQuantity = (products: any) =>
    products?.reduce((total: any, product: any) => total + product.quantity, 0);

  const getProductCost = (products: AdminProduct[]) => {
    let cost = 0;
    products.map((product: AdminProduct) => {
      cost += product.buyingPrice * product.quantity;
    });
    return cost;
  };

  const cost = getProductCost(order.products);
  const profit = order.totalAmount - cost - order.deliveryCost;
  const affiliateProfit =
    Number(couponOrderDetails?.generatedProfitOnAffiliate) -
    Number(couponOrderDetails?.discount);
  const cell = `${adminTdLeft} align-top!`;
  const quiet = "mt-0.5 text-xs text-gray-500";

  return (
    <tr
      className={
        recentClick === order?.orderId
          ? "bg-brand-50"
          : "transition-colors hover:bg-gray-50"
      }
    >
      <td className={cell}>
        <input
          type="checkbox"
          aria-label={`Select order ${order?.orderId}`}
          className="size-4 accent-brand-600"
          checked={Boolean(
            selectedOrders?.some(
              (single: AdminSingleOrderDetails) =>
                single?.orderId === order?.orderId,
            ),
          )}
          onChange={() => handleSelectOrUnSelect(order)}
        />
      </td>
      <td className={cell}>
        <Link
          to={ROUTES.ORDERS.VIEW(order?.orderId)}
          target="_blank"
          title={`Row ${index + 1}`}
          onClick={() => setRecentClick(order?.orderId)}
          className="text-sm font-semibold whitespace-nowrap text-gray-900 tabular-nums hover:text-brand-600 hover:underline"
        >
          #{order?.orderId?.replace("GMK-", "")}
        </Link>
        <p className={`${quiet} whitespace-nowrap`}>
          {formatOrderDate(order.createdAt)}
        </p>
      </td>
      <td className={`${cell} max-w-64`}>
        <p className="text-sm font-medium text-gray-900">{order?.name}</p>
        <p className="text-xs text-gray-700 tabular-nums">
          {order?.phoneNumber}
        </p>
        <p className={`${quiet} line-clamp-2`} title={order?.deliveryAddress}>
          {order?.deliveryAddress}
        </p>
        {order?.notes?.[0]?.message ? (
          <p className={quiet}>Note: {order.notes[0].message}</p>
        ) : null}
        {order?.userIpAddress ? (
          <p className={`${quiet} truncate`} title={order.userIpAddress}>
            IP {order.userIpAddress}
          </p>
        ) : null}
      </td>
      <td className={cell}>
        <button
          type="button"
          className="rounded text-sm whitespace-nowrap text-gray-900 tabular-nums underline decoration-gray-300 underline-offset-4 hover:text-brand-600"
          onClick={() => setIsViewOrderItemsModalOpen(true)}
        >
          {order?.products?.length} item
          {order?.products?.length === 1 ? "" : "s"}
        </button>
        <p className={quiet}>{getTotalQuantity(order?.products)} pcs</p>
      </td>
      <td className={`${cell} text-right! whitespace-nowrap tabular-nums`}>
        <p className="text-sm font-semibold text-gray-900">
          {order?.totalAmount}
        </p>
        <p className={quiet}>Paid {order?.paidAmount}</p>
        <p
          className={`mt-0.5 text-xs ${
            order?.dueAmount > 0 ? "text-red-700" : "text-gray-500"
          }`}
        >
          Due {order?.dueAmount}
        </p>
        <p className={quiet}>Delivery {order?.deliveryCharge}</p>
      </td>
      {userDetails?.role !== "biller" &&
      userDetails?.role !== "collaborator" ? (
        <td className={`${cell} text-right! whitespace-nowrap tabular-nums`}>
          <p
            className={`text-sm font-medium ${
              profit >= 0 ? "text-emerald-700" : "text-red-700"
            }`}
          >
            {profit?.toFixed(2)}
          </p>
          <p className={quiet}>TP {cost}</p>
          <p className={quiet}>Admin discount {order.adminDiscount ?? 0}</p>
          <p className={quiet}>
            Courier cost {order?.deliveryCost?.toFixed(2)}
          </p>
        </td>
      ) : null}
      {userDetails?.role !== "biller" ? (
        <td className={`${cell} tabular-nums`}>
          <p className="text-sm font-medium text-gray-900">
            {couponOrderDetails?.couponDetails.couponCode}
          </p>
          <p className={quiet}>
            {couponOrderDetails?.couponCreatorDetails?.name}
          </p>
          <p className={quiet}>
            Discount {order.couponDiscount.toFixed(2) ?? 0}, profit{" "}
            {affiliateProfit.toFixed(2)}
          </p>
          <p className={quiet}>Payment: {couponOrderDetails?.paymentStatus}</p>
        </td>
      ) : null}
      <td className={cell}>
        <StatusViewer status={order?.orderStatus} />
        <p className={`${quiet} whitespace-nowrap`}>
          {formatOrderDate(order.updatedAt)}
        </p>
      </td>
      <td className={cell}>{order?.createdFrom}</td>
      <td className={cell}>
        {order.courierTracking ? (
          <Link
            to={`https://merchant.pathao.com/tracking?consignment_id=${order?.courierTracking}&phone=${order.phoneNumber}`}
            target="_blank"
            onClick={() => setRecentClick(order?.orderId)}
            className="text-gray-900 underline decoration-gray-300 underline-offset-4 hover:text-brand-600"
          >
            {order?.courierTracking}
          </Link>
        ) : (
          <span className="text-gray-500">Not booked</span>
        )}

      <Modal
        showModal={isViewOrderItemsModalOpen}
        setShowModal={setIsViewOrderItemsModalOpen}
      >
        <ViewOrderItemsModal
          orderDetails={order}
          handleClose={() => setIsViewOrderItemsModalOpen(false)}
        />
        </Modal>
      </td>
    </tr>
  );
};

export default SingleOrderRowForCouponOrders;
