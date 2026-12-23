import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminBrandsListApi } from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiTag } from "react-icons/fi";
import {
  AdminColumn,
  AdminDataTable,
  AdminListEmptyState,
  AdminListHeader,
  IdCell,
  IndexCell,
  NameSlugCell,
  RowActions,
} from "../ReusableComponents/AdminListPage";
import { adminListPageClass } from "../ReusableComponents/AdminTable/AdminTable";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import Modal from "../ReusableComponents/Modal/Modal";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditBrandModal from "./AddOrEditBrandModal";

export interface GetBrandsResponse {
  message: string;
  results: SingleBrand[];
  status: boolean;
}

export interface SingleBrand {
  _id: string;
  name: string;
  slug: string;
  id: number;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  brief: string;
  banner: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  imageAlt: string;
  keywords: string;
  __v: number;
}

const BrandsPageOverview = () => {
  const [isAddBannerModalOpen, setIsAddBannerModalOpen] =
    useState<boolean>(false);
  const [isEditBannerModalOpen, setIsEditBannerModalOpen] =
    useState<boolean>(false);
  const [editBannerData, setEditBannerData] = useState<SingleBrand>();
  const [search, setSearch] = useState<string>("");

  const { api, getKey } = getAdminBrandsListApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDeleteBrand = async (id: string | number, imageUrl: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/brands/delete/${id}`);
      imageUrl && (await handleDeleteImageFromAws(imageUrl));
      toast.success("Brand deleted successfully");
      handleUpdateBrands();
    } catch (error) {
      toast.error("Error on delete Brand");
    }
  };

  const handleUpdateBrands = () => {
    refetch();
    setIsAddBannerModalOpen(false);
  };

  const brands: SingleBrand[] = data?.results ?? [];
  const filteredBrands = search.trim()
    ? brands.filter((brand) =>
        `${brand.name} ${brand.slug} ${brand.id}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
    : brands;

  const columns: AdminColumn<SingleBrand>[] = [
    {
      key: "no",
      label: "No",
      width: "w-12",
      render: (_brand, index) => IndexCell(index),
    },
    {
      key: "logo",
      label: "Logo",
      width: "w-16",
      render: (brand) => (
        <ImageViewer imageUrl={brand.imageUrl} alt={brand.name} />
      ),
    },
    {
      key: "name",
      label: "Name",
      render: (brand) => NameSlugCell(brand.name, brand.slug),
    },
    {
      key: "banner",
      label: "Banner",
      width: "w-32",
      render: (brand) => (
        <ImageViewer
          imageUrl={brand.banner}
          alt={`${brand.name} banner`}
          size="h-11 w-24"
        />
      ),
    },
    {
      key: "id",
      label: "ID",
      width: "w-20",
      render: (brand) => IdCell(brand.id),
    },
    {
      key: "actions",
      label: "Actions",
      width: "w-24",
      align: "right",
      render: (brand) => (
        <RowActions
          editTitle="Edit brand"
          deleteTitle="Delete brand"
          onEdit={() => {
            setEditBannerData(brand);
            setIsEditBannerModalOpen(true);
          }}
          onDelete={() =>
            deleteModal("Brand", () =>
              handleDeleteBrand(brand.id, brand?.imageUrl)
            )
          }
        />
      ),
    },
  ];

  return (
    <div className={adminListPageClass}>
      <AdminListHeader
        title="Brands"
        count={brands.length}
        countLabel={brands.length === 1 ? "brand" : "brands"}
        matchCount={filteredBrands.length}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search brands"
        actionLabel="Add brand"
        onAction={() => setIsAddBannerModalOpen(true)}
      />

      <AdminDataTable
        columns={columns}
        rows={filteredBrands}
        rowKey={(brand) => brand.id}
        minWidth="min-w-[640px]"
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        empty={
          search.trim() ? (
            <AdminListEmptyState
              title="No brands match your search"
              message="Try a different name or slug."
              actionLabel="Clear search"
              onAction={() => setSearch("")}
            />
          ) : (
            <AdminListEmptyState
              icon={<FiTag />}
              title="No brands yet"
              message="Add your first brand to start organising the catalogue."
              actionLabel="Add brand"
              onAction={() => setIsAddBannerModalOpen(true)}
            />
          )
        }
      />

      <Modal
        setShowModal={setIsAddBannerModalOpen}
        showModal={isAddBannerModalOpen}
      >
        <AddOrEditBrandModal
          type="new"
          handleUpdateBanners={handleUpdateBrands}
          handleClose={() => setIsAddBannerModalOpen(false)}
        />
      </Modal>
      <Modal
        setShowModal={setIsEditBannerModalOpen}
        showModal={isEditBannerModalOpen}
      >
        <AddOrEditBrandModal
          type="edit"
          handleUpdateBanners={handleUpdateBrands}
          handleClose={() => setIsEditBannerModalOpen(false)}
          editBrandData={editBannerData}
        />
      </Modal>
    </div>
  );
};

export default BrandsPageOverview;
