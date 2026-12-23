import { IconButton } from "@/Components/ui";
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
          aria-label={alt ? `View image of ${alt}` : "View image"}
          className={`${size} shrink-0 overflow-hidden rounded-md border border-line bg-white transition-colors hover:border-gray-400`}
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
          className={`${size} flex shrink-0 items-center justify-center rounded-md border border-line bg-gray-50 text-gray-400`}
          title="No image"
        >
          <FiImage aria-hidden className="size-4" />
        </span>
      )}

      <Modal
        setShowModal={setIsShowImageModalOpen}
        showModal={isShowImageModalOpen}
        dismissible
        label={alt || "Image"}
      >
        <div className="flex max-h-[88dvh] w-[95vw] max-w-2xl flex-col overflow-hidden rounded-2xl bg-white">
          <header className="flex items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-4">
            <span className="truncate text-sm font-semibold text-gray-900">
              {alt || "Image"}
            </span>
            <IconButton
              label="Close"
              onClick={() => setIsShowImageModalOpen(false)}
            >
              <FiX className="size-4" />
            </IconButton>
          </header>
          <div className="flex flex-1 items-center justify-center overflow-auto bg-gray-50 p-4">
            <img
              src={`${AWS_IMAGE_URL}/${imageUrl}`}
              alt={alt}
              className="max-h-[70vh] w-auto max-w-full object-contain"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ImageViewer;
