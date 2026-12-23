import {
  FormColumns,
  FormDialog,
  FormGrid,
  FormSection,
  TextAreaField,
  TextField,
} from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { SingleBrand } from "@/services/adminBannerBrandAndXategoryServices";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminImageSelector from "./AdminImageSelector";
import { toNameSlug, uploadToFolder } from "./catalogueForm";
import CustomTextEditorTwo from "./CustomTextEditorTwo";
import SeoFields from "./SeoFields";
import { RecordDialogProps } from "./useRecordDialog";

export interface TaxonomyFormConfig {
  /** "Occasion" / "Fabric" */
  singular: string;
  /** API path segment: "occasions" / "fabrics" */
  apiPath: string;
  /** S3 folder for the image */
  folderName: string;
  namePlaceholder: string;
  briefPlaceholder: string;
}

interface Props extends RecordDialogProps<SingleBrand> {
  config: TaxonomyFormConfig;
}

const EMPTY_FORM = {
  imageUrl: "",
  name: "",
  brief: "",
  description: "",
  metaTitle: "",
  metaDescription: "",
  keywords: "",
};

/** Add/edit dialog for occasions and fabrics; only labels and API path differ. */
const TaxonomyFormModal = ({
  config,
  open,
  onClose,
  onSaved,
  type,
  record,
}: Props) => {
  const { apiPath, singular, folderName } = config;
  const isEdit = type === "edit";
  const lower = singular.toLowerCase();
  const recordId = isEdit ? record?.id : undefined;

  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<"loading" | "error" | "ready">(
    recordId ? "loading" : "ready",
  );
  const change = (values: Partial<typeof EMPTY_FORM>) =>
    setForm((current) => ({ ...current, ...values }));

  const load = useCallback(async () => {
    if (!recordId) return;
    setStatus("loading");
    try {
      const res = await axios.get(
        `${BASE_URL_ADMIN}/${apiPath}/get-single/${recordId}`,
      );
      const data = res.data?.result;
      setForm({
        imageUrl: data?.imageUrl ?? "",
        name: data?.name ?? "",
        brief: data?.brief ?? "",
        description: data?.description ?? "",
        metaTitle: data?.metaTitle ?? "",
        metaDescription: data?.metaDescription ?? "",
        keywords: data?.keywords ?? "",
      });
      setStatus("ready");
    } catch {
      toast.error(`Failed to load ${lower} data`);
      setStatus("error");
    }
  }, [recordId, apiPath, lower]);

  useEffect(() => {
    load();
  }, [load]);

  const handleImage = async (file: File | null) => {
    if (!file?.name) {
      toast.error("Invalid file");
      return;
    }
    try {
      change({ imageUrl: await uploadToFolder(file, folderName) });
      toast.success("Image uploaded");
    } catch {
      toast.error("Error uploading image");
    }
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    const payload = {
      ...form,
      imageUrl: form.imageUrl || null,
      slug: toNameSlug(form.name),
    };
    try {
      if (isEdit) {
        await axios.patch(
          `${BASE_URL_ADMIN}/${apiPath}/update/${record?.id}`,
          payload,
        );
        toast.success(`${singular} updated successfully`);
      } else {
        await axios.post(`${BASE_URL_ADMIN}/${apiPath}/add-new`, payload);
        toast.success(`${singular} added successfully`);
      }
      onSaved();
      onClose();
    } catch {
      toast.error(`Failed to save the ${lower}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      size="xl"
      title={isEdit ? `Edit ${lower}` : `Add ${lower}`}
      description={isEdit ? record?.name : undefined}
      submitLabel={`Save ${lower}`}
      onSubmit={handleSubmit}
      saving={isSaving}
      loading={status === "loading"}
      loadError={status === "error" && `The ${lower} could not be loaded.`}
      onRetry={load}
      submitDisabled={!form.name.trim()}
    >
      <FormColumns
        aside={
          <FormSection title="Image">
            <AdminImageSelector
              label="Image"
              newImage={form.imageUrl}
              previousImage={isEdit ? form.imageUrl : ""}
              setNewImage={handleImage}
            />
          </FormSection>
        }
      >
        <FormSection title={`${singular} details`}>
          <FormGrid cols={1}>
            <TextField
              label={`${singular} name`}
              required
              helper={
                form.name
                  ? `Website address: ${toNameSlug(form.name)}`
                  : undefined
              }
              value={form.name}
              placeholder={config.namePlaceholder}
              onChange={(event) => change({ name: event.target.value })}
            />
            <TextAreaField
              label="Brief"
              helper="A short summary shown at the top of its page."
              value={form.brief}
              placeholder={config.briefPlaceholder}
              onChange={(event) => change({ brief: event.target.value })}
            />
          </FormGrid>
        </FormSection>
        <FormSection title="Description">
          <CustomTextEditorTwo
            label=""
            placeholder={`Write about the ${lower}`}
            value={form.description}
            handleChange={(description) => change({ description })}
          />
        </FormSection>
        <FormSection
          title="Search results"
          description={`Optional. How the ${lower} appears on Google.`}
        >
          <SeoFields
            values={form}
            onChange={change}
            withImageAlt={false}
            keywordsPlaceholder="wedding, eid, puja"
          />
        </FormSection>
      </FormColumns>
    </FormDialog>
  );
};

export default TaxonomyFormModal;
