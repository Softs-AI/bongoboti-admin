import {
  getAdminSmsDashboardApi,
  getAdminSmsListApi,
} from "@/services/smsService";
import { useQuery } from "@tanstack/react-query";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { ROUTES } from "@/Routes";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import { useLocation, useNavigate } from "react-router-dom";

const SmsDashboard = () => {
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(useLocation().search);
  const page = searchParams.get("page") ?? 1;
  const { api, getKey } = getAdminSmsDashboardApi();
  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const { api: smsApi, getKey: getSmsKey } = getAdminSmsListApi(page);
  const { data: smsData } = useQuery(getSmsKey(), smsApi, {
    refetchOnWindowFocus: false,
  });

  const handleFilter = (value: string) => {
    navigate(ROUTES.ELIT_BUZZ(value));
  };

  return (
    <div>
      {!isLoading ? (
        <>
          <h2 className="text-center text-xl font-bold">
            {data?.result?.balance}
          </h2>
        </>
      ) : (
        <SpinnerLoader />
      )}
      <div>
        <div className="h-[70vh] overflow-auto xl:h-[78vh] 2xl:h-[80vh]">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Mobile Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Message
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Sender
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="h-[500px] divide-y divide-gray-200 overflow-auto bg-white">
              {smsData?.results?.map((sms) => (
                <tr key={sms._id}>
                  <td className="whitespace-nowrap px-6 py-4 text-xs">
                    {sms.mobileNumber}
                  </td>
                  <td className="whitespace-wrap px-6 py-4 text-xs">
                    {sms.message}
                  </td>
                  <td className="whitespace-wrap px-6 py-4 text-xs">
                    {sms.userDetails.name}
                  </td>
                  <td className="whitespace-wrap px-6 py-4 text-xs">
                    <div className="w-[100px]">
                      {new Intl.DateTimeFormat("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(sms.createdAt))}
                      <br />
                      {new Intl.DateTimeFormat("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(sms.createdAt))}
                    </div>
                  </td>
                  <td className="whitespace-wrap px-6 py-4 text-xs">
                    {sms.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid w-full grid-cols-12 items-center">
          <div className="col-span-2">
            {smsData?.total ? (
              <span className="text-xs">
                Showing {(Number(page) - 1) * 20 + 1}-
                {Number(page) * 20 < smsData?.total
                  ? Number(page) * 20
                  : smsData?.total}{" "}
                out of {smsData?.total}
              </span>
            ) : (
              ""
            )}
          </div>
          <div className="col-span-10">
            <CustomPagination
              currentPage={Number(page)}
              totalPages={smsData?.total ? Math.ceil(smsData?.total / 20) : 1}
              handlePageChange={(value: number) =>
                handleFilter(value.toString())
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmsDashboard;
