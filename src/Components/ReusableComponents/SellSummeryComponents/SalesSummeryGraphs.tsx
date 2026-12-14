import {
  CustomerTypeAnalytic,
  DailySummery,
  SingleBrandSummery,
  SingleCategorySummery,
  SingleSourceSummery,
  StatusWiseSummery,
} from "@/Types/dashboardTypes";
import { useEffect, useState } from "react";
import ReusableBarChart from "../Graphs/ReusableBarChart";
import DonutStatCard from "../Graphs/DonutStatCard";

interface SeriesDataType {
  name: string;
  data: number[];
}

interface Props {
  data: DailySummery;
  hideGraph?: boolean;
  customerTypes?: CustomerTypeAnalytic[];
}

const SalesSummeryGraphs = ({
  data,
  hideGraph = true,
  customerTypes,
}: Props) => {
  const [categorySeries, setCategorySeries] = useState<SeriesDataType[]>();
  const [categoriesList, setCategoriesList] = useState<string[]>();

  const [brandSeries, setBrandSeries] = useState<SeriesDataType[]>();
  const [brandsList, setBrandsList] = useState<string[]>();

  const [statusList, setStatusList] = useState<string[]>();
  const [statusWiseCount, setStatusWiseCount] = useState<number[]>();

  const [sourceList, setSourceList] = useState<string[]>();
  const [sourceWiseCount, setSourceWiseCount] = useState<number[]>();

  const [customerSourceList, setCustomerSourceList] = useState<string[]>();
  const [customerSourceWiseCount, setCustomerSourceWiseCount] =
    useState<number[]>();

  const [customerTypeList, setCustomerTypeList] = useState<string[]>();
  const [customerSourceTypeCount, setCustomerTypeWiseCount] =
    useState<number[]>();

  useEffect(() => {
    if (data) {
      const categoryWiseSellData = data?.categories?.map(
        (category: SingleCategorySummery) => category.quantity
      );
      const categories = data?.categories?.map(
        (category: SingleCategorySummery) => category.category
      );

      const brandWiseSellData = data?.brands?.map(
        (brand: SingleBrandSummery) => brand.quantity
      );
      const brands = data?.brands?.map(
        (brand: SingleBrandSummery) => brand.brand
      );

      const statuses = data?.status?.map(
        (status: StatusWiseSummery) => status.status
      );

      const statusCount = data?.status?.map(
        (status: StatusWiseSummery) => status.totalCount
      );

      const sources = data?.sources?.map(
        (source: SingleSourceSummery) => source.source
      );

      const sourceCount = data?.sources?.map(
        (source: SingleSourceSummery) => source.totalCount
      );

      const customerSources = data?.customerSources?.map(
        (source: SingleSourceSummery) => source.source
      );

      const customerSourceCount = data?.customerSources?.map(
        (source: SingleSourceSummery) => source.totalCount
      );

      const customerTypesData = customerTypes?.map(
        (source: CustomerTypeAnalytic) => source.customerType
      );

      const customerTypesCount = customerTypes?.map(
        (source: CustomerTypeAnalytic) => source.count
      );

      setStatusList(statuses);
      setStatusWiseCount(statusCount);
      setCategoriesList(categories);
      setCategorySeries([{ name: "Total Sell", data: categoryWiseSellData }]);
      // setStatusSeries([{ name: "Quantity", data: statusCount }]);

      setBrandsList(brands);
      setBrandSeries([{ name: "Total Sell", data: brandWiseSellData }]);

      setSourceList(sources);
      setSourceWiseCount(sourceCount);

      setCustomerSourceList(customerSources);
      setCustomerSourceWiseCount(customerSourceCount);

      setCustomerTypeList(customerTypesData);
      setCustomerTypeWiseCount(customerTypesCount);
    }
  }, [data]);

  return (
    <div className="mt-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DonutStatCard
          title="Order status"
          accent="indigo"
          labels={statusList ?? []}
          series={statusWiseCount ?? []}
        />
        <DonutStatCard
          title="Created from"
          accent="orange"
          labels={sourceList ?? []}
          series={sourceWiseCount ?? []}
        />
        <DonutStatCard
          title="Customer source"
          accent="emerald"
          labels={customerSourceList ?? []}
          series={customerSourceWiseCount ?? []}
        />
        <DonutStatCard
          title="Customer type"
          accent="pink"
          labels={customerTypeList ?? []}
          series={customerSourceTypeCount ?? []}
        />
      </div>

      {!hideGraph ? (
        <>
          <div>
            {categorySeries?.length && (
              <ReusableBarChart
                categories={categoriesList}
                series={categorySeries}
                chartName="Category Wise Sell"
                height={350}
              />
            )}
          </div>
          <div>
            {brandSeries?.length && (
              <ReusableBarChart
                categories={brandsList}
                series={brandSeries}
                chartName="Brand Wise Sell"
                height={350}
              />
            )}
          </div>
        </>
      ) : (
        ""
      )}
    </div>
  );
};

export default SalesSummeryGraphs;
