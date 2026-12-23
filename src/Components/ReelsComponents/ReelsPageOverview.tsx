import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import {
  getAdminReelsApi,
  SingleReelDetails,
} from "@/services/adminReelsServices";
import { useQuery, useMutation } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiFilm, FiMove, FiPlus, FiTrash2 } from "react-icons/fi";
import {
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  Panel,
  Skeleton,
} from "../ui";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import { useRecordDialog } from "../ReusableComponents/useRecordDialog";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditReelsModal from "./AddOrEditReelsModal";

import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const GRID =
  "m-0 grid list-none grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6";

/** One 9:16 card; the saved thumbnail is the video's poster. */
const SortableReel = ({
  reel,
  position,
  onEdit,
  onDelete,
}: {
  reel: SingleReelDetails;
  position: number;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: reel._id });
  const name = reel.productId?.name || "No product";

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`m-0 flex min-w-0 flex-col overflow-hidden rounded-lg border bg-surface ${
        isDragging
          ? "relative z-10 border-brand-600 shadow-popover"
          : "border-line shadow-panel"
      }`}
    >
      <video
        src={`${AWS_IMAGE_URL}/${reel.videoUrl}`}
        poster={
          reel.thumbnailUrl
            ? `${AWS_IMAGE_URL}/${reel.thumbnailUrl}`
            : undefined
        }
        aria-label={`Reel for ${name}`}
        className="aspect-[9/16] w-full bg-gray-900 object-cover"
        controls
        preload={reel.thumbnailUrl ? "none" : "metadata"}
      />

      <div className="flex flex-1 items-start gap-2 p-2.5">
        <ImageViewer
          imageUrl={reel.productId?.mainImageUrl}
          alt={name}
          size="size-9"
        />
        <div className="min-w-0 flex-1">
          <p
            className="line-clamp-2 text-xs font-medium text-gray-900"
            title={name}
          >
            {name}
          </p>
          <p className="mt-0.5 text-xs text-gray-500 tabular-nums">
            Order {reel.order}
          </p>
        </div>
      </div>

      <div className="flex items-center border-t border-line px-1 py-1">
        <IconButton
          {...attributes}
          {...listeners}
          label={`Reorder reel ${position}`}
          className="mr-auto cursor-grab touch-none active:cursor-grabbing"
        >
          <FiMove aria-hidden className="size-4" />
        </IconButton>
        <RowActionMenu
          label={`Actions for reel ${position}`}
          groups={[
            [
              {
                key: "edit",
                label: "Edit reel",
                icon: <FiEdit2 />,
                onClick: onEdit,
              },
            ],
            [
              {
                key: "delete",
                label: "Delete reel",
                icon: <FiTrash2 />,
                danger: true,
                onClick: onDelete,
              },
            ],
          ]}
        />
      </div>
    </li>
  );
};

const ReelsPageOverview = () => {
  const dialog = useRecordDialog<SingleReelDetails>();
  const [reels, setReels] = useState<SingleReelDetails[]>([]);
  const [hasChanged, setHasChanged] = useState(false);

  const { api, getKey } = getAdminReelsApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const reorderMutation = useMutation(
    (ids: string[]) => axios.post(`${BASE_URL_ADMIN}/reels/reorder`, { ids }),
    {
      onSuccess: () => {
        toast.success("Reel order updated successfully");
        setHasChanged(false);
        refetch();
      },
      onError: () => toast.error("Failed to update reel order"),
    },
  );

  useEffect(() => {
    if (data?.results) {
      setReels([...data.results].sort((a, b) => a.order - b.order));
      setHasChanged(false);
    }
  }, [data]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id !== over.id) {
      const oldIndex = reels.findIndex((r) => r._id === active.id);
      const newIndex = reels.findIndex((r) => r._id === over.id);
      const newArray = arrayMove(reels, oldIndex, newIndex);
      setReels(newArray);
      setHasChanged(true);
    }
  };

  const handleUpdateOrder = () => {
    const ids = reels.map((r) => r._id);
    reorderMutation.mutate(ids);
  };

  const handleDeleteReel = async (id: string, videoUrl: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/reels/delete/${id}`);
      if (videoUrl) await handleDeleteImageFromAws(videoUrl);
      toast.success("Reel deleted successfully");
      refetch();
    } catch {
      toast.error("Error deleting reel");
    }
  };

  return (
    <div>
      <PageHeader
        title="Reels"
        count={
          isLoading || isError
            ? undefined
            : reels.length
        }
        description={
          reels.length > 1
            ? "Drag a card by its handle to change the order on the website."
            : undefined
        }
        actions={
          <>
            {hasChanged ? (
              <Button
                variant="primary"
                loading={reorderMutation.isLoading}
                onClick={handleUpdateOrder}
              >
                Save order
              </Button>
            ) : null}
            <Button
              variant={hasChanged ? "secondary" : "primary"}
              icon={<FiPlus />}
              onClick={dialog.openNew}
            >
              Add reel
            </Button>
          </>
        }
      />

      {isLoading ? (
        <div role="status" aria-label="Loading" className={GRID}>
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-80 w-full rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <Panel>
          <ErrorState
            message="The reels could not be loaded."
            onRetry={refetch}
          />
        </Panel>
      ) : reels.length ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={reels.map((r) => r._id)}
            strategy={rectSortingStrategy}
          >
            <ul className={GRID}>
              {reels.map((reel, index) => (
                <SortableReel
                  key={reel._id}
                  reel={reel}
                  position={index + 1}
                  onEdit={() => dialog.openEdit(reel)}
                  onDelete={() =>
                    deleteModal("Reel", () =>
                      handleDeleteReel(reel._id, reel.videoUrl),
                    )
                  }
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      ) : (
        <Panel>
          <EmptyState
            icon={<FiFilm />}
            title="No reels yet"
            message="Upload a vertical video and link it to a product."
            action={
              <Button size="sm" onClick={dialog.openNew}>
                Add reel
              </Button>
            }
          />
        </Panel>
      )}

      {dialog.wasOpened ? (
        <AddOrEditReelsModal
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

export default ReelsPageOverview;