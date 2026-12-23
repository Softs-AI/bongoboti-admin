import { getAdminUnsuccessWishlistListApi } from "@/services/unsuccessItemsServices";
import { useQuery } from "@tanstack/react-query";
import UnsuccessGroupedItemsTable from "./UnsuccessGroupedItemsTable";
import { usePageParams } from "./unsuccessUtils";

const UnsuccessWishlistComponent = () => {
  const { page, size } = usePageParams();
  const { api, getKey } = getAdminUnsuccessWishlistListApi({ page, size });

  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  return (
    <UnsuccessGroupedItemsTable
      title="Wishlists not ordered"
      source="wishlist"
      data={data}
      isLoading={isLoading}
      isError={isError}
      onOrderCreated={refetch}
    />
  );
};

export default UnsuccessWishlistComponent;
