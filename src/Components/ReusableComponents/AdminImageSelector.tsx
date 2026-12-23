import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiTrash2, FiUpload } from "react-icons/fi";
import { deleteModal } from "../utils/commonModal";

interface Props {
  label: string;
  newImage: any;
  previousImage: string;
  setNewImage: (e: any) => void;
  handleUpdateImage?: (key: string) => void;
}

const AdminImageSelector = ({
  label,
  newImage,
  previousImage,
  setNewImage,
  handleUpdateImage,
}: Props) => {
  const [image, setImage] = useState<any>();
  const [isImageDeleted, setIsImageDeleted] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState(false);

  const handleDeleteImage = async () => {
    try {
      const keyToDelete = newImage ? newImage : previousImage;

      await axios.post(`${BASE_URL_ADMIN}/aws/delete`, {
        key: keyToDelete,
      });

      if (!newImage && handleUpdateImage) {
        handleUpdateImage(previousImage);
      }

      setImage(null);
      setNewImage(null);
      setIsImageDeleted(true);
      toast.success("Image deleted successfully");
    } catch (error) {
      toast.error("Error deleting image");
    }
  };

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image");
      return;
    }
    setNewImage(file);
    setImage(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  useEffect(() => {
    setIsImageDeleted(false);
  }, [newImage, previousImage]);

  const previewSrc = image
    ? URL.createObjectURL(image)
    : previousImage
      ? `${AWS_IMAGE_URL}/${previousImage}`
      : null;

  return (
    <div className="w-full max-w-[160px] min-w-0">
      {label ? (
        <span className="mb-1.5 block text-xs font-medium text-gray-700">
          {label}
        </span>
      ) : null}

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative aspect-square w-full overflow-hidden rounded-md border transition-colors ${
          dragActive
            ? "border-brand-600 bg-brand-50"
            : previewSrc && !isImageDeleted
              ? "border-line bg-white"
              : "border-dashed border-gray-300 bg-gray-50 focus-within:border-brand-600 hover:border-gray-400"
        }`}
      >
        {previewSrc && !isImageDeleted ? (
          <>
            <img
              src={previewSrc}
              alt={label ? `${label} preview` : "Preview"}
              className="size-full object-cover"
            />
            <button
              type="button"
              aria-label="Delete image"
              title="Delete image"
              onClick={() => deleteModal("Image", handleDeleteImage)}
              className="absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-md border border-line bg-white text-gray-600 transition-colors hover:bg-red-50 hover:text-red-700"
            >
              <FiTrash2 aria-hidden className="size-3.5" />
            </button>
          </>
        ) : (
          <label className="flex size-full cursor-pointer flex-col items-center justify-center px-2 text-center">
            <input
              type="file"
              accept="image/*"
              aria-label={label ? `Upload ${label}` : "Upload image"}
              className="sr-only"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  handleFile(e.target.files[0]);
                }
              }}
            />
            <FiUpload aria-hidden className="size-4 text-gray-400" />
            <span className="mt-2 text-xs font-medium text-gray-700">
              Upload image
            </span>
            <span className="text-xs text-gray-500">or drop it here</span>
          </label>
        )}
      </div>
    </div>
  );
};

export default AdminImageSelector;
