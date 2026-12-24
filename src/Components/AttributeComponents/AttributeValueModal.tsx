import {
  FormColumns,
  FormDialog,
  FormGrid,
  FormSection,
  TextAreaField,
  TextField,
} from "@/Components/ui";
import {
  Attribute,
  ATTRIBUTES_URL,
  AttributeValue,
  errorMessage,
} from "@/services/attributeServices";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import AdminImageSelector from "../ReusableComponents/AdminImageSelector";
import { uploadToFolder } from "../ReusableComponents/catalogueForm";
import CustomTextEditorTwo from "../ReusableComponents/CustomTextEditorTwo";
import SeoFields from "../ReusableComponents/SeoFields";

interface Props {
  attribute: Attribute;
  /** Absent when adding. */
  value?: AttributeValue;
  onClose: () => void;
  onSaved: () => void;
}

const AttributeValueModal = ({ attribute, value, onClose, onSaved }: Props) => {
  const [form, setForm] = useState({
    name: value?.name ?? "",
    imageUrl: value?.imageUrl ?? "",
    brief: value?.brief ?? "",
    description: value?.description ?? "",
    metaTitle: value?.metaTitle ?? "",
    metaDescription: value?.metaDescription ?? "",
    keywords: value?.keywords ?? "",
    sortOrder: String(value?.sortOrder ?? 0),
  });
  const [isSaving, setIsSaving] = useState(false);
  const change = (values: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...values }));

  const handleImage = async (file: File | null) => {
    if (!file?.name) return;
    try {
      change({ imageUrl: await uploadToFolder(file, "attributes") });
    } catch {
      toast.error("Error uploading image");
    }
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    const url = `${ATTRIBUTES_URL}/${attribute._id}/values`;
    const body = { ...form, sortOrder: Number(form.sortOrder) || 0 };
    try {
      if (value) await axios.patch(`${url}/${value._id}`, body);
      else await axios.post(url, body);
      toast.success("Value saved");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(errorMessage(error, "Failed to save the value"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormDialog
      open
      onClose={onClose}
      size="xl"
      title={value ? "Edit value" : "Add value"}
      description={attribute.name}
      submitLabel="Save value"
      onSubmit={handleSubmit}
      saving={isSaving}
      submitDisabled={!form.name.trim()}
    >
      <FormColumns
        aside={
          <FormSection title="Image">
            <AdminImageSelector
              label="Image"
              newImage={form.imageUrl}
              previousImage={value ? form.imageUrl : ""}
              setNewImage={handleImage}
            />
          </FormSection>
        }
      >
        <FormSection title="Value">
          <FormGrid cols={1}>
            <TextField
              label="Name"
              required
              value={form.name}
              onChange={(event) => change({ name: event.target.value })}
            />
            <TextAreaField
              label="Brief"
              helper="A short summary shown at the top of its page."
              value={form.brief}
              onChange={(event) => change({ brief: event.target.value })}
            />
            <TextField
              label="Position"
              type="number"
              helper="Lower numbers are listed first."
              value={form.sortOrder}
              onChange={(event) => change({ sortOrder: event.target.value })}
            />
          </FormGrid>
        </FormSection>
        <FormSection title="Description">
          <CustomTextEditorTwo
            label=""
            placeholder="Text shown on this value's page"
            value={form.description}
            handleChange={(description) => change({ description })}
          />
        </FormSection>
        <FormSection
          title="Search results"
          description="Optional. How this value's page appears on Google."
        >
          <SeoFields values={form} onChange={change} withImageAlt={false} />
        </FormSection>
      </FormColumns>
    </FormDialog>
  );
};

export default AttributeValueModal;
