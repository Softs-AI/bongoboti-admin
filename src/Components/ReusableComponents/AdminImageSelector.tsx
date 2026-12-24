import { FileField } from "@/Components/ui";
import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { deleteModal } from "../utils/commonModal";

interface Props {
  label: string;
  /** Key or file the caller holds after an upload. */
  newImage?: File | string | null;
  /** Key of the image already saved. */
  previousImage?: string | null;
  /** Gets the picked file to upload, or null once the image is deleted. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- callers pass handlers typed for a file or a key
  setNewImage: (file: any) => void;
  /** Changes the picked file first, e.g. crops it; undefined drops the pick. */
  prepare?: (file: File) => Promise<File | undefined>;
  handleUpdateImage?: (key: string) => void;
  required?: boolean;
  error?: string | false;
  /** Blocks the field while the caller uploads. */
  loading?: boolean;
  className?: string;
  /** Shape of the box; square unless the picture is wide. */
  previewClass?: string;
  fit?: "contain" | "cover";
}

/**
 * Image the caller uploads as soon as it is picked. "Remove" deletes the stored
 * file straight away, so it asks first.
 */
const AdminImageSelector = ({
  label,
  newImage,
  previousImage,
  setNewImage,
  prepare,
  handleUpdateImage,
  required,
  error,
  loading,
  className = "w-full max-w-40",
  previewClass = "aspect-square",
  fit = "cover",
}: Props) => {
  const [image, setImage] = useState<File | null>(null);
  const [isDeleted, setIsDeleted] = useState(false);

  useEffect(() => {
    setIsDeleted(false);
  }, [newImage, previousImage]);

  const handleDelete = async () => {
    try {
      await axios.post(`${BASE_URL_ADMIN}/aws/delete`, {
        key: newImage ? newImage : previousImage,
      });
      if (!newImage && handleUpdateImage && previousImage)
        handleUpdateImage(previousImage);

      setImage(null);
      setNewImage(null);
      setIsDeleted(true);
      toast.success("Image deleted successfully");
    } catch {
      toast.error("Error deleting image");
    }
  };

  const savedUrl = previousImage ? `${AWS_IMAGE_URL}/${previousImage}` : null;

  return (
    <FileField
      label={label || undefined}
      aria-label={label || "Image"}
      value={isDeleted ? null : (image ?? savedUrl)}
      previewClass={previewClass}
      fit={fit}
      className={className}
      required={required}
      error={error}
      loading={loading}
      onChange={async (picked) => {
        if (!picked) {
          deleteModal("Image", handleDelete);
          return;
        }
        const file = prepare ? await prepare(picked) : picked;
        if (!file) return;
        setIsDeleted(false);
        setImage(file);
        setNewImage(file);
      }}
    />
  );
};

export default AdminImageSelector;
