import {
  checkFraud,
  FraudCheckResponse,
  splitCourierHistory,
} from "@/Components/SingleOrderDetails/fraudCheck";
import {
  CourierHistoryTable,
  DeliveryRatioBadge,
  FraudCustomerDetails,
} from "@/Components/SingleOrderDetails/FraudCheckParts";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  PageHeader,
  Panel,
  Skeleton,
  StatStrip,
  TextField,
  type Tone,
} from "@/Components/ui";
import { useEffect, useRef, useState } from "react";
import { FiSearch, FiUserCheck } from "react-icons/fi";

const PHONE_LENGTH = 11;

/** Combined verdict from the courier ratio and Pathao's fraud counter. */
const getVerdict = (
  ratio: number,
  fraudCount: number,
): { label: string; tone: Tone; note: string } => {
  if (fraudCount > 0 || ratio < 50)
    return {
      label: "High risk",
      tone: "danger",
      note: fraudCount
        ? `${fraudCount} fraud report${fraudCount === 1 ? "" : "s"} on record.`
        : "Less than half of this customer's parcels were delivered.",
    };
  if (ratio < 80)
    return {
      label: "Medium risk",
      tone: "warning",
      note: "Delivery history is mixed. Consider a partial advance payment.",
    };
  return {
    label: "Low risk",
    tone: "success",
    note: "Strong delivery history across couriers.",
  };
};

const FraudCheckPage = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [response, setResponse] = useState<FraudCheckResponse>();
  /** Distinguishes "nothing searched yet" from "searched, found nothing". */
  const [searchedNumber, setSearchedNumber] = useState("");
  const latestCheck = useRef(0);

  const runCheck = async (number: string) => {
    if (!number.trim()) return;
    const check = ++latestCheck.current;
    setIsLoading(true);
    setHasFailed(false);
    let next: FraudCheckResponse | undefined;
    let failed = false;
    try {
      next = await checkFraud(number);
    } catch (error) {
      console.log(error);
      failed = true;
    }
    // A slower answer for an earlier number must not replace a newer one.
    if (check !== latestCheck.current) return;
    setResponse(next);
    setHasFailed(failed);
    setSearchedNumber(number);
    setIsLoading(false);
  };

  useEffect(() => {
    if (phoneNumber.length === PHONE_LENGTH) runCheck(phoneNumber);
  }, [phoneNumber]);

  const details = response?.result;
  const { summary, couriers } = splitCourierHistory(response);
  const pathaoTotal = Number(details?.customer?.total_delivery) || 0;
  const pathaoRatio =
    pathaoTotal > 0
      ? (Number(details?.customer?.successful_delivery) / pathaoTotal) * 100
      : 0;
  const ratio = summary?.success_ratio ?? pathaoRatio;
  const verdict = getVerdict(ratio, details?.fraud_count ?? 0);

  return (
    <div>
      <PageHeader
        title="Fraud check"
        description="Delivery history for a phone number across couriers."
      />

      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          runCheck(phoneNumber);
        }}
        className="mb-6 flex max-w-md items-end gap-2"
      >
        <TextField
          label="Phone number"
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          className="min-w-0 flex-1"
          inputClassName="tabular-nums"
          maxLength={PHONE_LENGTH}
          placeholder="01XXXXXXXXX"
          value={phoneNumber}
          onChange={(event) =>
            setPhoneNumber(event.target.value.replace(/\D/g, ""))
          }
        />
        <Button
          type="submit"
          variant="primary"
          loading={isLoading}
          disabled={!phoneNumber.trim()}
        >
          Check
        </Button>
      </form>

      {isLoading ? (
        <div className="space-y-4" role="status" aria-label="Checking">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      ) : !searchedNumber ? (
        <Panel>
          <EmptyState
            icon={<FiSearch />}
            title="Check a customer before you ship"
            message="Enter an 11 digit phone number to see delivery and return history across Pathao, Steadfast, RedX and Paperfly."
          />
        </Panel>
      ) : hasFailed ? (
        <Panel>
          <ErrorState
            message={`The courier history for ${searchedNumber} could not be loaded.`}
            onRetry={() => runCheck(searchedNumber)}
          />
        </Panel>
      ) : !details && !summary ? (
        <Panel>
          <EmptyState
            icon={<FiUserCheck />}
            title={`No courier history for ${searchedNumber}`}
            message="This number has no recorded parcels. Treat it as a new customer."
          />
        </Panel>
      ) : (
        <div className="space-y-4">
          <div role="status">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="text-lg font-semibold text-gray-900 tabular-nums">
                {searchedNumber}
              </h2>
              <Badge tone={verdict.tone} dot>
                {verdict.label}
              </Badge>
            </div>
            <p className="mt-0.5 text-sm text-gray-700">{verdict.note}</p>
          </div>

          <StatStrip
            items={[
              {
                key: "parcels",
                label: "Parcels",
                value: summary?.total_parcel ?? pathaoTotal,
              },
              {
                key: "delivered",
                label: "Delivered",
                value:
                  summary?.success_parcel ??
                  details?.customer?.successful_delivery ??
                  0,
              },
              {
                key: "returned",
                label: "Returned",
                value: summary?.cancelled_parcel ?? 0,
              },
              {
                key: "success",
                label: "Success rate",
                value: <DeliveryRatioBadge ratio={ratio} parcels={1} />,
              },
            ]}
          />

          <Panel title="Delivery history by courier" flush>
            <CourierHistoryTable
              couriers={couriers}
              phoneNumber={searchedNumber}
            />
          </Panel>

          {details ? (
            <Panel title="Customer details">
              <FraudCustomerDetails details={details} />
            </Panel>
          ) : null}

          {details?.address_book?.length ? (
            <Panel title={`Address book (${details.address_book.length})`} flush>
              <ul className="m-0 list-none divide-y divide-line">
                {details.address_book.map((entry, index) => (
                  <li
                    key={`${entry.customer_id}-${index}`}
                    className="m-0 grid grid-cols-1 gap-x-6 gap-y-1 px-5 py-3 text-ui sm:grid-cols-[14rem_minmax(0,1fr)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-gray-900">
                        {entry.customer_name || "Unnamed"}
                      </p>
                      <p className="text-xs text-gray-500 tabular-nums">
                        {entry.customer_number}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="break-words text-gray-700">
                        {entry.customer_address}
                      </p>
                      <p className="text-xs text-gray-500">
                        {[
                          entry.customer_city_name,
                          entry.customer_zone_name,
                          entry.customer_area_name,
                          entry.customer_hub_name,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default FraudCheckPage;
