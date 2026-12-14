import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { CouponOrderDetails } from "@/services/couponServices";
import {
  AdminProduct,
  AdminSingleOrderDetails,
} from "@/Types/adminOrdersTypes";
import { useContext, useState } from "react";
import { FaUser } from "react-icons/fa";
import { FaMobileScreen } from "react-icons/fa6";
import { IoCall, IoLocation } from "react-icons/io5";
import { MdOutlineSpeakerNotes } from "react-icons/md";
import { Link } from "react-router-dom";
import Modal from "../ReusableComponents/Modal/Modal";
import StatusViewer from "../ReusableComponents/StatusViewer";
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

  return (
    <tr
      key={order?._id}
      className={
        recentClick === order?.orderId
          ? "bg-[#eb4c74] text-black"
          : index % 2 === 0
          ? "bg-gray-50"
          : ""
      }
    >
      <td className="border border-gray-300 p-1 text-center text-xs font-normal">
        <input
          type="checkbox"
          checked={selectedOrders?.some(
            (single: AdminSingleOrderDetails) =>
              single?.orderId === order?.orderId
          )}
          onClick={() => handleSelectOrUnSelect(order)}
        />
      </td>
      <td className="border border-gray-300 p-1 text-center text-xs font-normal">
        {index + 1}
      </td>
      <td className="border border-gray-300 p-1 text-center text-xs font-normal">
        {order?.orderId?.replace("GMK-", "")}
      </td>
      <td className="w-[100px] border border-gray-300 px-2 py-2 text-center text-xs font-normal">
        {new Intl.DateTimeFormat("en-US", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date(order.createdAt))}
        <br />
        {new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date(order.createdAt))}
      </td>
      <td className="border border-gray-300 p-1 text-start text-xs font-normal">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1 ">
            <div className="flex items-start gap-2">
              <div>
                <FaUser className="text-sm text-slate-400" />
              </div>
              <span>{order?.name}</span>
            </div>
            <div className="flex items-start gap-2">
              <div>
                <IoCall className="text-sm text-slate-400" />
              </div>
              <span>{order?.phoneNumber}</span>
            </div>
            <div className="flex items-start gap-2">
              <div>
                <IoLocation className="text-sm text-slate-400" />
              </div>
              <span>{order?.deliveryAddress}</span>
            </div>
            <div className="flex items-start gap-2">
              <div>
                <MdOutlineSpeakerNotes className="text-sm text-slate-400" />
              </div>
              <span>{order?.notes[0]?.message ?? ""}</span>
            </div>
            <div className="flex items-start gap-2">
              <div>
                <FaMobileScreen className="text-sm text-slate-400" />
              </div>
              <span>{order?.userIpAddress}</span>
            </div>
          </div>
        </div>
      </td>
      <td className="border border-gray-300 p-1 text-center text-xs font-normal">
        <button
          className="rounded bg-orange-400 px-2 py-1 text-white"
          onClick={() => setIsViewOrderItemsModalOpen(true)}
        >
          {order?.products?.length}({getTotalQuantity(order?.products)})
        </button>
      </td>
      <td className="border border-gray-300 p-1 text-xs font-normal">
        <div className="flex flex-col gap-1  ">
          <div className="flex items-center gap-2">
            <span>Total:</span>
            <span className="font-bold">{order?.totalAmount}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Paid :</span>
            <span className="font-bold">{order?.paidAmount}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Due :</span>
            <span className="font-bold">{order?.dueAmount}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>DC:</span>
            <span className="font-bold">{order?.deliveryCharge}</span>
          </div>
        </div>
      </td>
      {userDetails?.role !== "biller" &&
      userDetails?.role !== "collaborator" ? (
        <td className="border border-gray-300 p-1 text-xs font-normal">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span>TP:</span>
              <span className="font-bold">
                {getProductCost(order.products)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>AD:</span>
              <span className="font-bold">{order.adminDiscount ?? 0}</span>
            </div>
            <div className="flex items-center gap-2">
              <span>Cost:</span>
              <span className="font-bold">
                {order?.deliveryCost?.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>Profit:</span>
              <span className="font-bold">
                {(
                  order.totalAmount -
                  getProductCost(order.products) -
                  order.deliveryCost
                )?.toFixed(2)}
              </span>
            </div>
          </div>
        </td>
      ) : (
        ""
      )}
      {userDetails?.role !== "biller" ? (
        <td className="border border-gray-300 p-1 text-xs font-normal">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span>CODE:</span>
              <span className="font-bold">
                {couponOrderDetails?.couponDetails.couponCode}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>Discount:</span>
              <span className="font-bold">
                {order.couponDiscount.toFixed(2) ?? 0}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>Profit:</span>
              <span className="font-bold">
                {(
                  Number(couponOrderDetails?.generatedProfitOnAffiliate) -
                  Number(couponOrderDetails?.discount)
                ).toFixed(2)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>User:</span>
              <span className="font-bold">
                {couponOrderDetails?.couponCreatorDetails?.name}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>Status:</span>
              <span className="font-bold">
                {couponOrderDetails?.paymentStatus}
              </span>
            </div>
          </div>
        </td>
      ) : (
        ""
      )}
      <td className="border border-gray-300 p-1 text-center text-xs font-normal">
        <div className="mb-2">
          <StatusViewer status={order?.orderStatus} />
        </div>
        <span className="text-[12px]">
          {new Intl.DateTimeFormat("en-US", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }).format(new Date(order.updatedAt))}
          <br />
          {new Intl.DateTimeFormat("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          }).format(new Date(order.updatedAt))}
        </span>
      </td>
      <td className="border border-gray-300 p-1 text-center text-xs font-normal">
        <p>{order?.createdFrom}</p>
      </td>
      <td className="border border-gray-300 p-1 text-center text-xs font-normal">
        {order.courierTracking ? (
          <Link
            to={`https://merchant.pathao.com/tracking?consignment_id=${order?.courierTracking}&phone=${order.phoneNumber}`}
            target="_blank"
            onClick={() => setRecentClick(order?.orderId)}
          >
            <button className="rounded bg-blue-500 px-1 py-1 text-white hover:bg-blue-700">
              {order?.courierTracking}
            </button>
          </Link>
        ) : (
          <span>N/A</span>
        )}
      </td>

      <Modal
        showModal={isViewOrderItemsModalOpen}
        setShowModal={setIsViewOrderItemsModalOpen}
      >
        <ViewOrderItemsModal
          orderDetails={order}
          handleClose={() => setIsViewOrderItemsModalOpen(false)}
        />
      </Modal>
    </tr>
  );
};

export default SingleOrderRowForCouponOrders;
