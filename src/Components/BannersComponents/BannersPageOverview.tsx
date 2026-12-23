import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiImage, FiPlus, FiTrash2 } from "react-icons/fi";
import {
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  Panel,
  Skeleton,
  Tabs,
  Thumb,
} from "../ui";
import { useRecordDialog } from "../ReusableComponents/useRecordDialog";
import { deleteModal } from "../utils/commonModal";
import AddBannerModal from "./AddBannerModal";

interface GetBannersResponse {
  message: string;
  results: SingleBanner[];
  status: boolean;
}

interface SingleBanner {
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
  { key: "popup", label: "Pop-up banner", max: 1 },
] as const;

type TabType = (typeof TABS)[number]["key"];

const BannersPageOverview = () => {
  const [status, setStatus] = useState<"loading" | "error" | "ready">(
    "loading",
  );
  const [banners, setBanners] = useState<SingleBanner[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>("main");
  const dialog = useRecordDialog<never>();

  const loadBanners = async () => {
    try {
      const res = await axios.get<GetBannersResponse>(
        `${BASE_URL_ADMIN}/banners/get-all`,
      );
      setBanners(res.data.results || []);
      setStatus("ready");
    } catch (error) {
      console.error(error);
      // A failed refresh keeps the banners that are already on screen.
      setStatus((current) => (current === "ready" ? current : "error"));
    }
  };

  const handleDelete = async (imageUrl: string) => {
    try {
      await axios.post(`${BASE_URL_ADMIN}/aws/delete`, { key: imageUrl });
      await axios.post(`${BASE_URL_ADMIN}/banners/delete`, { imageUrl });
      toast.success("Banner deleted successfully");
      loadBanners();
    } catch {
      toast.error("Error deleting banner");
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const isPopup = activeTab === "popup";
  const visible = banners.filter((banner) => banner.bannerType === activeTab);
  const max = TABS.find((tab) => tab.key === activeTab)?.max ?? Infinity;
  const addLabel = isPopup ? "Add pop-up banner" : "Add banner";
  const gridClass = `m-0 grid list-none gap-4 ${
    isPopup ? "max-w-md grid-cols-1" : "grid-cols-1 md:grid-cols-2 2xl:grid-cols-3"
  }`;

  return (
    <div>
      <PageHeader
        title="Banners"
        description={
          isPopup
            ? "One pop-up can be active. Delete it to add another."
            : "Shown in the homepage slider."
        }
        actions={
          <Button
            variant="primary"
            icon={<FiPlus />}
            disabled={status !== "ready" || visible.length >= max}
            onClick={dialog.openNew}
          >
            {addLabel}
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
          count:
            status === "ready"
              ? banners.filter((banner) => banner.bannerType === tab.key).length
              : undefined,
        }))}
      />

      {status === "loading" ? (
        <div role="status" aria-label="Loading" className={gridClass}>
          {Array.from({ length: isPopup ? 1 : 3 }, (_, index) => (
            <Skeleton key={index} className="h-56 w-full rounded-lg" />
          ))}
        </div>
      ) : status === "error" ? (
        <Panel>
          <ErrorState
            message="The banners could not be loaded."
            onRetry={() => {
              setStatus("loading");
              loadBanners();
            }}
          />
        </Panel>
      ) : visible.length ? (
        <ul className={gridClass}>
          {visible.map((banner, index) => (
            <BannerCard
              key={banner._id}
              banner={banner}
              position={index + 1}
              onDelete={() =>
                deleteModal("Banner", () => handleDelete(banner.imageUrl))
              }
            />
          ))}
        </ul>
      ) : (
        <Panel>
          <EmptyState
            icon={<FiImage />}
            title={isPopup ? "No pop-up banner" : "No banners yet"}
            message="Upload an image and set the page it opens."
            action={
              <Button size="sm" onClick={dialog.openNew}>
                {addLabel}
              </Button>
            }
          />
        </Panel>
      )}

      {dialog.wasOpened ? (
        <AddBannerModal
          key={dialog.key}
          open={dialog.open}
          onClose={dialog.close}
          onSaved={loadBanners}
          type={activeTab}
        />
      ) : null}
    </div>
  );
};

export default BannersPageOverview;

const BannerCard = ({
  banner,
  position,
  onDelete,
}: {
  banner: SingleBanner;
  position: number;
  onDelete: () => void;
}) => (
  <li className="m-0 overflow-hidden rounded-lg border border-line bg-surface shadow-panel">
    <a
      href={`${AWS_IMAGE_URL}/${banner.imageUrl}`}
      target="_blank"
      rel="noreferrer"
      title="Open full size"
      aria-label={`Open banner ${position} in full size`}
      className="block focus-visible:-outline-offset-2"
    >
      <Thumb
        src={banner.imageUrl}
        className={`w-full rounded-none! border-0! ${
          banner.bannerType === "popup"
            ? "aspect-square max-h-120 [&>img]:object-contain"
            : "aspect-[5/2]"
        }`}
      />
    </a>
    <div className="flex items-center justify-between gap-3 border-t border-line py-1.5 pr-1.5 pl-3">
      <p className="min-w-0 truncate text-xs text-gray-500">
        <span className="font-medium text-gray-900">Banner {position}</span>
        {banner.createdAt
          ? `, added ${new Date(banner.createdAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}`
          : ""}
      </p>
      <IconButton
        label={`Delete banner ${position}`}
        tone="danger"
        onClick={onDelete}
      >
        <FiTrash2 aria-hidden className="size-4" />
      </IconButton>
    </div>
  </li>
);
