import {
  FileField,
  FormDialog,
  FormSection,
  SelectField,
  TextField,
} from "@/Components/ui";
import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleCategory,
  SubCategory,
} from "@/services/adminBannerBrandAndXategoryServices";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { toNameSlug, uploadToFolder } from "../ReusableComponents/catalogueForm";
import { RecordDialogProps } from "../ReusableComponents/useRecordDialog";
import { handleDeleteImageFromAws } from "../utils/deleteImage";

interface Props extends RecordDialogProps<SubCategory> {
  categories?: SingleCategory[];
}

const AddOrEditSubCategoryModal = ({
  open,
  onClose,
  onSaved,
  type,
  record,
  categories = [],
}: Props) => {
  const isEdit = type === "edit";
  const [name, setName] = useState(isEdit ? record?.name : "");
  const [pickedCategory, setPickedCategory] = useState<string | undefined>(
    isEdit ? record?.categorySlug : undefined,
  );
  const [image, setImage] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // A new one starts under the first category, once they are loaded.
  const categorySlug =
    pickedCategory ?? (isEdit ? undefined : categories[0]?.slug);

  const save = async (imageUrl: string | null) => {
    const category = categories.find((item) => item.slug === categorySlug);
    const payload = {
      imageUrl,
      name,
      slug: toNameSlug(name),
      category: category?.name,
      categoryId: category?.id,
      categorySlug,
    };
    try {
      if (isEdit) {
        if (imageUrl !== null && record?.imageUrl !== imageUrl)
          await handleDeleteImageFromAws(record?.imageUrl);
        await axios.patch(
          `${BASE_URL_ADMIN}/sub-categories/update/${record?.id}`,
          payload,
        );
        toast.success("Sub category uploaded successfully");
      } else {
        await axios.post(`${BASE_URL_ADMIN}/sub-categories/add-new`, payload);
        toast.success("Image uploaded successfully");
      }
      onSaved();
      onClose();
    } catch {
      toast.error(
        isEdit ? "Error on update sub category" : "Error on file banner",
      );
    }
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      await save(
        image
          ? await uploadToFolder(image, "subCategories")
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
      title={isEdit ? "Edit sub category" : "Add sub category"}
      description={isEdit ? record?.name : undefined}
      submitLabel="Save sub category"
      onSubmit={handleSubmit}
      saving={isSaving}
      submitDisabled={name?.length === 0 || categorySlug?.length === 0}
    >
      <FormSection>
        <SelectField
          label="Parent category"
          required
          placeholder="Select category"
          value={categorySlug ?? ""}
          options={categories.map((category) => ({
            value: category.slug,
            label: category.name,
          }))}
          onChange={(event) => setPickedCategory(event.target.value)}
        />
        <TextField
          label="Sub category name"
          required
          value={name ?? ""}
          placeholder="Enter sub category name"
          onChange={(event) => setName(event.target.value)}
        />
        <FileField
          label="Image"
          value={image}
          savedUrl={
            isEdit && record?.imageUrl
              ? `${AWS_IMAGE_URL}/${record.imageUrl}`
              : undefined
          }
          onChange={setImage}
          disabled={isSaving}
          previewClass="h-40"
        />
      </FormSection>
    </FormDialog>
  );
};

export default AddOrEditSubCategoryModal;
