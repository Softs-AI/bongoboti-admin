import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import {
  getAdminReelsApi,
  SingleReelDetails,
} from "@/services/adminReelsServices";
import { useQuery, useMutation } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaRegTrashAlt } from "react-icons/fa";
import { FiEdit } from "react-icons/fi";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import Modal from "../ReusableComponents/Modal/Modal";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import AddOrEditReelsModal from "./AddOrEditReelsModal";

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const ReelsPageOverview = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editReelData, setEditReelData] = useState<SingleReelDetails>();
  const [reels, setReels] = useState<SingleReelDetails[]>([]);
  const [hasChanged, setHasChanged] = useState(false);

  const { api, getKey } = getAdminReelsApi();
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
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
      setReels(data.results.sort((a, b) => a.order - b.order));
      setHasChanged(false);
    }
  }, [data]);

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event: any) => {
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
      videoUrl && (await handleDeleteImageFromAws(videoUrl));
      toast.success("Reel deleted successfully");
      refetch();
    } catch {
      toast.error("Error deleting reel");
    }
  };

  const SortableCard = ({
    reel,
    index,
  }: {
    reel: SingleReelDetails;
    index: number;
  }) => {
    const { attributes, listeners, setNodeRef, transform, transition } =
      useSortable({ id: reel._id });
    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      backgroundColor: index % 2 === 0 ? "#FFFFF0" : "",
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        className="flex flex-col md:flex-row items-start md:items-center gap-4 p-4 bg-white shadow-md rounded-lg mb-2 cursor-grab hover:shadow-lg"
      >
        {/* Drag Handle */}
        <div
          {...listeners}
          {...attributes}
          className="cursor-grab p-2 bg-gray-200 rounded select-none"
        >
          ☰
        </div>

        {/* Reel Video */}
        <video
          src={`${AWS_IMAGE_URL}/${reel.videoUrl}`}
          className="h-48 w-24 rounded object-fit"
          controls
          preload="metadata"
        />

        {/* Thumbnail */}
        <img
          src={`${AWS_IMAGE_URL}/${reel.thumbnailUrl}`}
          alt="Thumbnail"
          className="h-48 w-24 rounded object-fit"
        />

        {/* Product Info */}
        <div className="flex-1 flex flex-col gap-1">
          <p className="font-semibold">
            {reel.productId?.name || "No Product"}
          </p>
          <div className="w-20">
            <ImageViewer imageUrl={reel.productId?.mainImageUrl} />
          </div>
          <p className="text-sm text-gray-500">Order: {reel.order}</p>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <button
            className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-700 flex items-center gap-1"
            onClick={() => {
              setEditReelData(reel);
              setIsEditModalOpen(true);
            }}
          >
            <FiEdit /> Edit
          </button>
          <button
            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-700 flex items-center gap-1"
            onClick={() =>
              deleteModal("Reel", () =>
                handleDeleteReel(reel._id, reel.videoUrl),
              )
            }
          >
            <FaRegTrashAlt /> Delete
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold">Reels</h2>
        <div className="flex gap-2">
          {hasChanged && (
            <button
              onClick={handleUpdateOrder}
              disabled={reorderMutation.isLoading}
              className="bg-green-600 px-6 py-2 text-white rounded hover:bg-green-700"
            >
              {reorderMutation.isLoading ? "Updating..." : "Update Order"}
            </button>
          )}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-primary px-6 py-2 text-white rounded hover:bg-primary-dark"
          >
            Add New Reel
          </button>
        </div>
      </div>

      {!isLoading ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={reels.map((r) => r._id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="flex flex-col">
              {reels.map((reel, idx) => (
                <SortableCard key={reel._id} reel={reel} index={idx} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <SpinnerLoader />
      )}

      {/* Modals */}
      <Modal setShowModal={setIsAddModalOpen} showModal={isAddModalOpen}>
        <AddOrEditReelsModal
          handleUpdateBanners={refetch}
          handleClose={() => setIsAddModalOpen(false)}
          type="new"
        />
      </Modal>
      <Modal setShowModal={setIsEditModalOpen} showModal={isEditModalOpen}>
        <AddOrEditReelsModal
          handleUpdateBanners={refetch}
          handleClose={() => setIsEditModalOpen(false)}
          type="edit"
          editData={editReelData}
        />
      </Modal>
    </div>
  );
};

export default ReelsPageOverview;