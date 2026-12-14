import { AWS_IMAGE_URL } from "@/environment/environment";
import { useState } from "react";
import { FiImage, FiX } from "react-icons/fi";
import Modal from "../Modal/Modal";

/**
 * Thumbnail that opens the full image in a modal. Renders a local placeholder
 * when there is no image, rather than stretching a remote "no image" graphic.
 */
const ImageViewer = ({
  imageUrl,
  size = "size-11",
  alt = "",
}: {
  imageUrl?: string;
  /** Tailwind size classes for the thumbnail box. */
  size?: string;
  alt?: string;
}) => {
  const [isShowImageModalOpen, setIsShowImageModalOpen] =
    useState<boolean>(false);

  return (
    <div className="flex items-center justify-center">
      {imageUrl ? (
        <button
          type="button"
          onClick={() => setIsShowImageModalOpen(true)}
          title="View image"
          className={`${size} shrink-0 cursor-pointer overflow-hidden rounded-lg border border-gray-200 bg-white transition hover:border-[#8a1538]/50 hover:shadow-sm`}
        >
          <img
            src={`${AWS_IMAGE_URL}/${imageUrl}`}
            alt={alt}
            loading="lazy"
            className="size-full object-contain"
          />
        </button>
      ) : (
        <span
          className={`${size} flex shrink-0 items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50 text-gray-300`}
          title="No image"
        >
          <FiImage className="size-4" />
        </span>
      )}

      <Modal
        setShowModal={setIsShowImageModalOpen}
        showModal={isShowImageModalOpen}
      >
        <div className="flex max-h-[88vh] w-[95vw] max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          <header className="flex items-center justify-between border-b border-gray-100 bg-gray-50/80 px-4 py-3">
            <span className="text-sm font-bold text-gray-900">Image</span>
            <button
              type="button"
              onClick={() => setIsShowImageModalOpen(false)}
              aria-label="Close"
              className="flex size-8 cursor-pointer items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-200 hover:text-gray-700"
            >
              <FiX className="size-4" />
            </button>
          </header>
          <div className="flex flex-1 items-center justify-center overflow-auto bg-gray-50 p-4">
            <img
              src={`${AWS_IMAGE_URL}/${imageUrl}`}
              alt={alt}
              className="max-h-[70vh] w-auto max-w-full rounded-lg object-contain"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ImageViewer;
