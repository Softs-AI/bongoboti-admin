import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiUploadCloud, FiX } from "react-icons/fi";
import { deleteModal } from "../utils/commonModal";

interface Props {
  images: string[];
  updateImages: (images: string[]) => void;
  folderName: string;
}

const AddImagesComponent = ({ images, updateImages, folderName }: Props) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleUploadFilesOnAws = async (file: File) => {
    if (!file) return;

    setIsUploading(true);
    try {
      const data = {
        folderName: folderName ?? "reviewImages",
        filename: file.name,
        extension: file.name.split(".").pop(),
        contentType: file.type,
      };

      const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, data);

      await fetch(res.data.signed_url, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      updateImages(images?.length ? [...images, res.data.key] : [res.data.key]);
    } catch (error) {
      toast.error("Error on file upload");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteImage = async (key: string) => {
    try {
      await axios.post(`${BASE_URL_ADMIN}/aws/delete`, { key });

      const filtered = images.filter((img) => img !== key);
      updateImages(filtered);

      toast.success("Image deleted successfully");
    } catch (error) {
      toast.error("Error on image delete");
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);

    if (e.dataTransfer.files?.length) {
      Array.from(e.dataTransfer.files).forEach((file) =>
        handleUploadFilesOnAws(file),
      );
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
  };

  return (
    <div className="flex flex-wrap gap-3">
      {/* Blocks the form so it can't be saved before the image is attached. */}
      {isUploading ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50">
          <p
            role="status"
            className="rounded-2xl bg-white px-6 py-4 text-sm font-medium text-gray-900 shadow-dialog"
          >
            Uploading image...
          </p>
        </div>
      ) : null}
      {images?.map((image, index) => (
        <div key={image} className="relative size-28">
          <img
            src={`${AWS_IMAGE_URL}/${image}`}
            alt={`Uploaded image ${index + 1}`}
            className="size-full rounded-md border border-line bg-gray-50 object-cover"
          />
          <button
            type="button"
            aria-label={`Delete image ${index + 1}`}
            onClick={() =>
              deleteModal("Review Image", () => handleDeleteImage(image))
            }
            className="absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-md border border-line bg-white text-gray-600 hover:text-red-700"
          >
            <FiX aria-hidden className="size-4" />
          </button>
        </div>
      ))}

      {/* Upload box */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`size-28 rounded-md border border-dashed transition-colors focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-600/15 ${
          dragActive
            ? "border-brand-600 bg-brand-50"
            : "border-gray-300 hover:border-gray-400"
        }`}
      >
        <label className="flex size-full cursor-pointer flex-col items-center justify-center gap-1.5 px-2 text-center text-xs text-gray-500">
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            multiple
            disabled={isUploading}
            onChange={(e) => {
              if (e.target.files?.length) {
                Array.from(e.target.files).forEach((file) =>
                  handleUploadFilesOnAws(file),
                );
              }
            }}
          />
          <FiUploadCloud aria-hidden className="size-5 text-gray-400" />
          Drop images or browse
        </label>
      </div>
    </div>
  );
};

export default AddImagesComponent;
