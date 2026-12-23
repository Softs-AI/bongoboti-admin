import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import { SubCategory } from "@/services/adminBannerBrandAndXategoryServices";
import {
  getAdminStoreLocationListApi,
  SingleStoreLocation,
} from "@/services/storeLocationServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiImage, FiMapPin, FiPlus, FiTrash2 } from "react-icons/fi";
import {
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  buttonClass,
} from "../ui";
import Modal from "../ReusableComponents/Modal/Modal";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditShopLocationModal from "./AddOrEditShopLocationModal";
import { Link } from "react-router-dom";

const formatDate = (value?: string) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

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

const ShopLocationsOverview = () => {
  const [isAddBannerModalOpen, setIsAddBannerModalOpen] =
    useState<boolean>(false);

  const [isEditBannerModalOpen, setIsEditBannerModalOpen] =
    useState<boolean>(false);
  const [editBannerData, setEditBannerData] = useState<SingleStoreLocation>();

  const { api, getKey } = getAdminStoreLocationListApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDeleteCategory = async (
    id: string | number,
    imageUrl: string
  ) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/shop-location/delete/${id}`);
      imageUrl && (await handleDeleteImageFromAws(imageUrl));
      toast.success("Location deleted successfully");
      handleUpdateBanners();
    } catch (error) {
      toast.error("Error on delete location");
    }
  };

  const handleUpdateBanners = () => {
    refetch();
    setIsAddBannerModalOpen(false);
  };

  const locations = data?.results ?? [];

  return (
    <div>
      <PageHeader
        title="Store locations"
        count={
          isLoading || isError
            ? undefined
            : `${locations.length} ${locations.length === 1 ? "store" : "stores"}`
        }
        actions={
          <Button
            variant="primary"
            icon={<FiPlus />}
            onClick={() => setIsAddBannerModalOpen(true)}
          >
            Add store location
          </Button>
        }
      />

      {isLoading ? (
        <SpinnerLoader />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : locations.length ? (
        <ul className="m-0 grid list-none grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {locations.map((location: SingleStoreLocation) => (
            <li
              key={location._id}
              className="m-0 flex flex-col overflow-hidden rounded-lg border border-line bg-surface"
            >
              <div className="aspect-[2/1] overflow-hidden border-b border-line bg-gray-50">
                {location.imageUrl ? (
                  <img
                    src={`${AWS_IMAGE_URL}/${location.imageUrl}`}
                    alt={location.branchName}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center gap-2 text-xs text-gray-500">
                    <FiImage aria-hidden className="size-4" /> No photo
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="text-sm font-semibold text-gray-900">
                  {location.branchName}
                </h2>
                <p className="mt-1 text-sm whitespace-pre-line text-gray-600">
                  {location.address}
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  Created {formatDate(location.createdAt)}
                  <br />
                  Updated {formatDate(location.updatedAt)}
                </p>
                <div className="mt-auto flex items-center gap-1 pt-4">
                  <Link
                    to={location?.mapLink ?? ""}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonClass("secondary", "sm", "mr-auto")}
                  >
                    <FiMapPin aria-hidden /> View on map
                  </Link>
                  <IconButton
                    label={`Edit ${location.branchName}`}
                    onClick={() => {
                      setEditBannerData(location);
                      setIsEditBannerModalOpen(true);
                    }}
                  >
                    <FiEdit2 className="size-3.5" />
                  </IconButton>
                  <IconButton
                    label={`Delete ${location.branchName}`}
                    tone="danger"
                    onClick={() =>
                      deleteModal("Location", () =>
                        handleDeleteCategory(location._id, location.imageUrl)
                      )
                    }
                  >
                    <FiTrash2 className="size-3.5" />
                  </IconButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-lg border border-line bg-surface">
          <EmptyState
            icon={<FiMapPin />}
            title="No store locations yet"
            message="Add a branch so customers can find it on the website."
          />
        </div>
      )}

      <Modal
        setShowModal={setIsAddBannerModalOpen}
        showModal={isAddBannerModalOpen}
      >
        <AddOrEditShopLocationModal
          handleUpdateBanners={handleUpdateBanners}
          handleClose={() => setIsAddBannerModalOpen(false)}
          type="new"
        />
      </Modal>
      <Modal
        setShowModal={setIsEditBannerModalOpen}
        showModal={isEditBannerModalOpen}
      >
        <AddOrEditShopLocationModal
          handleUpdateBanners={handleUpdateBanners}
          handleClose={() => setIsEditBannerModalOpen(false)}
          type="edit"
          editData={editBannerData}
        />
      </Modal>
    </div>
  );
};

export default ShopLocationsOverview;
