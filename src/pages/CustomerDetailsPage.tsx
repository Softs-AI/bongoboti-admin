import CustomerProfileOverview from "@/Components/UserDetails/CustomerProfile/CustomerProfileOverview";
import { useParams } from "react-router-dom";

const CustomerDetailsPage = () => {
  const { customerId } = useParams();
  return <CustomerProfileOverview key={customerId} userId={customerId ?? ""} />;
};

export default CustomerDetailsPage;
