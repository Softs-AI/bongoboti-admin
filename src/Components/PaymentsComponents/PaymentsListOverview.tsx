import CustomDropdown from "@/Components/ReusableComponents/CustomDropdown/CustomDropdown";
import CustomPagination from "@/Components/ReusableComponents/PaginationComponent/CustomPagination";
import ReusableFilterInput from "@/Components/ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import StatusViewer from "@/Components/ReusableComponents/StatusViewer";
import { ROUTES } from "@/Routes";
import {
  getAdminOrderPaymentsListApi,
  SinglePaymentDetails,
} from "@/services/adminPaymentsServices";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";

const PaymentsListOverview = () => {
  const searchParams = new URLSearchParams(useLocation().search);
  const navigate = useNavigate();

  const phoneNumber = searchParams.get("phoneNumber") || "";
  const txnId = searchParams.get("txnId") || "";
  const status = searchParams.get("status") || "";
  const orderId = searchParams.get("orderId") || "";
  const page = searchParams.get("page") || 1;
  const { api, getKey } = getAdminOrderPaymentsListApi({
    phoneNumber,
    txnId,
    status,
    orderId,
    size: 20,
    page: Number(page),
  });

  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const handleFilter = (value: string, type: string) => {
    navigate(
      ROUTES.ORDERS.PAYMENTS({
        page: type === "page" ? Number(value) : 1,
        phoneNumber: type === "phoneNumber" ? value : "",
        orderId: type === "orderId" ? value : "",
        txnId: type === "txnId" ? value : "",
        status: type === "status" ? value : "",
      })
    );
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-4">
        <div className="w-[150px]">
          <ReusableFilterInput
            previousValue={phoneNumber}
            handleClick={(value: string) => handleFilter(value, "phoneNumber")}
            placeholder="Mobile Number"
          />
        </div>
        <div className="w-[150px]">
          <ReusableFilterInput
            previousValue={txnId}
            handleClick={(value: string) => handleFilter(value, "txnId")}
            placeholder="Transaction Id"
          />
        </div>
        <CustomDropdown
          options={[
            {
              label: "Pending",
              value: "Pending",
            },
            {
              label: "Success",
              value: "Success",
            },
            {
              label: "Failed",
              value: "failed",
            },
            {
              label: "Cancelled",
              value: "cancelled",
            },
          ]}
          selectedValue={status ? status : ""}
          onSelect={(value: string) => handleFilter(value, "status")}
          width="200px"
          placeholder="select status"
        />
      </div>
      {!isLoading ? (
        <>
          <div className="h-[67vh] overflow-auto xl:h-[69vh] 2xl:h-[81vh]">
            <div>
              <table className="relative w-full  border border-black ">
                <thead className="mt-[-1px]  bg-gray-100">
                  <tr>
                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      No
                    </th>
                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      Order Id
                    </th>
                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      Name
                    </th>
                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      Phone
                    </th>
                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      Order Status
                    </th>
                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      Amount
                    </th>
                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      Bkash number
                    </th>
                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      Transaction ID
                    </th>

                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      Status
                    </th>
                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      Updated At
                    </th>
                    <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y bg-slate-200">
                  {data?.results?.map(
                    (payment: SinglePaymentDetails, index) => (
                      <tr className="bg-gray-50" key={payment._id}>
                        <td className="border border-gray-300 p-0 text-center text-xs font-normal">
                          {(Number(page) - 1) * 20 + index + 1}
                        </td>
                        <td className="border border-gray-300 text-center text-xs font-normal">
                          {payment?.orderId?.orderId}
                        </td>
                        <td className="border border-gray-300 text-center text-xs font-normal">
                          {payment?.orderId?.name}
                        </td>
                        <td className="border border-gray-300 text-center text-xs font-normal">
                          {payment?.orderId?.phoneNumber}
                        </td>
                        <td className="border border-gray-300 text-center text-xs font-normal">
                          <StatusViewer
                            status={payment?.orderId?.orderStatus}
                          />
                        </td>
                        <td className="border border-gray-300 text-center text-xs font-normal">
                          {payment?.amount}
                        </td>
                        <td className="border border-gray-300 text-center text-xs font-normal">
                          {payment?.mobileNumber}
                        </td>
                        <td className="border border-gray-300 text-center text-xs font-normal">
                          {payment?.transactionId}
                        </td>
                        <td className="border border-gray-300 text-center text-xs font-normal">
                          <StatusViewer status={payment.status} />
                        </td>
                        <td className="w-[90px] border border-gray-300 p-1 text-center text-xs font-normal">
                          {new Intl.DateTimeFormat("en-US", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })?.format(new Date(payment.updatedAt))}
                          <br />
                          {new Intl.DateTimeFormat("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })?.format(new Date(payment.updatedAt))}
                        </td>
                        <td className="border border-gray-300 text-center text-xs font-normal">
                          ...
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <div className="grid w-full grid-cols-12 items-center">
            <div className="col-span-2">
              {data?.totalCount ? (
                <span className="text-xs">
                  Showing {(Number(page) - 1) * 20 + 1}-
                  {Number(page) * 20 < data?.totalCount
                    ? Number(page) * 20
                    : data?.totalCount}{" "}
                  out of {data?.totalCount}
                </span>
              ) : (
                ""
              )}
            </div>
            <div className="col-span-10">
              <CustomPagination
                currentPage={Number(page)}
                totalPages={data?.totalPage ? data?.totalPage : 1}
                handlePageChange={(value: number) =>
                  handleFilter(value.toString(), "page")
                }
              />
            </div>
          </div>
        </>
      ) : (
        <SpinnerLoader />
      )}
    </div>
  );
};

export default PaymentsListOverview;
