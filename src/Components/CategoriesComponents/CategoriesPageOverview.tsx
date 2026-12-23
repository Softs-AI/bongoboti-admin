import { EmptyCell } from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminCategoryListApi } from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import CatalogueListPage from "../ReusableComponents/CatalogueListPage";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditCategoryModal from "./AddOrEditCategoryModal";

const CategoriesPageOverview = ({
  categoryType,
}: {
  categoryType: "blog" | "product";
}) => {
  const { api, getKey } = getAdminCategoryListApi({ categoryType });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDelete = async (id: string | number, imageUrl: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/categories/delete/${id}`);
      if (imageUrl) await handleDeleteImageFromAws(imageUrl);
      toast.success("Category deleted successfully");
      refetch();
    } catch {
      toast.error("Error on delete category");
    }
  };

  return (
    <CatalogueListPage
      title={categoryType === "blog" ? "Blog categories" : "Product categories"}
      singular="category"
      plural="categories"
      emptyMessage={`Add your first category to start organising ${
        categoryType === "blog" ? "blog posts" : "products"
      }.`}
      rows={data?.results}
      rowKey={(category) => category.id}
      loading={isLoading}
      isError={isError}
      refetch={refetch}
      nameOf={(category) => category.name}
      metaOf={(category) => category.slug}
      imageOf={(category) => category.imageUrl}
      searchText={(category) =>
        `${category.name} ${category.slug} ${category.productType ?? ""}`
      }
      minWidth={760}
      columns={[
        {
          key: "parent",
          header: "Parent",
          width: 176,
          sortable: true,
          sortValue: (category) => category.productType ?? "",
          cell: (category) => category.productType || <EmptyCell />,
        },
        {
          key: "banner",
          header: "Banner",
          width: 128,
          cell: (category) => (
            <ImageViewer
              imageUrl={category.banner}
              alt={`${category.name} banner`}
              size="h-9 w-20"
            />
          ),
        },
        {
          key: "subs",
          header: "Sub categories",
          width: 136,
          align: "right",
          sortable: true,
          sortValue: (category) => category.subCategories?.length ?? 0,
          cell: (category) => category.subCategories?.length ?? 0,
        },
      ]}
      onDelete={(category) => handleDelete(category.id, category.imageUrl)}
      form={(props) => (
        <AddOrEditCategoryModal {...props} categoryType={categoryType} />
      )}
    />
  );
};

export default CategoriesPageOverview;
