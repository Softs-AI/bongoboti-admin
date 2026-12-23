import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleCategory,
  SubCategory,
  getAdminCategoryListApi,
} from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiLayers } from "react-icons/fi";
import {
  AdminColumn,
  AdminDataTable,
  AdminListEmptyState,
  AdminListHeader,
  CountCell,
  IndexCell,
  NameSlugCell,
  RowActions,
  TagCell,
} from "../ReusableComponents/AdminListPage";
import { adminListPageClass } from "../ReusableComponents/AdminTable/AdminTable";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import Modal from "../ReusableComponents/Modal/Modal";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditCategoryModal from "./AddOrEditCategoryModal";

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
  productTypeId?: Number;
  productType?: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  subCategories: SubCategory[];
  __v: number;
}

const CategoriesPageOverview = ({
  categoryType,
}: {
  categoryType: "blog" | "product";
}) => {
  const [isAddBannerModalOpen, setIsAddBannerModalOpen] =
    useState<boolean>(false);

  const [isEditBannerModalOpen, setIsEditBannerModalOpen] =
    useState<boolean>(false);
  const [editBannerData, setEditBannerData] = useState<SingleCategory>();
  const [search, setSearch] = useState<string>("");

  const { api, getKey } = getAdminCategoryListApi({ categoryType });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDeleteCategory = async (
    id: string | number,
    imageUrl: string
  ) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/categories/delete/${id}`);
      imageUrl && (await handleDeleteImageFromAws(imageUrl));
      toast.success("Category deleted successfully");
      handleUpdateBanners();
    } catch (error) {
      toast.error("Error on delete category");
    }
  };

  const handleUpdateBanners = () => {
    refetch();
    setIsAddBannerModalOpen(false);
  };

  const categories: SingleCategory[] = data?.results ?? [];
  const filteredCategories = search.trim()
    ? categories.filter((category) =>
        `${category.name} ${category.slug} ${category.productType ?? ""}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
    : categories;

  const columns: AdminColumn<SingleCategory>[] = [
    {
      key: "no",
      label: "No",
      width: "w-12",
      render: (_category, index) => IndexCell(index),
    },
    {
      key: "image",
      label: "Image",
      width: "w-16",
      render: (category) => (
        <ImageViewer imageUrl={category.imageUrl} alt={category.name} />
      ),
    },
    {
      key: "name",
      label: "Name",
      render: (category) => NameSlugCell(category.name, category.slug),
    },
    {
      key: "parent",
      label: "Parent",
      width: "w-44",
      render: (category) => TagCell(category.productType),
    },
    {
      key: "banner",
      label: "Banner",
      width: "w-32",
      render: (category) => (
        <ImageViewer
          imageUrl={category.banner}
          alt={`${category.name} banner`}
          size="h-11 w-24"
        />
      ),
    },
    {
      key: "subs",
      label: "Sub categories",
      width: "w-32",
      align: "right",
      render: (category) => CountCell(category.subCategories?.length ?? 0),
    },
    {
      key: "actions",
      label: "Actions",
      width: "w-24",
      align: "right",
      render: (category) => (
        <RowActions
          editTitle="Edit category"
          deleteTitle="Delete category"
          onEdit={() => {
            setEditBannerData(category);
            setIsEditBannerModalOpen(true);
          }}
          onDelete={() =>
            deleteModal("Category", () =>
              handleDeleteCategory(category.id, category.imageUrl)
            )
          }
        />
      ),
    },
  ];

  return (
    <div className={adminListPageClass}>
      <AdminListHeader
        title={categoryType === "blog" ? "Blog categories" : "Product categories"}
        count={categories.length}
        countLabel={categories.length === 1 ? "category" : "categories"}
        matchCount={filteredCategories.length}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search categories"
        actionLabel="Add category"
        onAction={() => setIsAddBannerModalOpen(true)}
      />

      <AdminDataTable
        columns={columns}
        rows={filteredCategories}
        rowKey={(category) => category.id}
        minWidth="min-w-[820px]"
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        empty={
          search.trim() ? (
            <AdminListEmptyState
              title="No categories match your search"
              message="Try a different name, slug or parent."
              actionLabel="Clear search"
              onAction={() => setSearch("")}
            />
          ) : (
            <AdminListEmptyState
              icon={<FiLayers />}
              title="No categories yet"
              message="Add your first category to start organising products."
              actionLabel="Add category"
              onAction={() => setIsAddBannerModalOpen(true)}
            />
          )
        }
      />

      <Modal
        setShowModal={setIsAddBannerModalOpen}
        showModal={isAddBannerModalOpen}
      >
        <AddOrEditCategoryModal
          handleUpdateBanners={handleUpdateBanners}
          handleClose={() => setIsAddBannerModalOpen(false)}
          type="new"
          categoryType={categoryType}
        />
      </Modal>
      <Modal
        setShowModal={setIsEditBannerModalOpen}
        showModal={isEditBannerModalOpen}
      >
        <AddOrEditCategoryModal
          handleUpdateBanners={handleUpdateBanners}
          handleClose={() => setIsEditBannerModalOpen(false)}
          type="edit"
          editData={editBannerData}
          categoryType={categoryType}
        />
      </Modal>
    </div>
  );
};

export default CategoriesPageOverview;
