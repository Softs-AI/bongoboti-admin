import SingleOrderDetailsOverview from "@/Components/SingleOrderDetails/SingleOrderDetailsOverview";
import { useParams } from "react-router-dom";

const OrderDetailsPage = () => {
  const { orderId } = useParams();
  return (
    <>
      <SingleOrderDetailsOverview orderId={orderId ?? ""} />
    </>
  );
};

export default OrderDetailsPage;
