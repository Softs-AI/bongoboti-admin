import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Dialog,
  ErrorState,
  SectionHeader,
  StatStrip,
  TableSkeleton,
} from "../ui";
import {
  checkFraud,
  FraudCheckResponse,
  splitCourierHistory,
} from "./fraudCheck";
import {
  CourierHistoryTable,
  DeliveryRatioBadge,
  FraudCustomerDetails,
} from "./FraudCheckParts";

interface Props {
  phoneNumber: string;
  handleClose: () => void;
}

const FraudCheckModal = ({ phoneNumber, handleClose }: Props) => {
  const [isLoading, setIsLoading] = useState(Boolean(phoneNumber));
  const [hasFailed, setHasFailed] = useState(false);
  const [response, setResponse] = useState<FraudCheckResponse>();

  const runCheck = useCallback(async () => {
    setIsLoading(true);
    setHasFailed(false);
    try {
      setResponse(await checkFraud(phoneNumber));
    } catch (error) {
      console.log(error);
      setHasFailed(true);
    }
    setIsLoading(false);
  }, [phoneNumber]);

  useEffect(() => {
    if (phoneNumber) runCheck();
  }, [phoneNumber, runCheck]);

  const { summary, couriers } = splitCourierHistory(response);

  return (
    <Dialog
      open
      onClose={handleClose}
      size="lg"
      flush
      title="Courier fraud check"
      description={phoneNumber || "No phone number"}
      footer={<Button onClick={handleClose}>Close</Button>}
    >
      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : hasFailed ? (
        <ErrorState
          message="The courier history could not be loaded."
          onRetry={runCheck}
        />
      ) : (
        <>
          <div className="p-5">
            <StatStrip
              items={[
                {
                  key: "total",
                  label: "Parcels",
                  value: summary?.total_parcel ?? 0,
                },
                {
                  key: "delivered",
                  label: "Delivered",
                  value: summary?.success_parcel ?? 0,
                },
                {
                  key: "returned",
                  label: "Returned",
                  value: summary?.cancelled_parcel ?? 0,
                },
                {
                  key: "ratio",
                  label: "Success rate",
                  value: (
                    <DeliveryRatioBadge
                      ratio={summary?.success_ratio}
                      parcels={summary?.total_parcel}
                    />
                  ),
                },
              ]}
            />
          </div>
          <div className="border-t border-line">
            <CourierHistoryTable
              couriers={couriers}
              phoneNumber={phoneNumber}
            />
          </div>
          {response?.result ? (
            <section className="border-t border-line p-5">
              <SectionHeader title="Customer details" />
              <FraudCustomerDetails details={response.result} />
            </section>
          ) : null}
        </>
      )}
    </Dialog>
  );
};

export default FraudCheckModal;
