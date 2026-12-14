import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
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
        <label className="mb-1.5 block text-xs font-semibold text-gray-700">
          {label}
        </label>
      ) : null}

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative flex aspect-square w-full cursor-pointer items-center justify-center rounded-xl border-2 border-dashed transition-all duration-300 ${
          dragActive
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 bg-gray-50"
        }`}
      >
        {previewSrc && !isImageDeleted ? (
          <>
            <img
              src={previewSrc}
              alt="Preview"
              className="h-full w-full rounded-xl object-cover"
            />

            <button
              type="button"
              onClick={() => deleteModal("Image", handleDeleteImage)}
              className="absolute right-2 top-2 rounded-full bg-white p-1 shadow-md transition hover:bg-red-100"
            >
              ❌
            </button>
          </>
        ) : (
          <label className="flex cursor-pointer flex-col items-center justify-center text-center">
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  handleFile(e.target.files[0]);
                }
              }}
            />
            <span className="text-3xl">📁</span>
            <span className="mt-2 text-xs text-gray-500">
              Drag & Drop
              <br />
              or Click to Upload
            </span>
          </label>
        )}
      </div>
    </div>
  );
};

export default AdminImageSelector;