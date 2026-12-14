import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  SubCategory,
  getAdminCategoryListApi,
  getAdminSubCategoryListApi,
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
  DateCell,
  IdCell,
  IndexCell,
  NameCell,
  RowActions,
  SlugCell,
  TagCell,
} from "@/Components/ReusableComponents/AdminListPage";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import Modal from "../ReusableComponents/Modal/Modal";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditSubCategoryModal from "./AddOrEditSubCategoryModal";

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
  __v: number;
}

const SubCategoriesPageOverview = () => {
  const [isAddBannerModalOpen, setIsAddBannerModalOpen] =
    useState<boolean>(false);
  const [isEditBannerModalOpen, setIsEditBannerModalOpen] =
    useState<boolean>(false);
  const [editBannerData, setEditBannerData] = useState<any>();
  const [search, setSearch] = useState<string>("");

  const { api, getKey } = getAdminSubCategoryListApi();
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const { api: categoriesApi, getKey: categoriesGetKey } =
    getAdminCategoryListApi({
      categoryType: "product",
    });
  const { data: categories } = useQuery(categoriesGetKey(), categoriesApi, {
    refetchOnWindowFocus: false,
  });

  const handleDeleteSubCategory = async (
    id: string | number,
    imageUrl: string
  ) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/sub-categories/delete/${id}`);
      imageUrl && (await handleDeleteImageFromAws(imageUrl));
      toast.success("Banner deleted successfully");
      handleUpdateBanners();
    } catch (error) {
      toast.error("Error on delete banner");
    }
  };

  const handleUpdateBanners = () => {
    refetch();
    setIsAddBannerModalOpen(false);
  };

  const rows: SubCategory[] = data?.results ?? [];
  const filteredRows = search.trim()
    ? rows.filter((row: SubCategory) =>
        `${row.name} ${row.slug} ${row.category ?? ""}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
    : rows;

  const columns: AdminColumn<SubCategory>[] = [
    {
      key: "no",
      label: "No",
      width: "w-12",
      render: (_row, index) => IndexCell(index),
    },
    {
      key: "image",
      label: "Image",
      width: "w-20",
      render: (row) => <ImageViewer imageUrl={row.imageUrl} alt={row.name} />,
    },
    {
      key: "id",
      label: "ID",
      width: "w-16",
      render: (row) => IdCell(row.id),
    },
    { key: "name", label: "Name", render: (row) => NameCell(row.name) },
    { key: "slug", label: "Slug", render: (row) => SlugCell(row.slug) },
    {
      key: "parent",
      label: "Parent category",
      width: "w-40",
      render: (row) => TagCell(row.category),
    },
    {
      key: "createdAt",
      label: "Created",
      width: "w-28",
      render: (row) => DateCell(row.createdAt),
    },
    {
      key: "actions",
      label: "Actions",
      width: "w-24",
      align: "center",
      render: (row) => (
        <RowActions
          onEdit={() => {
            setEditBannerData(row);
            setIsEditBannerModalOpen(true);
          }}
          onDelete={() =>
            deleteModal("Sub Category", () => handleDeleteSubCategory(row.id, row?.imageUrl))
          }
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-3 pb-6">
      <AdminListHeader
        title="Sub Categories"
        icon={<FiLayers />}
        count={rows.length}
        countLabel="sub categories"
        matchCount={filteredRows.length}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search sub categories"
        actionLabel="Add sub category"
        onAction={() => setIsAddBannerModalOpen(true)}
      />

      {isLoading ? (
        <SpinnerLoader />
      ) : filteredRows.length ? (
        <AdminDataTable
          columns={columns}
          rows={filteredRows}
          rowKey={(row: SubCategory, index: number) => row.id ?? index}
          minWidth="min-w-[820px]"
        />
      ) : (
        <AdminListEmptyState
          icon={<FiLayers />}
          title={
            search.trim()
              ? "Nothing matches your search"
              : "No sub categories yet"
          }
          message={
            search.trim()
              ? "Try a different name or slug."
              : "Add the first entry to start organising the catalogue."
          }
          actionLabel={search.trim() ? undefined : "Add sub category"}
          onAction={
            search.trim() ? undefined : () => setIsAddBannerModalOpen(true)
          }
        />
      )}

      <Modal
        setShowModal={setIsAddBannerModalOpen}
        showModal={isAddBannerModalOpen}
      >
        <AddOrEditSubCategoryModal
          handleUpdateBanners={handleUpdateBanners}
          handleClose={() => setIsAddBannerModalOpen(false)}
          categories={categories?.results}
          type="new"
        />
      </Modal>
      <Modal
        setShowModal={setIsEditBannerModalOpen}
        showModal={isEditBannerModalOpen}
      >
        <AddOrEditSubCategoryModal
          handleUpdateBanners={handleUpdateBanners}
          handleClose={() => setIsEditBannerModalOpen(false)}
          categories={categories?.results}
          type="edit"
          editData={editBannerData}
        />
      </Modal>
    </div>
  );
};

export default SubCategoriesPageOverview;
