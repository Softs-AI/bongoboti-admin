import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import {
  getAdminBrandsListApi,
  getAdminCategoryListApi,
} from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiImage, FiPlus, FiTrash2 } from "react-icons/fi";
import { Button, EmptyState, IconButton, PageHeader, Tabs } from "../ui";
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
  { key: "main", label: "Main banners", max: Infinity },
  // { key: "small", label: "Small Banners", max: Infinity },
  { key: "popup", label: "Pop-up banner", max: 1 },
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
      <PageHeader
        title="Banners"
        description={
          activeTab === "popup"
            ? "One pop-up can be active. Delete it to add another."
            : "Shown in the homepage slider."
        }
        actions={
          <Button
            variant="primary"
            icon={<FiPlus />}
            disabled={isAddDisabled}
            onClick={() => setOpenModal(activeTab)}
          >
            {activeTab === "popup" ? "Add pop-up banner" : "Add banner"}
          </Button>
        }
      />

      <Tabs
        className="mb-4"
        label="Banner type"
        value={activeTab}
        onChange={setActiveTab}
        options={TABS.map((tab) => ({
          value: tab.key,
          label: tab.label,
          count: banners.filter((banner) => banner.bannerType === tab.key)
            .length,
        }))}
      />

      {filteredBanners.length ? (
        <ul
          className={`m-0 grid list-none gap-4 ${
            activeTab === "popup"
              ? "max-w-md grid-cols-1"
              : "grid-cols-1 md:grid-cols-2 2xl:grid-cols-3"
          }`}
        >
          {filteredBanners.map((banner, index) => (
            <SingleBannerViewer
              key={banner._id}
              banner={banner}
              position={index + 1}
              handleDeleteBanner={handleDeleteBanner}
            />
          ))}
        </ul>
      ) : (
        <div className="rounded-lg border border-line bg-surface">
          <EmptyState
            icon={<FiImage />}
            title={
              activeTab === "popup" ? "No pop-up banner" : "No banners yet"
            }
            message="Upload an image and set the page it opens."
          />
        </div>
      )}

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
  position,
  handleDeleteBanner,
}: {
  banner: SingleBanner;
  position: number;
  handleDeleteBanner: (url: string) => void;
}) => (
  <li className="m-0 overflow-hidden rounded-lg border border-line bg-surface">
    <a
      href={`${AWS_IMAGE_URL}/${banner.imageUrl}`}
      target="_blank"
      rel="noreferrer"
      title="Open full size"
      className="block bg-gray-50 focus-visible:-outline-offset-2"
    >
      <img
        src={`${AWS_IMAGE_URL}/${banner.imageUrl}`}
        alt={`Banner ${position}`}
        loading="lazy"
        className={
          banner.bannerType === "popup"
            ? "max-h-[480px] w-full object-contain"
            : "aspect-[5/2] w-full object-cover"
        }
      />
    </a>
    <div className="flex items-center justify-between gap-3 border-t border-line py-1.5 pr-1.5 pl-3">
      <p className="min-w-0 truncate text-xs text-gray-500">
        <span className="font-medium text-gray-900">Banner {position}</span>
        {banner.createdAt
          ? `, added ${new Date(banner.createdAt).toLocaleDateString("en-US", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}`
          : ""}
      </p>
      <IconButton
        label={`Delete banner ${position}`}
        tone="danger"
        onClick={() =>
          deleteModal("Banner", () => handleDeleteBanner(banner.imageUrl))
        }
      >
        <FiTrash2 className="size-3.5" />
      </IconButton>
    </div>
  </li>
);
