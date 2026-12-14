import { getStatusWiseOrderSummeryApi } from "@/services/dashboardServices";
import { SingleStatusSummary } from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { Link } from "react-router-dom";
import { ROUTES } from "@/Routes";

const colors = [
  "bg-green-500",
  "bg-red-500",
  "bg-orange-500",
  "bg-blue-500",
  "bg-yellow-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-indigo-500",
  "bg-teal-500",
];

const StatusWiseSummary = () => {
  const { api, getKey } = getStatusWiseOrderSummeryApi();
  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  // Calculate total count and total amount
  const totalOrders = data?.data?.reduce(
    (acc: number, item: SingleStatusSummary) => acc + item.count,
    0
  );
  const totalAmount = data?.data?.reduce(
    (acc: number, item: SingleStatusSummary) => acc + item.amount,
    0
  );

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between">
        <h2 className="mb-0 text-sm md:text-xl font-bold">
          Overall Order Summary
        </h2>
      </div>
      <hr className="my-1" />
      {!isLoading ? (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-5">
          {/* Total Summary Card */}
          <Link to={ROUTES.ORDERS.HOME} className="decoration-0">
            <div className="rounded-md bg-blue-500 p-2 shadow-md">
              <div className="flex items-center justify-between">
                <h6 className="mb-2 text-center md:text-lg text-xs font-semibold text-white">
                  Total
                </h6>
                <span className="text-xs font-semibold text-white opacity-90">
                  (100%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="mb-1 flex items-end justify-center gap-2 text-center md:text-xl text-xs font-bold text-white">
                  {totalOrders ?? 0}
                </span>
                <span className="mb-1 flex items-end justify-center gap-2 text-center md:text-md text-xs font-bold text-white">
                  {`৳ ${new Intl.NumberFormat("en-IN").format(
                    totalAmount ?? 0
                  )}`}
                </span>
              </div>
            </div>
          </Link>

          {data?.data?.map((singleStatus: SingleStatusSummary, index) => {
            const randomColor = colors[index % colors.length];
            // Calculate percentage
            const percent = totalOrders
              ? ((singleStatus.count / totalOrders) * 100).toFixed(1)
              : "0";
            return (
              <Link
                to={ROUTES.ORDERS.FILTER({
                  orderStatus: singleStatus.status,
                  page: 1,
                  phoneNumber: "",
                  name: "",
                  orderId: "",
                })}
                key={singleStatus?.status}
                className="decoration-0"
              >
                <div
                  className={`flex flex-col justify-end rounded-md  p-2 shadow-md ${randomColor} `}
                >
                  <div className="flex items-center justify-between">
                    <h6 className="mb-2 text-center md:text-lg text-xs font-semibold text-white">
                      {singleStatus?.status}
                    </h6>
                    <span className="text-xs font-semibold text-white opacity-90">
                      ({percent}%)
                    </span>
                  </div>
                  <div className="flex-1" />
                  <div className="flex items-center justify-between">
                    <span className="mb-1 flex items-end justify-center gap-2 text-center md:text-xl text-xs font-bold text-white">
                      {singleStatus?.count ?? 0}
                    </span>
                    <span className="mb-1 flex items-end justify-center gap-2 text-center md:text-md text-xs font-bold text-white">
                      {`৳ ${new Intl.NumberFormat("en-IN").format(
                        singleStatus?.amount
                      )}`}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <SpinnerLoader />
      )}
    </div>
  );
};

export default StatusWiseSummary;
