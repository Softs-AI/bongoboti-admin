import SingleOrderDetailsOverview from "@/Components/SingleOrderDetails/SingleOrderDetailsOverview";
import { useParams } from "react-router-dom";

const OrderDetailsPage = () => {
  const { orderId = "" } = useParams();
  // Keyed, so a half-made edit never carries over to the next order.
  return <SingleOrderDetailsOverview key={orderId} orderId={orderId} />;
};

export default OrderDetailsPage;
