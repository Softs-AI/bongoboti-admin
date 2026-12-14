import {
  getAdminSingleUserDetailsApi,
  getAdminSingleUserOrderDetailsApi,
} from "@/services/adminUsersServices";
import {
  SingleBrandSummery,
  SingleCategorySummery,
  StatusWiseSummery,
} from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import ReusableBarChart from "../ReusableComponents/Graphs/ReusableBarChart";
import ReusablePieChart from "../ReusableComponents/Graphs/ReusablePieChart";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import UserDetails from "./UserDetails";
import UserOrderList from "./UserOrderList";
import UserWalletSection from "./UserWalletSection";

interface Props {
  userId: string;
}

interface SeriesDataType {
  name: string;
  data: number[];
}

const UserDetailsOverview = ({ userId }: Props) => {
  const [categorySeries, setCategorySeries] = useState<SeriesDataType[]>();
  const [categoriesList, setCategoriesList] = useState<string[]>();

  const [brandSeries, setBrandSeries] = useState<SeriesDataType[]>();
  const [brandsList, setBrandsList] = useState<string[]>();

  const [statusList, setStatusList] = useState<string[]>();
  const [statusWiseCount, setStatusWiseCount] = useState<number[]>();

  const { api, getKey } = getAdminSingleUserDetailsApi(userId);
  const { data: userDetails } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: userId ? true : false,
  });

  const { api: detailsApi, getKey: detailsKey } =
    getAdminSingleUserOrderDetailsApi(userId);
  const { data: userOrderDetails, isLoading: isUserOrderDetailsLoading } =
    useQuery(detailsKey(), detailsApi, {
      refetchOnWindowFocus: false,
      enabled: userId ? true : false,
      onSuccess(data) {
        if (data) {
          const categoryWiseSellData = data?.result?.summery?.categories?.map(
            (category: SingleCategorySummery) => category.quantity
          );
          const categories = data?.result?.summery?.categories?.map(
            (category: SingleCategorySummery) => category.category
          );

          const brandWiseSellData = data?.result?.summery?.brands?.map(
            (brand: SingleBrandSummery) => brand.quantity
          );
          const brands = data?.result?.summery?.brands?.map(
            (brand: SingleBrandSummery) => brand.brand
          );

          const statuses = data?.result?.summery?.status?.map(
            (status: StatusWiseSummery) => status.status
          );

          const statusCount = data?.result?.summery?.status?.map(
            (status: StatusWiseSummery) => status.totalCount
          );
          setStatusList(statuses);
          setStatusWiseCount(statusCount);
          setCategoriesList(categories);
          setCategorySeries([
            { name: "Total Sell", data: categoryWiseSellData },
          ]);

          setBrandsList(brands);
          setBrandSeries([{ name: "Total Sell", data: brandWiseSellData }]);
        }
      },
    });
  return (
    <div className="space-y-6 p-4">
      {/* Top Section - User Details and Status Graph */}
      <div className="grid grid-cols-12 gap-6">
        {/* User Details - Left Side */}
        <div className="col-span-4 rounded-lg bg-white p-4 shadow-lg">
          <UserDetails userDetails={userDetails} />
        </div>

        {/* Status Graph - Right Side */}
        <div className="col-span-4 rounded-lg bg-white p-4 shadow-lg">
          <h2 className="mb-4 text-lg font-semibold">Order Status Overview</h2>
          <div className="flex justify-center">
            {statusWiseCount?.length && statusList?.length && (
              <ReusablePieChart
                series={statusWiseCount}
                labels={statusList}
                width={250}
              />
            )}
          </div>
        </div>
        <div className="col-span-4 rounded-lg bg-white p-4 shadow-lg">
          {/* Order Statistics Grid */}
          <h3 className="mb-4 text-lg font-semibold">Order Statistics</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-2">
              <div className="text-sm font-medium text-blue-600">
                Total Orders
              </div>
              <div className="mt-1 text-2xl font-bold text-blue-700">
                {userDetails?.result.totalOrderCount}
              </div>
            </div>

            <div className="rounded-lg border border-yellow-100 bg-yellow-50 px-4 py-2">
              <div className="text-sm font-medium text-yellow-600">
                Pending Orders
              </div>
              <div className="mt-1 text-2xl font-bold text-yellow-700">
                {userDetails?.result.totalPendingOrderCount}
              </div>
            </div>

            <div className="rounded-lg border border-green-100 bg-green-50 px-4 py-2">
              <div className="text-sm font-medium text-green-600">
                Completed Orders
              </div>
              <div className="mt-1 text-2xl font-bold text-green-700">
                {userDetails?.result.totalCompletedOrderCount}
              </div>
            </div>

            <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-2">
              <div className="text-sm font-medium text-red-600">
                Cancelled Orders
              </div>
              <div className="mt-1 text-2xl font-bold text-red-700">
                {userDetails?.result.totalCanceledOrderCount}
              </div>
            </div>
          </div>
        </div>
      </div>

      <UserWalletSection userId={userId} />

      {!isUserOrderDetailsLoading ? (
        <>
          {/* Category and Brand Analysis Section */}
          <div className="rounded-lg bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-xl font-semibold">Purchase Analysis</h2>
            <div className="grid grid-cols-12 gap-6">
              {categorySeries?.length && (
                <div className="col-span-6">
                  <ReusableBarChart
                    categories={categoriesList}
                    series={categorySeries}
                    chartName="Category Wise Sales"
                    height={300}
                  />
                </div>
              )}
              {brandSeries?.length && (
                <div className="col-span-6">
                  <ReusableBarChart
                    categories={brandsList}
                    series={brandSeries}
                    chartName="Brand Wise Sales"
                    height={300}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Order List Section */}
          <div className="rounded-lg bg-white p-6 shadow-lg">
            <UserOrderList
              orders={userOrderDetails?.result.orders}
              isLoading={isUserOrderDetailsLoading}
            />
          </div>
        </>
      ) : (
        <div className="flex h-64 items-center justify-center">
          <SpinnerLoader />
        </div>
      )}
    </div>
  );
};

export default UserDetailsOverview;
