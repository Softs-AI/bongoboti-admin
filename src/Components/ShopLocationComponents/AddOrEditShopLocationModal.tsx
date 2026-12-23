import {
  FileField,
  FormDialog,
  FormSection,
  TextAreaField,
  TextField,
} from "@/Components/ui";
import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import { SingleStoreLocation } from "@/services/storeLocationServices";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { uploadToFolder } from "../ReusableComponents/catalogueForm";
import { RecordDialogProps } from "../ReusableComponents/useRecordDialog";
import { handleDeleteImageFromAws } from "../utils/deleteImage";

const AddOrEditShopLocationModal = ({
  open,
  onClose,
  onSaved,
  type,
  record,
}: RecordDialogProps<SingleStoreLocation>) => {
  const isEdit = type === "edit";
  const [branchName, setBranchName] = useState(isEdit ? record?.branchName : "");
  const [address, setAddress] = useState(record?.address);
  const [mapLink, setMapLink] = useState(isEdit ? record?.mapLink : "");
  const [photo, setPhoto] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const save = async (imageUrl: string | null) => {
    const payload = { imageUrl, branchName, address, mapLink };
    try {
      if (isEdit) {
        if (imageUrl !== null && record?.imageUrl !== imageUrl)
          await handleDeleteImageFromAws(record?.imageUrl);
        await axios.patch(
          `${BASE_URL_ADMIN}/shop-location/update/${record?._id}`,
          payload,
        );
      } else {
        await axios.post(`${BASE_URL_ADMIN}/shop-location/add-new`, payload);
      }
      toast.success("Image uploaded successfully");
      onSaved();
      onClose();
    } catch {
      toast.error("Error on file banner");
    }
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      await save(
        photo
          ? await uploadToFolder(photo, "storeLocation")
          : isEdit
            ? (record?.imageUrl ?? null)
            : null,
      );
    } catch {
      toast.error("Error on file upload");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit store location" : "Add store location"}
      description={isEdit ? record?.branchName : undefined}
      submitLabel="Save location"
      onSubmit={handleSubmit}
      saving={isSaving}
      submitDisabled={branchName?.length === 0 || address?.length === 0}
    >
      <FormSection>
        <TextField
          label="Branch name"
          required
          value={branchName ?? ""}
          placeholder="e.g. Dhanmondi"
          onChange={(event) => setBranchName(event.target.value)}
        />
        <TextAreaField
          label="Address"
          required
          value={address ?? ""}
          placeholder="Street, area and city"
          onChange={(event) => setAddress(event.target.value)}
        />
        <TextField
          label="Map link"
          value={mapLink ?? ""}
          placeholder="https://maps.google.com/…"
          onChange={(event) => setMapLink(event.target.value)}
        />
        <FileField
          label="Photo"
          value={photo}
          savedUrl={
            isEdit && record?.imageUrl
              ? `${AWS_IMAGE_URL}/${record.imageUrl}`
              : undefined
          }
          onChange={setPhoto}
          disabled={isSaving}
          previewClass="h-44"
        />
      </FormSection>
    </FormDialog>
  );
};

export default AddOrEditShopLocationModal;
