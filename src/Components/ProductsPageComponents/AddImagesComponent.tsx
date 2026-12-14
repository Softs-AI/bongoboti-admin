import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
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
    <>
      {isUploading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="flex flex-col items-center gap-4 rounded-xl bg-white p-8 shadow-xl">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-blue-500" />
            <p className="text-lg font-semibold text-gray-700">
              Uploading image...
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-4">
        {images?.map((image) => (
          <div key={image} className="relative h-[150px] w-[150px]">
            <img
              src={`${AWS_IMAGE_URL}/${image}`}
              alt="Uploaded"
              className="h-full w-full rounded-xl object-cover"
            />

            <button
              type="button"
              onClick={() =>
                deleteModal("Review Image", () => handleDeleteImage(image))
              }
              className="absolute right-2 top-2 rounded-full bg-white p-1 shadow-md transition hover:bg-red-100"
            >
              ❌
            </button>
          </div>
        ))}

        {/* Upload Box */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`flex h-[150px] w-[150px] cursor-pointer items-center justify-center rounded-xl border-2 border-dashed transition-all ${
            dragActive
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 bg-gray-50"
          }`}
        >
          <label className="flex cursor-pointer flex-col items-center justify-center text-center">
            <input
              type="file"
              accept="image/*"
              hidden
              multiple
              onChange={(e) => {
                if (e.target.files?.length) {
                  Array.from(e.target.files).forEach((file) =>
                    handleUploadFilesOnAws(file),
                  );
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
        </div>
      </div>
    </>
  );
};

export default AddImagesComponent;