import { Dialog } from "@/Components/ui";
import { AWS_IMAGE_URL } from "@/environment/environment";
import { useState } from "react";
import { FiImage } from "react-icons/fi";

/**
 * Thumbnail that opens the full image in a dialog. Renders a local placeholder
 * when there is no image or it fails to load, rather than stretching a remote "no image" graphic.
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
  const [isOpen, setIsOpen] = useState(false);
  const [failedUrl, setFailedUrl] = useState("");

  if (!imageUrl || imageUrl === failedUrl)
    return (
      <span
        className={`${size} flex shrink-0 items-center justify-center rounded-sm border border-line bg-gray-50 text-gray-400`}
        title={imageUrl ? "Image not found" : "No image"}
      >
        <FiImage aria-hidden className="size-4" />
      </span>
    );

  const src = `${AWS_IMAGE_URL}/${imageUrl}`;
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        title="View image"
        aria-label={alt ? `View image of ${alt}` : "View image"}
        className={`${size} block shrink-0 overflow-hidden rounded-sm border border-line bg-surface transition-colors duration-150 hover:border-gray-400`}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailedUrl(imageUrl)}
          className="size-full object-contain"
        />
      </button>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={alt || "Image"}
        size="lg"
        flush
      >
        <div className="flex min-h-48 items-center justify-center bg-gray-50 p-4">
          <img
            src={src}
            alt={alt}
            className="max-h-[70dvh] w-auto max-w-full object-contain"
          />
        </div>
      </Dialog>
    </>
  );
};

export default ImageViewer;
