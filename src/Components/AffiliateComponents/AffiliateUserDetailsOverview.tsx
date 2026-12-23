import { PageHeader } from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { getAffiliateUserDetailsApi } from "@/services/affiliateServices";
import { useQuery } from "@tanstack/react-query";
import AffiliateStatSections from "./AffiliateStatSections";

const AffiliateUserDetailsOverview = ({ id }: { id: string }) => {
  const { api, getKey } = getAffiliateUserDetailsApi(id ?? "");

  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  return (
    <div className="pb-6">
      <PageHeader
        title="Affiliate details"
        back={{ to: ROUTES.AFFILIATE.USERS, label: "Affiliates" }}
      />
      <AffiliateStatSections
        data={data?.result}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
      />
    </div>
  );
};

export default AffiliateUserDetailsOverview;
