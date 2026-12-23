import { Button, PageHeader } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import {
  createAffiliatePaymentRequestApi,
  getAdminAffiliateDashboardApi,
} from "@/services/affiliateServices";
import { getApiErrorMessage } from "@/utils/apiError";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useContext } from "react";
import toast from "react-hot-toast";
import { confirmationModal } from "../utils/commonModal";
import { seesAllAffiliates, taka } from "./affiliateFigures";
import AffiliateStatSections from "./AffiliateStatSections";

const AffiliateDashboard = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const queryClient = useQueryClient();
  const showsAll = seesAllAffiliates(userDetails?.role);

  const { api, getKey } = getAdminAffiliateDashboardApi({
    couponType: showsAll ? "all" : "only-me",
  });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    enabled: Boolean(userDetails?.role),
    refetchOnWindowFocus: true,
  });

  const { api: requestPaymentApi } = createAffiliatePaymentRequestApi();
  const { mutateAsync: requestPayment, isLoading: isRequesting } = useMutation(
    requestPaymentApi,
    // Requested orders change the balance, the payment list and coupon orders.
    { onSettled: () => queryClient.invalidateQueries() },
  );

  const withdrawable = data?.ownWithdrawAbleAmount ?? 0;
  const minimum = data?.minimumWithdrawal ?? 5000;
  const canRequest = Boolean(data) && withdrawable >= minimum;

  const handleRequestPayment = () =>
    confirmationModal(
      `Request a payment of ${taka(withdrawable)}?`,
      "Payment",
      () => {
        toast.promise(
          requestPayment({}),
          {
            loading: "Sending payment request",
            success: "Payment request sent",
            error: (error) =>
              getApiErrorMessage(error, "Could not send the payment request"),
          },
          { id: "affiliate-payment-request" },
        );
      },
    );

  const description = () => {
    if (canRequest) return `You can request ${taka(withdrawable)} now.`;
    if (showsAll) return "Totals of every affiliate.";
    if (!data) return `Payments can be requested from ${taka(minimum)}.`;
    return `Payments can be requested from ${taka(minimum)}. ${taka(minimum - withdrawable)} more to go.`;
  };

  return (
    <div>
      <PageHeader
        title="Affiliate dashboard"
        description={description()}
        actions={
          // Admins only have something to request when they own coupons.
          !showsAll || canRequest ? (
            <Button
              variant="primary"
              onClick={handleRequestPayment}
              disabled={!canRequest}
              loading={isRequesting}
            >
              Request payment
            </Button>
          ) : undefined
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

export default AffiliateDashboard;
