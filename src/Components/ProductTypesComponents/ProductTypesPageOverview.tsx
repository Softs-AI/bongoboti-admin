import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleCategory,
  SubCategory,
} from "@/services/adminBannerBrandAndXategoryServices";
import { getAdminProductTypesApi } from "@/services/adminProductTypeServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiGrid } from "react-icons/fi";
import {
  AdminColumn,
  AdminDataTable,
  AdminListEmptyState,
  AdminListHeader,
  CountCell,
  DateCell,
  IdCell,
  IndexCell,
  NameSlugCell,
  RowActions,
  TagCell,
} from "@/Components/ReusableComponents/AdminListPage";
import { adminListPageClass } from "@/Components/ReusableComponents/AdminTable/AdminTable";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import Modal from "../ReusableComponents/Modal/Modal";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditProductTypeModal from "./AddOrEditProductTypeModal";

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

const ProductTypesPageOverview = ({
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

  const { api, getKey } = getAdminProductTypesApi({ categoryType });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDeleteCategory = async (
    id: string | number,
    imageUrl: string,
  ) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/product-types/delete/${id}`);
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

  const rows: SingleCategory[] = data?.results ?? [];
  const filteredRows = search.trim()
    ? rows.filter((row: SingleCategory) =>
        `${row.name} ${row.slug} ${row.productType ?? ""}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
    : rows;

  const columns: AdminColumn<SingleCategory>[] = [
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
    {
      key: "name",
      label: "Name",
      render: (row) => NameSlugCell(row.name, row.slug),
    },
    {
      key: "linked",
      label: "Linked type",
      width: "w-36",
      render: (row) => TagCell(row.productType),
    },
    {
      key: "subs",
      label: "Subs",
      width: "w-20",
      align: "center",
      render: (row) => CountCell(row.subCategories?.length ?? 0),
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
      align: "right",
      render: (row) => (
        <RowActions
          onEdit={() => {
            setEditBannerData(row);
            setIsEditBannerModalOpen(true);
          }}
          onDelete={() =>
            deleteModal("Product Type", () => handleDeleteCategory(row._id, row.imageUrl))
          }
        />
      ),
    },
  ];

  return (
    <div className={adminListPageClass}>
      <AdminListHeader
        title="Product types"
        count={rows.length}
        countLabel={rows.length === 1 ? "product type" : "product types"}
        matchCount={filteredRows.length}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search product types"
        actionLabel="Add product type"
        onAction={() => setIsAddBannerModalOpen(true)}
      />

      <AdminDataTable
        columns={columns}
        rows={filteredRows}
        rowKey={(row: SingleCategory, index: number) => row.id ?? index}
        minWidth="min-w-[760px]"
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        empty={
          search.trim() ? (
            <AdminListEmptyState
              title="Nothing matches your search"
              message="Try a different name or slug."
              actionLabel="Clear search"
              onAction={() => setSearch("")}
            />
          ) : (
            <AdminListEmptyState
              icon={<FiGrid />}
              title="No product types yet"
              message="Add the first entry to start organising the catalogue."
              actionLabel="Add product type"
              onAction={() => setIsAddBannerModalOpen(true)}
            />
          )
        }
      />

      <Modal
        setShowModal={setIsAddBannerModalOpen}
        showModal={isAddBannerModalOpen}
      >
        <AddOrEditProductTypeModal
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
        <AddOrEditProductTypeModal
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

export default ProductTypesPageOverview;
