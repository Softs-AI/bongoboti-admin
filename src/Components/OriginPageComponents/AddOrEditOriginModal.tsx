import { FormDialog, FormGrid, FormSection, TextField } from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { SingleOrigin } from "@/services/adminBannerBrandAndXategoryServices";
import { getApiErrorMessage } from "@/utils/apiError";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import SeoFields, { SeoValues } from "../ReusableComponents/SeoFields";
import { RecordDialogProps } from "../ReusableComponents/useRecordDialog";

const generateSlug = (value: string) =>
  value
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

const AddOrEditOriginModal = ({
  open,
  onClose,
  onSaved,
  type,
  record,
}: RecordDialogProps<SingleOrigin & SeoValues>) => {
  const isEdit = type === "edit";
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    name: record?.name || "",
    title: record?.title || "",
    slug: record?.slug || "",
    metaTitle: record?.metaTitle || "",
    metaDescription: record?.metaDescription || "",
    keywords: record?.keywords || "",
    imageAlt: record?.imageAlt || "",
  });
  const change = (values: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...values }));

  const handleSubmit = async () => {
    if (!form.name) return;
    setIsSaving(true);
    const payload = { ...form, slug: form.slug || generateSlug(form.name) };
    try {
      if (isEdit) {
        await axios.patch(
          `${BASE_URL_ADMIN}/origin/update/${record?._id}`,
          payload,
        );
        toast.success("Region updated successfully");
      } else {
        await axios.post(`${BASE_URL_ADMIN}/origin/add-new`, payload);
        toast.success("Region added successfully");
      }
      onSaved();
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Something went wrong"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      size="lg"
      title={isEdit ? "Edit region" : "Add region"}
      description={isEdit ? record?.name : undefined}
      submitLabel="Save region"
      onSubmit={handleSubmit}
      saving={isSaving}
      submitDisabled={!form.name}
    >
      <FormSection title="Region details">
        <FormGrid>
          <TextField
            label="Region or weave name"
            required
            value={form.name}
            placeholder="e.g. Dhakai"
            onChange={({ target }) =>
              change({
                name: target.value,
                ...(isEdit ? {} : { slug: generateSlug(target.value) }),
              })
            }
          />
          <TextField
            label="Slug"
            helper="Must be unique."
            value={form.slug}
            placeholder="dhakai"
            onChange={(event) =>
              change({ slug: generateSlug(event.target.value) })
            }
          />
          <TextField
            label="Title (optional)"
            className="sm:col-span-full"
            value={form.title}
            placeholder="Enter title"
            onChange={(event) => change({ title: event.target.value })}
          />
        </FormGrid>
      </FormSection>
      <FormSection
        title="Search results"
        description="Optional. How the region appears on Google."
      >
        <SeoFields values={form} onChange={change} />
      </FormSection>
    </FormDialog>
  );
};

export default AddOrEditOriginModal;
