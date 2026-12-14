import { BASE_URL_ADMIN } from "@/environment/environment";
import { SubCategory } from "@/services/adminBannerBrandAndXategoryServices";
import {
  getAdminStoreLocationListApi,
  SingleStoreLocation,
} from "@/services/storeLocationServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaRegTrashAlt } from "react-icons/fa";
import { FiEdit } from "react-icons/fi";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import Modal from "../ReusableComponents/Modal/Modal";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditShopLocationModal from "./AddOrEditShopLocationModal";
import { Link } from "react-router-dom";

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
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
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

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2>Store Locations</h2>
        <button
          onClick={() => setIsAddBannerModalOpen(true)}
          className="bg-primary rounded px-8 py-1 text-white"
        >
          Add New Store Location
        </button>
      </div>
      {!isLoading ? (
        <div className="mt-4">
          {data?.results?.length ? (
            <table className="relative w-full  border border-black ">
              <thead className="mt-[-1px]  bg-gray-100">
                <tr>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    No
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Image
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Branch Name
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Address
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Location
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Created At
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Updated At
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y bg-slate-200">
                {data?.results?.map((brand: SingleStoreLocation, index) => (
                  <tr
                    className={index % 2 === 0 ? "bg-gray-50" : ""}
                    key={brand._id}
                  >
                    <td className="w-[50px] border border-gray-300 p-0 text-center text-xs font-normal">
                      {index + 1}
                    </td>
                    <td className="w-[60px] border border-gray-300 text-center text-xs font-normal">
                      <ImageViewer imageUrl={brand.imageUrl} />
                    </td>
                    <td className="w-[50px] border border-gray-300 p-1 text-center text-xs font-normal">
                      {brand.branchName}
                    </td>
                    <td className="w-[300px] border border-gray-300 p-1 text-xs font-normal">
                      {brand.address}
                    </td>
                    <td className="w-[90px] border border-gray-300 p-1 text-center text-xs font-normal">
                      <Link
                        to={brand?.mapLink}
                        target="_blank"
                        className="rounded bg-orange-600 px-4 py-2 font-bold text-white"
                      >
                        VIEW
                      </Link>
                    </td>
                    <td className="w-[90px] border border-gray-300 p-1 text-center text-xs font-normal">
                      {new Intl.DateTimeFormat("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(brand.createdAt))}
                      <br />
                      {new Intl.DateTimeFormat("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(brand.createdAt))}
                    </td>
                    <td className="w-[90px] border border-gray-300 p-1 text-center text-xs font-normal">
                      {new Intl.DateTimeFormat("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(brand.updatedAt))}
                      <br />
                      {new Intl.DateTimeFormat("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(brand.updatedAt))}
                    </td>
                    <td className="w-[120px] border border-gray-300 pr-1 text-xs font-normal">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          className="rounded bg-yellow-500 px-3 py-1 text-white hover:bg-yellow-700"
                          onClick={() => {
                            setEditBannerData(brand);
                            setIsEditBannerModalOpen(true);
                          }}
                        >
                          <FiEdit className="text-sm" />
                        </button>
                        <button
                          className="rounded bg-red-500 px-3 py-1 text-white hover:bg-red-700"
                          onClick={() =>
                            deleteModal("Location", () =>
                              handleDeleteCategory(brand._id, brand.imageUrl)
                            )
                          }
                        >
                          <FaRegTrashAlt className="text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No Location Found</p>
          )}
        </div>
      ) : (
        <SpinnerLoader />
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
