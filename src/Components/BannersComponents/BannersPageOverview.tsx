import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import {
  getAdminBrandsListApi,
  getAdminCategoryListApi,
} from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Modal from "../ReusableComponents/Modal/Modal";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal } from "../utils/commonModal";
import AddBannerModal from "./AddBannerModal";

export interface GetBannersResponse {
  message: string;
  results: SingleBanner[];
  status: boolean;
}

export interface SingleBanner {
  _id: string;
  imageUrl: string;
  redirectSlug: string;
  redirectType: string;
  bannerType: "main" | "small" | "right" | "bottom" | "popup";
  createdAt: string;
  updatedAt: string;
  __v: number;
}

const TABS = [
  { key: "main", label: "Main Banners", max: Infinity },
  // { key: "small", label: "Small Banners", max: Infinity },
  { key: "popup", label: "Pop-up Banner", max: 1 },
  // { key: "right", label: "Deals Banners", max: 4 },
  // { key: "bottom", label: "Brand Offer Banners", max: 6 },
] as const;

type TabType = (typeof TABS)[number]["key"];

const BannersPageOverview = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [banners, setBanners] = useState<SingleBanner[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>("main");

  const [openModal, setOpenModal] = useState<TabType | null>(null);

  const { api: getBrandsApi, getKey: getBrandsKey } = getAdminBrandsListApi();
  const { data: brands } = useQuery({
    queryKey: getBrandsKey(),
    queryFn: getBrandsApi,
    refetchOnWindowFocus: false,
  });

  const { api: getCategoriesApi, getKey: getCategoriesKey } =
    getAdminCategoryListApi({ categoryType: "product" });

  const { data: categories } = useQuery({
    queryKey: getCategoriesKey(),
    queryFn: getCategoriesApi,
    refetchOnWindowFocus: false,
  });

  const handleGetAllBanners = async () => {
    try {
      const res = await axios.get<GetBannersResponse>(
        `${BASE_URL_ADMIN}/banners/get-all`
      );
      setBanners(res.data.results || []);
      setIsLoading(false);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  const handleDeleteBanner = async (imageUrl: string) => {
    try {
      await axios.post(`${BASE_URL_ADMIN}/aws/delete`, { key: imageUrl });
      await axios.post(`${BASE_URL_ADMIN}/banners/delete`, { imageUrl });
      toast.success("Banner deleted successfully");
      handleGetAllBanners();
    } catch {
      toast.error("Error deleting banner");
    }
  };

  useEffect(() => {
    handleGetAllBanners();
  }, []);

  const filteredBanners = banners.filter((b) => b.bannerType === activeTab);

  const tabConfig = TABS.find((t) => t.key === activeTab)!;
  const isAddDisabled = filteredBanners.length >= tabConfig.max;

  if (isLoading) return <SpinnerLoader />;

  return (
    <div>
      {/* ---------- Tabs ---------- */}
      <div className="mb-6 flex gap-2 border-b">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 font-semibold transition cursor-pointer ${
              activeTab === tab.key
                ? "border-b-2 border-primary text-primary"
                : "text-gray-500 hover:text-primary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ---------- Header ---------- */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">
          {tabConfig.label} (max{" "}
          {tabConfig.max === Infinity ? "∞" : tabConfig.max})
        </h2>
        {!isAddDisabled ? (
          <button
            onClick={() => setOpenModal(activeTab)}
            disabled={isAddDisabled}
            className="bg-primary rounded px-8 py-1 text-white disabled:bg-slate-300"
          >
            Add New
          </button>
        ) : (
          ""
        )}
      </div>

      {/* ---------- Banner Grid ---------- */}
      <div className="mt-4">
        {filteredBanners.length ? (
          <div className="grid grid-cols-12 gap-4">
            {filteredBanners.map((banner) => (
              <SingleBannerViewer
                key={banner._id}
                banner={banner}
                handleDeleteBanner={handleDeleteBanner}
              />
            ))}
          </div>
        ) : (
          <p>No banners found</p>
        )}
      </div>

      {/* ---------- Modal ---------- */}
      {openModal && (
        <Modal showModal={true} setShowModal={() => setOpenModal(null)}>
          <AddBannerModal
            handleUpdateBanners={() => {
              handleGetAllBanners();
              setOpenModal(null);
            }}
            handleClose={() => setOpenModal(null)}
            brands={brands?.results}
            categories={categories?.results}
            type={openModal}
          />
        </Modal>
      )}
    </div>
  );
};

export default BannersPageOverview;

/* -------------------------------------------------------------------------- */
/*                                Banner Card                                 */
/* -------------------------------------------------------------------------- */

const SingleBannerViewer = ({
  banner,
  handleDeleteBanner,
}: {
  banner: SingleBanner;
  handleDeleteBanner: (url: string) => void;
}) => {
  return (
    <div className="col-span-4 rounded-lg border p-2">
      <img
        src={`${AWS_IMAGE_URL}/${banner.imageUrl}`}
        alt="Banner"
        className="h-[250px] w-full rounded-lg object-cover"
      />
      <button
        className="mt-2 w-full rounded-lg bg-red-600 py-1 text-white"
        onClick={() =>
          deleteModal("Banner", () => handleDeleteBanner(banner.imageUrl))
        }
      >
        Delete
      </button>
    </div>
  );
};