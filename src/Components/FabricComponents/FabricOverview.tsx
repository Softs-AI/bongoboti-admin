import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminFabricListApi } from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import CatalogueListPage from "../ReusableComponents/CatalogueListPage";
import { dateColumn } from "../ReusableComponents/dateColumn";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditFabricModal from "./AddOrEditFabricModal";

const FabricOverview = () => {
  const { api, getKey } = getAdminFabricListApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDelete = async (id: string | number, imageUrl: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/fabrics/delete/${id}`);
      if (imageUrl) await handleDeleteImageFromAws(imageUrl);
      toast.success("Fabric deleted successfully");
      refetch();
    } catch {
      toast.error("Error on delete Brand");
    }
  };

  return (
    <CatalogueListPage
      title="Fabrics"
      singular="fabric"
      plural="fabrics"
      emptyMessage="Add the first one to start using it on products."
      rows={data?.results}
      rowKey={(row) => row.id}
      loading={isLoading}
      isError={isError}
      refetch={refetch}
      nameOf={(row) => row.name}
      metaOf={(row) => row.slug}
      imageOf={(row) => row.imageUrl}
      searchText={(row) => `${row.name} ${row.slug}`}
      minWidth={680}
      columns={[
        {
          key: "id",
          header: "ID",
          width: 80,
          align: "right",
          sortable: true,
          sortValue: (row) => row.id,
          cell: (row) => row.id,
        },
        dateColumn("createdAt"),
        dateColumn("updatedAt"),
      ]}
      onDelete={(row) => handleDelete(row.id, row.imageUrl)}
      form={(props) => <AddOrEditFabricModal {...props} />}
    />
  );
};

export default FabricOverview;
