import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiX } from "react-icons/fi";
import { FileField, IconButton, Thumb } from "../ui";
import { deleteModal } from "../utils/commonModal";

interface Props {
  images: string[];
  updateImages: (images: string[]) => void;
  folderName: string;
  /** Shape of the pictures. */
  imageClass?: string;
  /** Changes the picked files before they upload, e.g. crops them. */
  prepare?: (files: File[]) => Promise<File[]>;
  /** Lets the form wait, so it can't be saved before the images are attached. */
  onUploadingChange?: (isUploading: boolean) => void;
}

const uploadImage = async (file: File, folderName: string) => {
  const { data } = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, {
    folderName,
    filename: file.name,
    extension: file.name.split(".").pop(),
    contentType: file.type,
  });
  await fetch(data.signed_url, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  return data.key as string;
};

const AddImagesComponent = ({
  images,
  updateImages,
  folderName,
  imageClass = "aspect-square",
  prepare,
  onUploadingChange,
}: Props) => {
  const [isUploading, setIsUploading] = useState(false);

  const setUploading = (value: boolean) => {
    setIsUploading(value);
    onUploadingChange?.(value);
  };

  const handleUpload = async (picked: File[]) => {
    const files = prepare ? await prepare(picked) : picked;
    if (!files.length) return;
    setUploading(true);
    // One after the other, each added to the last list, so none is lost.
    let next = images ?? [];
    for (const file of files) {
      try {
        next = [...next, await uploadImage(file, folderName)];
        updateImages(next);
      } catch {
        toast.error(`${file.name} could not be uploaded`);
      }
    }
    setUploading(false);
  };

  const handleDelete = async (key: string) => {
    try {
      await axios.post(`${BASE_URL_ADMIN}/aws/delete`, { key });
      updateImages(images.filter((image) => image !== key));
      toast.success("Image deleted");
    } catch {
      toast.error("The image could not be deleted");
    }
  };

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-3">
      {images?.map((image, index) => (
        <div key={image} className="relative">
          <Thumb src={image} className={`w-full ${imageClass}`} />
          <IconButton
            label={`Delete image ${index + 1}`}
            tone="danger"
            size="sm"
            disabled={isUploading}
            onClick={() => deleteModal("Image", () => handleDelete(image))}
            className="absolute top-1.5 right-1.5 border border-line bg-surface"
          >
            <FiX aria-hidden className="size-4" />
          </IconButton>
        </div>
      ))}
      <FileField
        aria-label="Gallery images"
        onFiles={handleUpload}
        loading={isUploading}
        previewClass={imageClass}
        prompt="Add images"
      />
    </div>
  );
};

export default AddImagesComponent;
