import { getAdminUnsuccessCartListApi } from "@/services/unsuccessItemsServices";
import { useQuery } from "@tanstack/react-query";
import UnsuccessGroupedItemsTable from "./UnsuccessGroupedItemsTable";
import { usePageParams } from "./unsuccessUtils";

const UnsuccessCartComponent = () => {
  const { page, size } = usePageParams();
  const { api, getKey } = getAdminUnsuccessCartListApi({ page, size });

  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  return (
    <UnsuccessGroupedItemsTable
      title="Abandoned carts"
      source="cart"
      data={data}
      isLoading={isLoading}
      isError={isError}
      onOrderCreated={refetch}
    />
  );
};

export default UnsuccessCartComponent;
