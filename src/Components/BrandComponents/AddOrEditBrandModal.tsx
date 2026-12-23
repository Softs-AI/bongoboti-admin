import {
  FormColumns,
  FormDialog,
  FormGrid,
  FormSection,
  TextField,
} from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  getAdminSingleBrandDetailsApi,
  SingleBrand,
} from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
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

const EMPTY_BRAND = {
  imageUrl: "",
  banner: "",
  name: "",
  slug: "",
  description: "",
  ...EMPTY_SEO,
};

const AddOrEditBrandModal = ({
  open,
  onClose,
  onSaved,
  type,
  record,
}: RecordDialogProps<SingleBrand>) => {
  const isEdit = type === "edit";
  const [form, setForm] = useState(EMPTY_BRAND);
  const [isSaving, setIsSaving] = useState(false);
  const change = (values: Partial<typeof EMPTY_BRAND>) =>
    setForm((current) => ({ ...current, ...values }));

  const { api, getKey } = getAdminSingleBrandDetailsApi({
    id: record?.slug as string,
  });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: isEdit,
  });

  useEffect(() => {
    const brand = data?.result;
    if (!isEdit || !brand) return;
    setForm({
      imageUrl: brand.imageUrl,
      banner: brand.banner,
      name: brand.name,
      slug: brand.slug,
      description: brand.description,
      metaTitle: brand.metaTitle,
      metaDescription: brand.metaDescription,
      imageAlt: brand.imageAlt,
      keywords: brand.keywords,
    });
  }, [isEdit, data]);

  const handleSubmit = async () => {
    setIsSaving(true);
    const payload = { ...form, brief: "", description: form.description ?? "" };
    try {
      if (isEdit) {
        await axios.patch(
          `${BASE_URL_ADMIN}/brands/update/${record?.id}`,
          payload,
        );
        toast.success("Brand updated successfully");
      } else {
        await axios.post(`${BASE_URL_ADMIN}/brands/add-new`, payload);
        toast.success("Brand created successfully");
      }
      onSaved();
      onClose();
    } catch {
      toast.error("Failed to save the brand");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      size="xl"
      title={isEdit ? "Edit brand" : "Add brand"}
      description={isEdit ? record?.name : undefined}
      submitLabel="Save brand"
      onSubmit={handleSubmit}
      saving={isSaving}
      loading={isEdit && isLoading}
      loadError={isEdit && isError && "The brand could not be loaded."}
      onRetry={refetch}
      submitDisabled={!form.name?.trim()}
    >
      <FormColumns
        aside={
          <FormSection title="Images">
            <AdminImageSelector
              label="Logo"
              newImage={form.imageUrl}
              previousImage={record?.imageUrl}
              setNewImage={(file) =>
                uploadPickedImage(file, (imageUrl) => change({ imageUrl }))
              }
            />
            <AdminImageSelector
              label="Banner"
              newImage={form.banner}
              previousImage={record?.banner}
              setNewImage={(file) =>
                uploadPickedImage(file, (banner) => change({ banner }))
              }
            />
          </FormSection>
        }
      >
        <FormSection title="Brand details">
          <FormGrid>
            <TextField
              label="Brand name"
              required
              value={form.name ?? ""}
              placeholder="Enter brand name"
              onChange={({ target }) =>
                change({
                  name: target.value,
                  ...(!isEdit && target.value
                    ? { slug: toNameSlug(target.value) }
                    : {}),
                })
              }
            />
            <TextField
              label="Slug"
              helper={
                isEdit
                  ? "Used in the website address."
                  : "Used in the website address. Filled in from the name."
              }
              value={form.slug ?? ""}
              placeholder="brand-slug"
              onChange={(event) => change({ slug: event.target.value })}
            />
          </FormGrid>
        </FormSection>
        <FormSection title="Description">
          <CustomTextEditorTwo
            label=""
            placeholder="Write about the brand"
            value={form.description || ""}
            handleChange={(description) => change({ description })}
          />
        </FormSection>
        <FormSection
          title="Search results"
          description="Optional. How the brand appears on Google."
        >
          <SeoFields
            values={form}
            onChange={change}
            imageAltPlaceholder="Describe the brand image"
          />
        </FormSection>
      </FormColumns>
    </FormDialog>
  );
};

export default AddOrEditBrandModal;
