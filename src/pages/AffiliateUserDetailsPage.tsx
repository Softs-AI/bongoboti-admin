import AffiliateUserDetailsOverview from "@/Components/AffiliateComponents/AffiliateUserDetailsOverview";
import { useParams } from "react-router-dom";

const AffiliateUserDetailsPage = () => {
  const { id } = useParams();
  return (
    <div>
      <AffiliateUserDetailsOverview id={id ?? ""} />
    </div>
  );
};

export default AffiliateUserDetailsPage;
