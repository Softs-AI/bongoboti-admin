import {
  FormColumns,
  FormDialog,
  FormGrid,
  FormSection,
  SelectField,
  TextField,
} from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  getAdminSingleCategoryDetailsApi,
  SingleCategory,
} from "@/services/adminBannerBrandAndXategoryServices";
import { getAdminProductTypesApi } from "@/services/adminProductTypeServices";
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
import { handleDeleteImageFromAws } from "../utils/deleteImage";

const EMPTY_CATEGORY = {
  imageUrl: "",
  banner: "",
  name: "",
  description: "",
  ...EMPTY_SEO,
};

interface Props extends RecordDialogProps<SingleCategory> {
  categoryType: "blog" | "product";
}

const AddOrEditCategoryModal = ({
  open,
  onClose,
  onSaved,
  type,
  record,
  categoryType,
}: Props) => {
  const isEdit = type === "edit";
  const [form, setForm] = useState(EMPTY_CATEGORY);
  // Shown for reference: the saved slug always follows the name.
  const [slug, setSlug] = useState("");
  const [productType, setProductType] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const change = (values: Partial<typeof EMPTY_CATEGORY>) =>
    setForm((current) => ({ ...current, ...values }));

  const { api, getKey } = getAdminSingleCategoryDetailsApi({
    id: record?.slug as string,
  });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: isEdit,
  });

  const { api: productTypesApi, getKey: getProductTypesKey } =
    getAdminProductTypesApi({ categoryType: "product" });
  const { data: productTypes } = useQuery(
    getProductTypesKey(),
    productTypesApi,
    { refetchOnWindowFocus: false },
  );

  useEffect(() => {
    const category = data?.result;
    if (!isEdit || !category) return;
    setForm({
      imageUrl: category.imageUrl,
      banner: category.banner,
      name: category.name,
      description: category.description,
      metaTitle: category.metaTitle,
      metaDescription: category.metaDescription,
      imageAlt: category.imageAlt,
      keywords: category.keywords,
    });
    setSlug(category.slug);
    setProductType({ id: category.productTypeId, name: category.productType });
  }, [isEdit, data]);

  const handleSubmit = async () => {
    setIsSaving(true);
    const payload = {
      ...form,
      slug: toNameSlug(form.name),
      productType: productType?.name,
      productTypeId: productType?.id,
      brief: "",
      description: form.description ?? "",
      categoryType,
    };
    try {
      if (isEdit) {
        if (form.imageUrl !== null && record?.imageUrl !== form.imageUrl)
          await handleDeleteImageFromAws(record?.imageUrl);
        await axios.patch(
          `${BASE_URL_ADMIN}/categories/update/${record?.id}`,
          payload,
        );
      } else {
        await axios.post(`${BASE_URL_ADMIN}/categories/add-new`, payload);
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
      title={isEdit ? "Edit category" : "Add category"}
      description={isEdit ? record?.name : undefined}
      submitLabel="Save category"
      onSubmit={handleSubmit}
      saving={isSaving}
      loading={isEdit && isLoading}
      loadError={isEdit && isError && "The category could not be loaded."}
      onRetry={refetch}
      submitDisabled={
        form.name?.length === 0 || productType?.name?.length === 0
      }
    >
      <FormColumns
        aside={
          <FormSection title="Images">
            <AdminImageSelector
              label="Logo (50 × 50)"
              newImage={form.imageUrl}
              previousImage={record?.imageUrl}
              setNewImage={(file) =>
                uploadPickedImage(file, (imageUrl) => change({ imageUrl }))
              }
            />
            <AdminImageSelector
              label="Banner (1980 × 200)"
              newImage={form.banner}
              previousImage={record?.banner}
              setNewImage={(file) =>
                uploadPickedImage(file, (banner) => change({ banner }))
              }
            />
          </FormSection>
        }
      >
        <FormSection title="Category details">
          <FormGrid>
            <TextField
              label="Category name"
              required
              value={form.name ?? ""}
              placeholder="Enter category name"
              onChange={({ target }) => {
                change({ name: target.value });
                if (!isEdit && target.value)
                  setSlug(toNameSlug(target.value) ?? "");
              }}
            />
            <TextField
              label="Slug"
              helper="Used in the website address. Filled in from the name."
              value={slug ?? ""}
              placeholder="category-slug"
              onChange={(event) => setSlug(event.target.value)}
            />
            <SelectField
              label="Product type"
              required
              className="sm:col-span-full"
              placeholder="Select product type"
              value={productType?.id ?? ""}
              options={(productTypes?.results ?? []).map((item) => ({
                value: item._id,
                label: item.name,
              }))}
              onChange={({ target }) => {
                const selected = productTypes?.results.find(
                  (item) => item._id === target.value,
                );
                if (selected)
                  setProductType({ id: selected._id, name: selected.slug });
              }}
            />
          </FormGrid>
        </FormSection>
        <FormSection title="Description">
          <CustomTextEditorTwo
            label=""
            placeholder="Write about the category"
            value={form.description || ""}
            handleChange={(description) => change({ description })}
          />
        </FormSection>
        <FormSection
          title="Search results"
          description="Optional. How the category appears on Google."
        >
          <SeoFields
            values={form}
            onChange={change}
            imageAltPlaceholder="Describe the category image"
          />
        </FormSection>
      </FormColumns>
    </FormDialog>
  );
};

export default AddOrEditCategoryModal;
