"use client";

import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BiX } from "react-icons/bi";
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
    <div className="w-full max-w-[500px] rounded-2xl bg-white p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold">
          {type === "new" ? "Add New Region" : "Edit Region"}
        </h2>
        <button onClick={handleClose}>
          <BiX size={28} />
        </button>
      </div>

      {/* Name */}
      <div className="mb-4">
        <label className="mb-1 block text-sm font-medium">Region / Weave Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (type === "new") setSlug(generateSlug(e.target.value));
          }}
          placeholder="e.g. Dhakai"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Title */}
      <div className="mb-4">
        <label className="mb-1 block text-sm font-medium">
          Title (Optional)
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter title"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Slug */}
      <div className="mb-4">
        <label className="mb-1 block text-sm font-medium">Slug</label>
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(generateSlug(e.target.value))}
          placeholder="dhakai"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <p className="mt-1 text-xs text-gray-400">Slug must be unique</p>
      </div>

      {/* Meta Title */}
      <div className="mb-4">
        <label className="mb-1 block text-sm font-medium">Meta Title</label>
        <input
          type="text"
          value={metaTitle}
          onChange={(e) => setMetaTitle(e.target.value)}
          placeholder="SEO meta title"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <SeoFieldMeter kind="title" value={metaTitle} showWordCount />
      </div>

      {/* Meta Description */}
      <div className="mb-4">
        <label className="mb-1 block text-sm font-medium">
          Meta Description
        </label>
        <textarea
          value={metaDescription}
          onChange={(e) => setMetaDescription(e.target.value)}
          placeholder="SEO meta description"
          rows={3}
          className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
        />
        <SeoFieldMeter kind="description" value={metaDescription} showWordCount />
      </div>

      {/* Keywords */}
      <div className="mb-4">
        <label className="mb-1 block text-sm font-medium">Keywords</label>
        <input
          type="text"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="keyword1, keyword2"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <SeoFieldMeter kind="keywords" value={keywords} />
      </div>

      {/* Image Alt */}
      <div className="mb-6">
        <label className="mb-1 block text-sm font-medium">Image Alt Text</label>
        <input
          type="text"
          value={imageAlt}
          onChange={(e) => setImageAlt(e.target.value)}
          placeholder="Describe image for SEO"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <SeoFieldMeter kind="alt" value={imageAlt} />
      </div>

      {/* Submit Button */}
      <button
        disabled={!name || isUploading}
        onClick={handleSave}
        className="w-full rounded-lg bg-primary py-2 text-white transition disabled:bg-gray-300"
      >
        {isUploading
          ? "Processing..."
          : type === "new"
            ? "Save Region"
            : "Update Region"}
      </button>
    </div>
  );
};

export default AddOrEditOriginModal;
