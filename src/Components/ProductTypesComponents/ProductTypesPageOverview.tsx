import { EmptyCell } from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminProductTypesApi } from "@/services/adminProductTypeServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import CatalogueListPage from "../ReusableComponents/CatalogueListPage";
import { dateColumn } from "../ReusableComponents/dateColumn";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditProductTypeModal from "./AddOrEditProductTypeModal";

const ProductTypesPageOverview = ({
  categoryType,
}: {
  categoryType: "blog" | "product";
}) => {
  const { api, getKey } = getAdminProductTypesApi({ categoryType });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDelete = async (id: string, imageUrl: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/product-types/delete/${id}`);
      if (imageUrl) await handleDeleteImageFromAws(imageUrl);
      toast.success("Category deleted successfully");
      refetch();
    } catch {
      toast.error("Error on delete category");
    }
  };

  return (
    <CatalogueListPage
      title="Product types"
      singular="product type"
      plural="product types"
      emptyMessage="Add the first one to start organising the catalogue."
      rows={data?.results}
      rowKey={(row) => row.id ?? row._id}
      loading={isLoading}
      isError={isError}
      refetch={refetch}
      nameOf={(row) => row.name}
      metaOf={(row) => row.slug}
      imageOf={(row) => row.imageUrl}
      searchText={(row) => `${row.name} ${row.slug} ${row.productType ?? ""}`}
      minWidth={760}
      columns={[
        {
          key: "linked",
          header: "Linked type",
          width: 144,
          cell: (row) => row.productType || <EmptyCell />,
        },
        {
          key: "subs",
          header: "Sub categories",
          width: 136,
          align: "right",
          sortable: true,
          sortValue: (row) => row.subCategories?.length ?? 0,
          cell: (row) => row.subCategories?.length ?? 0,
        },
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
      ]}
      onDelete={(row) => handleDelete(row._id, row.imageUrl)}
      form={(props) => (
        <AddOrEditProductTypeModal {...props} categoryType={categoryType} />
      )}
    />
  );
};

export default ProductTypesPageOverview;
