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
import { FaRegTrashAlt } from "react-icons/fa";
import { FiEdit, FiLayers, FiPlus, FiSearch } from "react-icons/fi";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import Modal from "../ReusableComponents/Modal/Modal";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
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
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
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

  return (
    <div className="flex flex-col gap-3 pb-6">
      {/* -------------------------------- header -------------------------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#8a1538]/10 text-lg text-[#8a1538]">
            <FiLayers />
          </span>
          <div>
            <h1 className="text-base font-bold text-gray-900 capitalize md:text-lg">
              {categoryType} categories
            </h1>
            <p className="mt-0.5 text-[11px] text-gray-500">
              {categories.length} categor
              {categories.length === 1 ? "y" : "ies"}
              {search.trim() ? ` · ${filteredCategories.length} matching` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <FiSearch className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories"
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pr-3 pl-9 text-xs text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20 sm:w-56"
            />
          </div>
          <button
            onClick={() => setIsAddBannerModalOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#8a1538] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            <FiPlus /> Add category
          </button>
        </div>
      </div>

      {/* --------------------------------- table --------------------------------- */}
      {isLoading ? (
        <SpinnerLoader />
      ) : filteredCategories.length ? (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="max-h-[72vh] overflow-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="sticky top-0 z-10 bg-[#f2e5e8]/95 backdrop-blur">
                <tr className="border-b border-[#8a1538]/20">
                  <th className="w-12 px-3 py-2.5 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    No
                  </th>
                  <th className="w-20 px-3 py-2.5 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Image
                  </th>
                  <th className="w-20 px-3 py-2.5 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Banner
                  </th>
                  <th className="w-36 px-3 py-2.5 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Parent
                  </th>
                  <th className="px-3 py-2.5 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Name
                  </th>
                  <th className="px-3 py-2.5 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Slug
                  </th>
                  <th className="w-20 px-3 py-2.5 text-center text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Subs
                  </th>
                  <th className="w-24 px-3 py-2.5 text-center text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCategories.map((category: SingleCategory, index) => (
                  <tr
                    className={`transition-colors hover:bg-[#8a1538]/[0.06] ${
                      index % 2 === 0 ? "bg-white" : "bg-[#f9f3f4]"
                    }`}
                    key={category.id}
                  >
                    <td className="px-3 py-2 text-xs font-medium text-gray-400">
                      {index + 1}
                    </td>
                    <td className="px-3 py-2">
                      <ImageViewer
                        imageUrl={category.imageUrl}
                        alt={category.name}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <ImageViewer
                        imageUrl={category.banner}
                        alt={`${category.name} banner`}
                        size="h-11 w-16"
                      />
                    </td>
                    <td className="px-3 py-2">
                      {category.productType ? (
                        <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200 ring-inset">
                          {category.productType}
                        </span>
                      ) : (
                        <span className="text-[11px] text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs font-semibold text-gray-800">
                      {category.name}
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] text-gray-500">
                      {category.slug}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-bold text-gray-600">
                        {category.subCategories?.length ?? 0}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          title="Edit category"
                          className="flex size-7 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/10 hover:text-[#8a1538]"
                          onClick={() => {
                            setEditBannerData(category);
                            setIsEditBannerModalOpen(true);
                          }}
                        >
                          <FiEdit className="size-3.5" />
                        </button>
                        <button
                          title="Delete category"
                          className="flex size-7 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          onClick={() =>
                            deleteModal("Category", () =>
                              handleDeleteCategory(
                                category.id,
                                category.imageUrl
                              )
                            )
                          }
                        >
                          <FaRegTrashAlt className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
            <FiLayers />
          </span>
          <p className="text-sm font-semibold text-gray-700">
            {search.trim()
              ? "No categories match your search"
              : "No categories yet"}
          </p>
          <p className="max-w-xs text-xs text-gray-500">
            {search.trim()
              ? "Try a different name, slug or parent."
              : "Add your first category to start organising products."}
          </p>
          {search.trim() ? (
            <button
              onClick={() => setSearch("")}
              className="mt-2 cursor-pointer rounded-lg border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
            >
              Clear search
            </button>
          ) : (
            <button
              onClick={() => setIsAddBannerModalOpen(true)}
              className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#8a1538] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
            >
              <FiPlus /> Add category
            </button>
          )}
        </div>
      )}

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
