"use client";

import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminFormModal, {
  FormActions,
  FormField,
  FormSection,
} from "@/Components/ReusableComponents/AdminFormModal";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";

interface Props {
  handleUpdateBanners: () => void;
  handleClose: () => void;
  type: string; // 'new' or 'edit'
  editData?: any;
}

const AddOrEditOriginModal = ({
  handleUpdateBanners,
  handleClose,
  type,
  editData,
}: Props) => {
  const [isUploading, setIsUploading] = useState(false);

  // Fields
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [keywords, setKeywords] = useState("");
  const [imageAlt, setImageAlt] = useState("");

  // 🔥 Slug generator
  const generateSlug = (value: string) =>
    value
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");

  const handleSave = async () => {
    if (!name) return;
    setIsUploading(true);

    const data = {
      name,
      title,
      slug: slug || generateSlug(name),
      metaTitle,
      metaDescription,
      keywords,
      imageAlt,
    };

    try {
      if (type === "new") {
        await axios.post(`${BASE_URL_ADMIN}/origin/add-new`, data);
        toast.success("Region added successfully");
      } else {
        await axios.patch(
          `${BASE_URL_ADMIN}/origin/update/${editData?._id}`,
          data,
        );
        toast.success("Region updated successfully");
      }

      handleUpdateBanners();
      handleClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    if (type === "edit" && editData) {
      setName(editData.name || "");
      setTitle(editData.title || "");
      setSlug(editData.slug || "");
      setMetaTitle(editData.metaTitle || "");
      setMetaDescription(editData.metaDescription || "");
      setKeywords(editData.keywords || "");
      setImageAlt(editData.imageAlt || "");
    }
  }, [type, editData]);

  return (
    <AdminFormModal
      title={type === "new" ? "Add region" : "Update region"}
      subtitle={type === "edit" ? editData?.name : undefined}
      maxWidth="max-w-2xl"
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleSave}
          isSaving={isUploading}
          disabled={!name}
          saveLabel={type === "new" ? "Save region" : "Update region"}
        />
      }
    >
      <FormSection title="Region details">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField label="Region or weave name" required>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (type === "new") setSlug(generateSlug(e.target.value));
              }}
              placeholder="e.g. Dhakai"
              className={getFieldClass(false, "px-3")}
            />
          </FormField>
          <FormField label="Slug" hint="Must be unique.">
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(generateSlug(e.target.value))}
              placeholder="dhakai"
              className={getFieldClass(false, "px-3")}
            />
          </FormField>
          <FormField label="Title (optional)" className="md:col-span-2">
            <input
              type="text"
              value={title}
              className={getFieldClass(false, "px-3")}
              placeholder="Enter title"
              onChange={(e) => setTitle(e.target.value)}
            />
          </FormField>
        </div>
      </FormSection>

      <FormSection title="SEO" subtitle="Optional. Shapes how this appears in search.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField label="Meta title">
            <input
              type="text"
              value={metaTitle}
              className={getFieldClass(false, "px-3")}
              placeholder="Enter meta title"
              onChange={(e) => setMetaTitle(e.target.value)}
            />
            <SeoFieldMeter kind="title" value={metaTitle} showWordCount />
          </FormField>
          <FormField label="Image alt">
            <input
              type="text"
              value={imageAlt}
              className={getFieldClass(false, "px-3")}
              placeholder="Describe the image"
              onChange={(e) => setImageAlt(e.target.value)}
            />
            <SeoFieldMeter kind="alt" value={imageAlt} />
          </FormField>
          <FormField label="Meta description">
            <textarea
              value={metaDescription}
              className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
              placeholder="One or two sentences shown in search results"
              onChange={(e) => setMetaDescription(e.target.value)}
            />
            <SeoFieldMeter kind="description" value={metaDescription} showWordCount />
          </FormField>
          <FormField label="Keywords">
            <textarea
              value={keywords}
              className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
              placeholder="dhakai jamdani, tangail saree"
              onChange={(e) => setKeywords(e.target.value)}
            />
            <SeoFieldMeter kind="keywords" value={keywords} />
          </FormField>
        </div>
      </FormSection>
    </AdminFormModal>
  );
};

export default AddOrEditOriginModal;
