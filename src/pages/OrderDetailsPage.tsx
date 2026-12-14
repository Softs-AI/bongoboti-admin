import SingleOrderDetailsOverview from "@/Components/SingleOrderDetails/SingleOrderDetailsOverview";
import { useParams } from "react-router-dom";

const OrderDetailsPage = () => {
  const { orderId } = useParams();
  return (
    <div>
      <SingleOrderDetailsOverview orderId={orderId ?? ""} />
    </div>
  );
};

export default OrderDetailsPage;
