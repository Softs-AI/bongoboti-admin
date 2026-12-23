import { EmptyCell } from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  getAdminCategoryListApi,
  getAdminSubCategoryListApi,
  SubCategory,
} from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import CatalogueListPage from "../ReusableComponents/CatalogueListPage";
import { dateColumn } from "../ReusableComponents/dateColumn";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditSubCategoryModal from "./AddOrEditSubCategoryModal";

const SubCategoriesPageOverview = () => {
  const { api, getKey } = getAdminSubCategoryListApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const { api: categoriesApi, getKey: getCategoriesKey } =
    getAdminCategoryListApi({ categoryType: "product" });
  const { data: categories } = useQuery(getCategoriesKey(), categoriesApi, {
    refetchOnWindowFocus: false,
  });

  const handleDelete = async (id: string | number, imageUrl: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/sub-categories/delete/${id}`);
      if (imageUrl) await handleDeleteImageFromAws(imageUrl);
      toast.success("Sub category deleted successfully");
      refetch();
    } catch {
      toast.error("Error on delete banner");
    }
  };

  return (
    <CatalogueListPage<SubCategory>
      title="Sub categories"
      singular="sub category"
      plural="sub categories"
      emptyMessage="Add the first one to split a category into smaller groups."
      rows={data?.results}
      rowKey={(row) => row.id ?? row._id}
      loading={isLoading}
      isError={isError}
      refetch={refetch}
      nameOf={(row) => row.name}
      metaOf={(row) => row.slug}
      imageOf={(row) => row.imageUrl}
      searchText={(row) => `${row.name} ${row.slug} ${row.category ?? ""}`}
      minWidth={720}
      columns={[
        {
          key: "parent",
          header: "Parent category",
          width: 176,
          sortable: true,
          sortValue: (row) => row.category ?? "",
          cell: (row) => row.category || <EmptyCell />,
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
      onDelete={(row) => handleDelete(row.id, row.imageUrl)}
      form={(props) => (
        <AddOrEditSubCategoryModal
          {...props}
          categories={categories?.results}
        />
      )}
    />
  );
};

export default SubCategoriesPageOverview;
