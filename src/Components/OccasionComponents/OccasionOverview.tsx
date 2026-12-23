import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminOccasionsListApi } from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiCalendar } from "react-icons/fi";
import {
  AdminColumn,
  AdminDataTable,
  AdminListEmptyState,
  AdminListHeader,
  DateCell,
  IdCell,
  IndexCell,
  NameSlugCell,
  RowActions,
} from "@/Components/ReusableComponents/AdminListPage";
import { adminListPageClass } from "@/Components/ReusableComponents/AdminTable/AdminTable";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import Modal from "../ReusableComponents/Modal/Modal";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditOccasionModal from "./AddOrEditOccasionModal";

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
  description: string;
  __v: number;
}

const OccasionOverview = () => {
  const [isAddBannerModalOpen, setIsAddBannerModalOpen] =
    useState<boolean>(false);
  const [isEditBannerModalOpen, setIsEditBannerModalOpen] =
    useState<boolean>(false);
  const [editBannerData, setEditBannerData] = useState<SingleBrand>();
  const [search, setSearch] = useState<string>("");

  const { api, getKey } = getAdminOccasionsListApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDeleteBrand = async (id: string | number, imageUrl: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/occasions/delete/${id}`);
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

  const rows: SingleBrand[] = data?.results ?? [];
  const filteredRows = search.trim()
    ? rows.filter((row) =>
        `${row.name} ${row.slug}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
    : rows;

  const columns: AdminColumn<SingleBrand>[] = [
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
      align: "right",
      render: (row) => (
        <RowActions
          onEdit={() => {
            setEditBannerData(row);
            setIsEditBannerModalOpen(true);
          }}
          onDelete={() =>
            deleteModal("Occasion", () =>
              handleDeleteBrand(row.id, row?.imageUrl)
            )
          }
        />
      ),
    },
  ];

  return (
    <div className={adminListPageClass}>
      <AdminListHeader
        title="Occasions"
        count={rows.length}
        countLabel={rows.length === 1 ? "occasion" : "occasions"}
        matchCount={filteredRows.length}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search occasions"
        actionLabel="Add occasion"
        onAction={() => setIsAddBannerModalOpen(true)}
      />

      <AdminDataTable
        columns={columns}
        rows={filteredRows}
        rowKey={(row) => row.id}
        minWidth="min-w-[680px]"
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
              icon={<FiCalendar />}
              title="No occasions yet"
              message="Add the first entry to start using it on products."
              actionLabel="Add occasion"
              onAction={() => setIsAddBannerModalOpen(true)}
            />
          )
        }
      />

      <Modal
        setShowModal={setIsAddBannerModalOpen}
        showModal={isAddBannerModalOpen}
      >
        <AddOrEditOccasionModal
          type="new"
          handleUpdateBanners={handleUpdateBrands}
          handleClose={() => setIsAddBannerModalOpen(false)}
        />
      </Modal>
      <Modal
        setShowModal={setIsEditBannerModalOpen}
        showModal={isEditBannerModalOpen}
      >
        <AddOrEditOccasionModal
          type="edit"
          handleUpdateBanners={handleUpdateBrands}
          handleClose={() => setIsEditBannerModalOpen(false)}
          editBrandData={editBannerData}
        />
      </Modal>
    </div>
  );
};

export default OccasionOverview;
