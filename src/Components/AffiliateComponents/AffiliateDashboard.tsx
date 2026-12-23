import { Button, EmptyState, PageHeader, Panel } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import {
  createAffiliatePaymentRequestApi,
  getAdminAffiliateDashboardApi,
} from "@/services/affiliateServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useContext } from "react";
import toast from "react-hot-toast";
import { FiUsers } from "react-icons/fi";
import AffiliateStatSections from "./AffiliateStatSections";

/** The API answers 404 for an account that was never an affiliate. */
const isMissingRecord = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404;

const AffiliateDashboard = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);

  const { api, getKey } = getAdminAffiliateDashboardApi({
    couponType: userDetails?.role === "super-admin" ? "all" : "only-me",
  });

  const { data, isLoading, isError, error, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true, //for now true
    retry: (count, failure) => !isMissingRecord(failure) && count < 3,
  });
  const hasNoRecord = isMissingRecord(error);

  const dashboardData = data?.result;

  const { api: AdminAddNewPaymentRequestApi } =
    createAffiliatePaymentRequestApi();
  const { mutateAsync: adminAddNewPaymentRequestMutedAsync } = useMutation(
    AdminAddNewPaymentRequestApi,
    {
      onSuccess: () => {
        refetch();
      },
    },
  );

  const handleCreatePaymentRequest = async () => {
    toast.promise(
      adminAddNewPaymentRequestMutedAsync({}),
      {
        success: "Payment Request Created Successfully",
        error: "Error Adding Payment Request",
        loading: "Adding New Payment Request",
      },
      {
        id: "add-new-products",
      },
    );
  };

  return (
    <div className="pb-6">
      <PageHeader
        title="Affiliate dashboard"
        description="Payments can be requested once the withdrawable amount reaches ৳5,000."
        actions={
          <Button
            variant="primary"
            onClick={handleCreatePaymentRequest}
            disabled={!(Number(dashboardData?.withdrawAbleAmount) >= 5000)}
          >
            Request payment
          </Button>
        }
      />
      {hasNoRecord ? (
        <Panel>
          <EmptyState
            icon={<FiUsers />}
            title="This account has no affiliate earnings"
            message="Figures appear here for collaborators. See every affiliate under Affiliate users."
          />
        </Panel>
      ) : (
        <AffiliateStatSections
          data={dashboardData}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
        />
      )}
    </div>
  );
};

export default AffiliateDashboard;
