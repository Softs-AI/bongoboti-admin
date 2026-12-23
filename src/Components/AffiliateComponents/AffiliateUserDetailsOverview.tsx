import { PageHeader } from "@/Components/ui";
import { getAffiliateUserDetailsApi } from "@/services/affiliateServices";
import { useQuery } from "@tanstack/react-query";
import AffiliateStatSections from "./AffiliateStatSections";

const AffiliateUserDetailsOverview = ({ id }: { id: string }) => {
  const { api, getKey } = getAffiliateUserDetailsApi(id ?? "");

  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  return (
    <div>
      <PageHeader
        title={data?.result?.affiliateUser?.name || "Affiliate details"}
        description={
          [
            data?.result?.affiliateUser?.email,
            data?.result?.affiliateUser?.mobileNumber,
          ]
            .filter(Boolean)
            .join(", ") || undefined
        }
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
