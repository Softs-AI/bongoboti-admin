import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import { SingleStoreLocation } from "@/services/storeLocationServices";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminFormModal, {
  FormActions,
  FormField,
} from "@/Components/ReusableComponents/AdminFormModal";
import LocalFilePicker from "@/Components/ReusableComponents/LocalFilePicker";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";

import { handleDeleteImageFromAws } from "../utils/deleteImage";
interface Props {
  handleUpdateBanners: () => void;
  handleClose: () => void;
  type: string;
  editData?: SingleStoreLocation;
}

const AddOrEditShopLocationModal = ({
  handleUpdateBanners,
  handleClose,
  type,
  editData,
}: Props) => {
  const [currentFile, setCurrentFile] = useState<any>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [branchName, setBranchName] = useState("");
  const [address, setAddress] = useState<string>();
  const [mapLink, setMapLink] = useState("");

  const handleUploadFilesOnAws = async () => {
    if (currentFile) {
      setIsUploading(true);
      try {
        const data = {
          folderName: "storeLocation",
          filename: currentFile.name,
          extension: "png",
          contentType: currentFile.type,
        };
        const res = await axios.post(
          `${BASE_URL_ADMIN}/aws/upload-others`,
          data
        );

        await fetch(res.data.signed_url, {
          method: "PUT",
          headers: {
            "Content-Type": currentFile.type,
          },
          body: currentFile,
        });
        type === "new"
          ? handleSaveBannerOnDatabase(res.data?.key)
          : handleUpdateBannerOnDatabase(res.data?.key);
      } catch (error) {
        toast.error("Error on file upload");
        setIsUploading(false);
      }
    } else {
      type === "new"
        ? handleSaveBannerOnDatabase(null)
        : handleUpdateBannerOnDatabase(editData?.imageUrl ?? null);
    }
  };

  const handleSaveBannerOnDatabase = async (imageUrl: string | null) => {
    try {
      const data = {
        imageUrl,
        branchName,
        address,
        mapLink,
      };

      await axios.post(`${BASE_URL_ADMIN}/shop-location/add-new`, data);
      setIsUploading(false);
      toast.success("Image uploaded successfully");
      handleUpdateBanners();
      handleClose();
    } catch (error) {
      toast.error("Error on file banner");
      setIsUploading(false);
    }
  };

  const handleUpdateBannerOnDatabase = async (imageUrl: string | null) => {
    try {
      if (
        type === "edit" &&
        imageUrl !== null &&
        editData?.imageUrl !== imageUrl
      ) {
        await handleDeleteImageFromAws(editData?.imageUrl);
      }

      const data = {
        imageUrl,
        branchName,
        address,
        mapLink,
      };

      await axios.patch(
        `${BASE_URL_ADMIN}/shop-location/update/${editData?._id}`,
        data
      );
      setIsUploading(false);
      toast.success("Image uploaded successfully");
      handleUpdateBanners();
      handleClose();
    } catch (error) {
      toast.error("Error on file banner");
      setIsUploading(false);
    }
  };

  useEffect(() => {
    if (type === "edit" && editData) {
      setBranchName(editData?.branchName);
      setMapLink(editData?.mapLink);
      setAddress(editData?.address);
    }
  }, [type, editData]);

  return (
    <AdminFormModal
      title={type === "new" ? "Add store location" : "Update store location"}
      subtitle={type === "edit" ? editData?.branchName : undefined}
      maxWidth="max-w-xl"
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleUploadFilesOnAws}
          isSaving={isUploading}
          disabled={branchName.length === 0 || address?.length === 0}
          saveLabel={type === "new" ? "Save location" : "Update location"}
        />
      }
    >
      <FormField label="Branch name" required>
        <input
          type="text"
          value={branchName}
          className={getFieldClass(false, "px-3")}
          placeholder="e.g. Dhanmondi"
          onChange={(e) => setBranchName(e.target.value)}
        />
      </FormField>
      <FormField label="Address" required>
        <textarea
          value={address}
          className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
          placeholder="Street, area and city"
          onChange={(e) => setAddress(e.target.value)}
        />
      </FormField>
      <FormField label="Map link">
        <input
          type="text"
          value={mapLink}
          className={getFieldClass(false, "px-3")}
          placeholder="https://maps.google.com/…"
          onChange={(e) => setMapLink(e.target.value)}
        />
      </FormField>
      <LocalFilePicker
        label="Photo"
        file={currentFile}
        existingUrl={
          type === "edit" && editData?.imageUrl
            ? `${AWS_IMAGE_URL}/${editData.imageUrl}`
            : undefined
        }
        onChange={setCurrentFile}
        disabled={isUploading}
        previewClass="h-44 w-full"
      />
    </AdminFormModal>
  );
};

export default AddOrEditShopLocationModal;
