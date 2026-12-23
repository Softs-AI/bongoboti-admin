import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminBrandsListApi } from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import CatalogueListPage from "../ReusableComponents/CatalogueListPage";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditBrandModal from "./AddOrEditBrandModal";

const BrandsPageOverview = () => {
  const { api, getKey } = getAdminBrandsListApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDelete = async (id: string | number, imageUrl: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/brands/delete/${id}`);
      if (imageUrl) await handleDeleteImageFromAws(imageUrl);
      toast.success("Brand deleted successfully");
      refetch();
    } catch {
      toast.error("Error on delete Brand");
    }
  };

  return (
    <CatalogueListPage
      title="Brands"
      singular="brand"
      plural="brands"
      emptyMessage="Add your first brand to start organising the catalogue."
      rows={data?.results}
      rowKey={(brand) => brand.id}
      loading={isLoading}
      isError={isError}
      refetch={refetch}
      nameOf={(brand) => brand.name}
      metaOf={(brand) => brand.slug}
      imageOf={(brand) => brand.imageUrl}
      searchText={(brand) => `${brand.name} ${brand.slug} ${brand.id}`}
      columns={[
        {
          key: "banner",
          header: "Banner",
          width: 128,
          cell: (brand) => (
            <ImageViewer
              imageUrl={brand.banner}
              alt={`${brand.name} banner`}
              size="h-9 w-20"
            />
          ),
        },
        {
          key: "id",
          header: "ID",
          width: 80,
          align: "right",
          sortable: true,
          sortValue: (brand) => brand.id,
          cell: (brand) => brand.id,
        },
      ]}
      onDelete={(brand) => handleDelete(brand.id, brand.imageUrl)}
      form={(props) => <AddOrEditBrandModal {...props} />}
    />
  );
};

export default BrandsPageOverview;
