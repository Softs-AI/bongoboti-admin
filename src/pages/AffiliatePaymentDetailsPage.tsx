import AffiliatePaymentDetailsPageOverview from "@/Components/AffiliateComponents/AffiliatePaymentDetailsPageOverview";
import { useParams } from "react-router-dom";

const AffiliatePaymentDetailsPage = () => {
  const { id } = useParams();
  return (
    <div>
      <AffiliatePaymentDetailsPageOverview id={id ?? ""} />
    </div>
  );
};

export default AffiliatePaymentDetailsPage;
