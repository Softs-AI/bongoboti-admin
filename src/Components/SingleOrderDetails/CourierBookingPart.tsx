import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { getCourierTrackingUrl } from "@/services/courierServices";
import { useState } from "react";
import { FiAlertTriangle, FiExternalLink, FiTruck } from "react-icons/fi";
import BookOrderOnCourierModal from "../Orders/BookOrderOnCourierModal";
import Modal from "../ReusableComponents/Modal/Modal";
import FraudCheckModal from "./FraudCheckModal";
import {
  Card,
  primaryButtonClass,
  secondaryButtonClass,
} from "./OrderDetailsUI";

/**
 * Courier booking for the order details page. The shop picks one of its saved
 * courier accounts (Pathao, Steadfast, RedX, Carrybee) inside the modal, the
 * same one the orders list uses.
 */
const CourierBookingPart = ({
  orderDetails,
}: {
  orderDetails: AdminSingleOrderDetails;
}) => {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isFraudOpen, setIsFraudOpen] = useState(false);
  const isBooked = Boolean(orderDetails.courierTracking);

  return (
    <Card title="Courier Booking" icon={<FiTruck className="size-3.5" />}>
      <div className="flex flex-col gap-2 text-xs">
        <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
          <span className="font-medium text-gray-500">Courier</span>
          <span className="font-semibold text-gray-900">
            {orderDetails.bookedCourier ||
              (isBooked ? "Booked" : "Not booked")}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
          <span className="font-medium text-gray-500">Tracking ID</span>
          {isBooked ? (
            <a
              href={
                orderDetails.courierTrackingUrl ||
                getCourierTrackingUrl(
                  orderDetails.bookedCourier,
                  orderDetails.courierTracking,
                  orderDetails.phoneNumber,
                )
              }
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono font-semibold text-blue-700 hover:underline"
            >
              {orderDetails.courierTracking} <FiExternalLink />
            </a>
          ) : (
            <span className="text-gray-400">—</span>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-2 border-t border-gray-100 pt-3 sm:flex-row">
        <button
          className={`${secondaryButtonClass} w-full py-2`}
          disabled={isBooked}
          onClick={() => setIsFraudOpen(true)}
        >
          <FiAlertTriangle /> Fraud Check
        </button>
        <button
          className={`${primaryButtonClass} w-full`}
          disabled={isBooked}
          onClick={() => setIsBookingOpen(true)}
        >
          <FiTruck /> {isBooked ? "Already Booked" : "Book on Courier"}
        </button>
      </div>

      <Modal showModal={isBookingOpen} setShowModal={setIsBookingOpen}>
        <BookOrderOnCourierModal
          orderDetails={orderDetails}
          handleClose={() => setIsBookingOpen(false)}
        />
      </Modal>
      <Modal showModal={isFraudOpen} setShowModal={setIsFraudOpen}>
        <FraudCheckModal
          phoneNumber={orderDetails.phoneNumber}
          handleClose={() => setIsFraudOpen(false)}
        />
      </Modal>
    </Card>
  );
};

export default CourierBookingPart;
