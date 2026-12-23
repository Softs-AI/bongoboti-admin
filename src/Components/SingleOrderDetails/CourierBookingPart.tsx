import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { getCourierTrackingUrl } from "@/services/courierServices";
import { useState } from "react";
import { FiExternalLink, FiShield, FiTruck } from "react-icons/fi";
import BookOrderOnCourierModal from "../Orders/BookOrderOnCourierModal";
import Modal from "../ReusableComponents/Modal/Modal";
import FraudCheckModal from "./FraudCheckModal";
import { Button } from "../ui";

/**
 * Courier booking for the order details page. The shop picks one of its saved
 * courier accounts (Pathao, Steadfast, RedX, Carrybee) inside the modal, the
 * same one the orders list uses.
 */
const CourierBookingPart = ({
  orderDetails,
  onEditTracking,
}: {
  orderDetails: AdminSingleOrderDetails;
  onEditTracking: () => void;
}) => {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isFraudOpen, setIsFraudOpen] = useState(false);
  const isBooked = Boolean(orderDetails.courierTracking);

  return (
    <div className="min-w-0">
      <h2 className="text-xs font-medium text-gray-700">Courier</h2>
      <div className="mt-1.5 flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="font-medium text-gray-900">
          {orderDetails.bookedCourier || (isBooked ? "Booked" : "Not booked")}
        </span>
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
            className="inline-flex min-w-0 items-center gap-1 break-all text-brand-600 tabular-nums hover:underline"
          >
            {orderDetails.courierTracking}
            <FiExternalLink aria-hidden className="shrink-0" />
          </a>
        ) : null}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <Button
          variant={isBooked ? "secondary" : "primary"}
          icon={<FiTruck aria-hidden />}
          disabled={isBooked}
          onClick={() => setIsBookingOpen(true)}
        >
          {isBooked ? "Already booked" : "Book courier"}
        </Button>
        <Button
          icon={<FiShield aria-hidden />}
          disabled={isBooked}
          onClick={() => setIsFraudOpen(true)}
        >
          Fraud check
        </Button>
        <Button variant="ghost" onClick={onEditTracking}>
          {isBooked ? "Edit tracking ID" : "Add tracking ID"}
        </Button>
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
    </div>
  );
};

export default CourierBookingPart;
