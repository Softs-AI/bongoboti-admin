import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import { FaRegTrashAlt } from "react-icons/fa";
import { FiEdit } from "react-icons/fi";
import Modal from "../ReusableComponents/Modal/Modal";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal } from "../utils/commonModal";

import {
  getAdminCouponListApi,
  SingleCouponDetails,
} from "@/services/couponServices";
import AddOrEditCouponModal from "./AddOrEditCouponModal";

const CouponPageOverview = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [isAddBannerModalOpen, setIsAddBannerModalOpen] =
    useState<boolean>(false);
  const [isEditBannerModalOpen, setIsEditBannerModalOpen] =
    useState<boolean>(false);
  const [editBannerData, setEditBannerData] = useState<any>();

  const { api, getKey } = getAdminCouponListApi({
    couponType: userDetails?.role === "super-admin" ? "all" : "only-me",
  });
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDeleteBrand = async (id: string | number) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/brands/delete/${id}`);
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
  return (
    <div>
      <div className="flex items-center justify-between">
        <h2>Coupons</h2>
        <button
          onClick={() => setIsAddBannerModalOpen(true)}
          className="bg-primary rounded px-8 py-1 text-white"
        >
          Add New Coupon
        </button>
      </div>
      {!isLoading ? (
        <div className="mt-4 h-[67vh] overflow-auto xl:h-[69vh] 2xl:h-[81vh]">
          {data?.results?.length ? (
            <table className="relative w-full  border border-black ">
              <thead className="mt-[-1px]  bg-gray-100">
                <tr>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    No
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Name
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Coupon Code
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Discount Type
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Discount Amount
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Minimum Order Amount
                  </th>
                  <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                    Expiry Date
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
                {data?.results?.map((brand: SingleCouponDetails, index) => (
                  <tr
                    className={index % 2 === 0 ? "bg-gray-50" : ""}
                    key={brand._id}
                  >
                    <td className="w-[50px] border border-gray-300 p-0 text-center text-xs font-normal">
                      {index + 1}
                    </td>
                    <td className="w-[300px] border border-gray-300 p-1 text-xs font-normal">
                      {brand.userDetails?.name}
                    </td>
                    <td className="w-[300px] border border-gray-300 p-1 text-center text-xs font-normal">
                      {brand.couponCode}
                    </td>
                    <td className="w-[300px] border border-gray-300 p-1 text-center text-xs font-normal">
                      {brand.discountType}
                    </td>
                    <td className="w-[300px] border border-gray-300 p-1 text-center text-xs font-normal">
                      {brand.discountAmount}
                    </td>
                    <td className="w-[300px] border border-gray-300 p-1 text-center text-xs font-normal">
                      {brand.minimumOrderAmount}
                    </td>
                    <td className="w-[90px] border border-gray-300 p-1 text-center text-xs font-normal">
                      {new Intl.DateTimeFormat("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(brand.expiryDate))}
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
                          // onClick={() => handleDeleteFromCart(product.id)}
                          onClick={() =>
                            deleteModal("Brand", () =>
                              handleDeleteBrand(brand._id)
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
            <p>No Coupons Found</p>
          )}
        </div>
      ) : (
        <SpinnerLoader />
      )}
      <Modal
        setShowModal={setIsAddBannerModalOpen}
        showModal={isAddBannerModalOpen}
      >
        <AddOrEditCouponModal
          type="new"
          handleUpdateBanners={handleUpdateBrands}
          handleClose={() => setIsAddBannerModalOpen(false)}
        />
      </Modal>
      <Modal
        setShowModal={setIsEditBannerModalOpen}
        showModal={isEditBannerModalOpen}
      >
        <AddOrEditCouponModal
          type="edit"
          handleUpdateBanners={handleUpdateBrands}
          handleClose={() => setIsEditBannerModalOpen(false)}
          editBrandData={editBannerData}
        />
      </Modal>
    </div>
  );
};

export default CouponPageOverview;
