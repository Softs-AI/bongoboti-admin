import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  getAdminStoreLocationListApi,
  SingleStoreLocation,
} from "@/services/storeLocationServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import { FiEdit2, FiMapPin, FiPlus, FiTrash2 } from "react-icons/fi";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import { useRecordDialog } from "../ReusableComponents/useRecordDialog";
import {
  Button,
  buttonClass,
  EmptyState,
  ErrorState,
  PageHeader,
  Panel,
  Skeleton,
  Thumb,
  formatDay,
} from "../ui";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditShopLocationModal from "./AddOrEditShopLocationModal";

const GRID = "m-0 grid list-none grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3";

const ShopLocationsOverview = () => {
  const dialog = useRecordDialog<SingleStoreLocation>();
  const { api, getKey } = getAdminStoreLocationListApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDelete = async (id: string, imageUrl: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/shop-location/delete/${id}`);
      if (imageUrl) await handleDeleteImageFromAws(imageUrl);
      toast.success("Location deleted successfully");
      refetch();
    } catch {
      toast.error("Error on delete location");
    }
  };

  const locations = data?.results ?? [];

  return (
    <div>
      <PageHeader
        title="Store locations"
        count={isLoading || isError ? undefined : locations.length}
        actions={
          <Button variant="primary" icon={<FiPlus />} onClick={dialog.openNew}>
            Add store location
          </Button>
        }
      />

      {isLoading ? (
        <div role="status" aria-label="Loading" className={GRID}>
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-72 w-full rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <Panel>
          <ErrorState
            message="The store locations could not be loaded."
            onRetry={refetch}
          />
        </Panel>
      ) : locations.length ? (
        <ul className={GRID}>
          {locations.map((location) => (
            <LocationCard
              key={location._id}
              location={location}
              onEdit={() => dialog.openEdit(location)}
              onDelete={() =>
                deleteModal("Location", () =>
                  handleDelete(location._id, location.imageUrl),
                )
              }
            />
          ))}
        </ul>
      ) : (
        <Panel>
          <EmptyState
            icon={<FiMapPin />}
            title="No store locations yet"
            message="Add a branch so customers can find it on the website."
            action={
              <Button size="sm" onClick={dialog.openNew}>
                Add store location
              </Button>
            }
          />
        </Panel>
      )}

      {dialog.wasOpened ? (
        <AddOrEditShopLocationModal
          key={dialog.key}
          open={dialog.open}
          onClose={dialog.close}
          onSaved={refetch}
          type={dialog.type}
          record={dialog.record}
        />
      ) : null}
    </div>
  );
};

export default ShopLocationsOverview;

const LocationCard = ({
  location,
  onEdit,
  onDelete,
}: {
  location: SingleStoreLocation;
  onEdit: () => void;
  onDelete: () => void;
}) => (
  <li className="m-0 flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-panel">
    <div className="relative aspect-[2/1] border-b border-line">
      <Thumb
        src={location.imageUrl}
        className="absolute inset-0 size-full rounded-none! border-0!"
      />
    </div>
    <div className="flex flex-1 flex-col p-4">
      <div className="flex items-start justify-between gap-2">
        <h2 className="min-w-0 pt-1 text-sm font-semibold break-words text-gray-900">
          {location.branchName}
        </h2>
        <RowActionMenu
          label={`Actions for ${location.branchName}`}
          groups={[
            [
              {
                key: "edit",
                label: "Edit location",
                icon: <FiEdit2 />,
                onClick: onEdit,
              },
            ],
            [
              {
                key: "delete",
                label: "Delete location",
                icon: <FiTrash2 />,
                danger: true,
                onClick: onDelete,
              },
            ],
          ]}
        />
      </div>
      <p className="mt-1 text-sm break-words whitespace-pre-line text-gray-600">
        {location.address}
      </p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
        <p className="text-xs text-gray-500">
          Added {formatDay(location.createdAt)}, updated{" "}
          {formatDay(location.updatedAt)}
        </p>
        {location.mapLink ? (
          <a
            href={location.mapLink}
            target="_blank"
            rel="noreferrer"
            className={buttonClass("secondary", "sm")}
          >
            <FiMapPin aria-hidden /> View on map
          </a>
        ) : null}
      </div>
    </div>
  </li>
);
