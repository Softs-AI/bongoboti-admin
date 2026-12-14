import { SingleSourceSummery, StatusWiseSummery } from "@/Types/dashboardTypes";
import { useEffect, useState } from "react";
import ReusablePieChart from "../Graphs/ReusablePieChart";

interface Props {
  data: any;
}

const SalesSummaryGraphPieOnly = ({ data }: Props) => {
  const [statusList, setStatusList] = useState<string[]>();
  const [statusWiseCount, setStatusWiseCount] = useState<number[]>();

  const [sourceList, setSourceList] = useState<string[]>();
  const [sourceWiseCount, setSourceWiseCount] = useState<number[]>();

  const [customerSourceList, setCustomerSourceList] = useState<string[]>();
  const [customerSourceWiseCount, setCustomerSourceWiseCount] =
    useState<number[]>();

  useEffect(() => {
    if (data) {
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

      setStatusList(statuses);
      setStatusWiseCount(statusCount);

      setSourceList(sources);
      setSourceWiseCount(sourceCount);

      setCustomerSourceList(customerSources);
      setCustomerSourceWiseCount(customerSourceCount);
    }
  }, [data]);

  return (
    <div className="mt-4">
      <div className="grid grid-cols-12">
        <div className="col col-span-12 mb-4 flex items-center justify-center">
          {statusWiseCount?.length && statusList?.length && (
            <ReusablePieChart
              series={statusWiseCount}
              labels={statusList}
              width={400}
            />
          )}
        </div>
        <div className="col col-span-4 flex items-center justify-center">
          {sourceWiseCount?.length && sourceList?.length && (
            <ReusablePieChart
              series={sourceWiseCount}
              labels={sourceList}
              width={300}
            />
          )}
        </div>
        <div className="col col-span-4 flex items-center justify-center">
          {customerSourceWiseCount?.length && customerSourceList?.length && (
            <ReusablePieChart
              series={customerSourceWiseCount}
              labels={customerSourceList}
              width={300}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SalesSummaryGraphPieOnly;
