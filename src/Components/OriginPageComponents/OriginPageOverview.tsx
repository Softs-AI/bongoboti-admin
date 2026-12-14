import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleOrigin,
  SubCategory,
  getAdminOriginListApi,
} from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiFlag } from "react-icons/fi";
import {
  AdminColumn,
  AdminDataTable,
  AdminListEmptyState,
  AdminListHeader,
  DateCell,
  IndexCell,
  NameCell,
  RowActions,
  SlugCell,
} from "@/Components/ReusableComponents/AdminListPage";
import Modal from "../ReusableComponents/Modal/Modal";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal } from "../utils/commonModal";
import AddOrEditOriginModal from "./AddOrEditOriginModal";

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

const OriginPageOverview = () => {
  const [isAddBannerModalOpen, setIsAddBannerModalOpen] =
    useState<boolean>(false);

  const [isEditBannerModalOpen, setIsEditBannerModalOpen] =
    useState<boolean>(false);
  const [editBannerData, setEditBannerData] = useState<SingleOrigin>();
  const [search, setSearch] = useState<string>("");

  const { api, getKey } = getAdminOriginListApi();
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDeleteCategory = async (imageUrl: string | number) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/origin/delete/${imageUrl}`);
      toast.success("Region deleted successfully");
      handleUpdateBanners();
    } catch (error) {
      toast.error("Error on delete region");
    }
  };

  const handleUpdateBanners = () => {
    refetch();
    setIsAddBannerModalOpen(false);
  };

  const rows: SingleOrigin[] = data?.results ?? [];
  const filteredRows = search.trim()
    ? rows.filter((row) =>
        `${row.name} ${row.title ?? ""} ${row.slug ?? ""}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
    : rows;

  const columns: AdminColumn<SingleOrigin>[] = [
    {
      key: "no",
      label: "No",
      width: "w-12",
      render: (_row, index) => IndexCell(index),
    },
    { key: "name", label: "Region / Weave", render: (row) => NameCell(row.name) },
    {
      key: "title",
      label: "Title",
      render: (row) =>
        row.title ? (
          <span className="text-xs text-gray-700">{row.title}</span>
        ) : (
          <span className="text-[11px] text-gray-300">—</span>
        ),
    },
    {
      key: "slug",
      label: "Slug",
      render: (row) => SlugCell(row.slug || "—"),
    },
    {
      key: "createdAt",
      label: "Created",
      width: "w-28",
      render: (row) => DateCell(row.createdAt),
    },
    {
      key: "updatedAt",
      label: "Updated",
      width: "w-28",
      render: (row) => DateCell(row.updatedAt),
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
            deleteModal("Region", () => handleDeleteCategory(row._id))
          }
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-3 pb-6">
      <AdminListHeader
        title="Regions / Weaves"
        icon={<FiFlag />}
        count={rows.length}
        countLabel="regions"
        matchCount={filteredRows.length}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search regions"
        actionLabel="Add region"
        onAction={() => setIsAddBannerModalOpen(true)}
      />

      {isLoading ? (
        <SpinnerLoader />
      ) : filteredRows.length ? (
        <AdminDataTable
          columns={columns}
          rows={filteredRows}
          rowKey={(row) => row._id}
          minWidth="min-w-[680px]"
        />
      ) : (
        <AdminListEmptyState
          icon={<FiFlag />}
          title={
            search.trim() ? "Nothing matches your search" : "No regions yet"
          }
          message={
            search.trim()
              ? "Try a different region name."
              : "Add a region or weave (e.g. Dhakai, Tangail, Benarasi)."
          }
          actionLabel={search.trim() ? undefined : "Add region"}
          onAction={
            search.trim() ? undefined : () => setIsAddBannerModalOpen(true)
          }
        />
      )}

      <Modal
        setShowModal={setIsAddBannerModalOpen}
        showModal={isAddBannerModalOpen}
      >
        <AddOrEditOriginModal
          handleUpdateBanners={handleUpdateBanners}
          handleClose={() => setIsAddBannerModalOpen(false)}
          type="new"
        />
      </Modal>
      <Modal
        setShowModal={setIsEditBannerModalOpen}
        showModal={isEditBannerModalOpen}
      >
        <AddOrEditOriginModal
          handleUpdateBanners={handleUpdateBanners}
          handleClose={() => setIsEditBannerModalOpen(false)}
          type="edit"
          editData={editBannerData}
        />
      </Modal>
    </div>
  );
};

export default OriginPageOverview;
