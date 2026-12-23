import {
  FormColumns,
  FormDialog,
  FormGrid,
  FormSection,
  TextField,
} from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { SingleCategory } from "@/services/adminBannerBrandAndXategoryServices";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import AdminImageSelector from "../ReusableComponents/AdminImageSelector";
import {
  EMPTY_SEO,
  toNameSlug,
  uploadPickedImage,
} from "../ReusableComponents/catalogueForm";
import CustomTextEditorTwo from "../ReusableComponents/CustomTextEditorTwo";
import SeoFields from "../ReusableComponents/SeoFields";
import { RecordDialogProps } from "../ReusableComponents/useRecordDialog";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import { productTypeList } from "../utils/filterOptionData";

const EMPTY_TYPE = {
  imageUrl: "",
  banner: "",
  name: "",
  description: "",
  ...EMPTY_SEO,
};

interface Props extends RecordDialogProps<SingleCategory> {
  categoryType: "blog" | "product";
}

const AddOrEditProductTypeModal = ({
  open,
  onClose,
  onSaved,
  type,
  record,
  categoryType,
}: Props) => {
  const isEdit = type === "edit";
  const [form, setForm] = useState(() =>
    isEdit && record
      ? {
          imageUrl: record.imageUrl,
          banner: record.banner,
          name: record.name,
          description: record.description,
          metaTitle: record.metaTitle,
          metaDescription: record.metaDescription,
          imageAlt: record.imageAlt,
          keywords: record.keywords,
        }
      : EMPTY_TYPE,
  );
  // Shown for reference: the saved slug always follows the name.
  const [slug, setSlug] = useState(isEdit ? record?.slug : "");
  const [isSaving, setIsSaving] = useState(false);
  const change = (values: Partial<typeof EMPTY_TYPE>) =>
    setForm((current) => ({ ...current, ...values }));

  const linkedType =
    isEdit && record ? record.productType : productTypeList[0]?.value;

  const handleSubmit = async () => {
    setIsSaving(true);
    const payload = {
      ...form,
      slug: toNameSlug(form.name),
      productType: linkedType,
      productTypeId: productTypeList.find((item) => item.value === linkedType)
        ?.id,
      brief: "",
      description: form.description ?? "",
      categoryType,
    };
    try {
      if (isEdit) {
        if (form.imageUrl !== null && record?.imageUrl !== form.imageUrl)
          await handleDeleteImageFromAws(record?.imageUrl);
        await axios.patch(
          `${BASE_URL_ADMIN}/product-types/update/${record?._id}`,
          payload,
        );
      } else {
        await axios.post(`${BASE_URL_ADMIN}/product-types/add-new`, payload);
      }
      toast.success("Image uploaded successfully");
      onSaved();
      onClose();
    } catch {
      toast.error("Error on file banner");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      size="xl"
      title={isEdit ? "Edit product type" : "Add product type"}
      description={isEdit ? record?.name : undefined}
      submitLabel="Save product type"
      onSubmit={handleSubmit}
      saving={isSaving}
      submitDisabled={form.name?.length === 0 || linkedType?.length === 0}
    >
      <FormColumns
        aside={
          <FormSection title="Image">
            <AdminImageSelector
              label="Logo (250 × 250)"
              newImage={form.imageUrl}
              previousImage={record?.imageUrl}
              setNewImage={(file) =>
                uploadPickedImage(file, (imageUrl) => change({ imageUrl }))
              }
            />
          </FormSection>
        }
      >
        <FormSection title="Product type details">
          <FormGrid>
            <TextField
              label="Product type name"
              required
              value={form.name ?? ""}
              placeholder="Enter product type name"
              onChange={({ target }) => {
                change({ name: target.value });
                if (!isEdit && target.value) setSlug(toNameSlug(target.value));
              }}
            />
            <TextField
              label="Slug"
              helper="Used in the website address. Filled in from the name."
              value={slug ?? ""}
              placeholder="product-type-slug"
              onChange={(event) => setSlug(event.target.value)}
            />
          </FormGrid>
        </FormSection>
        <FormSection title="Description">
          <CustomTextEditorTwo
            label=""
            placeholder="Write about the product type"
            value={form.description || ""}
            handleChange={(description) => change({ description })}
          />
        </FormSection>
        <FormSection
          title="Search results"
          description="Optional. How the product type appears on Google."
        >
          <SeoFields
            values={form}
            onChange={change}
            imageAltPlaceholder="Describe the product type image"
          />
        </FormSection>
      </FormColumns>
    </FormDialog>
  );
};

export default AddOrEditProductTypeModal;
