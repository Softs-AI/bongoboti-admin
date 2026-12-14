import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  FiChevronDown,
  FiChevronUp,
  FiEdit2,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import AdminImageSelector from "../ReusableComponents/AdminImageSelector";
import CustomTextEditorTwo from "../ReusableComponents/CustomTextEditorTwo";

export interface BlogSection {
  content: string;
  image: string;
  imageAlt?: string;
  imageCaption?: string;
}

/** Alt text + caption inputs shown under a section image. */
const ImageMetaFields = ({
  alt,
  caption,
  setAlt,
  setCaption,
}: {
  alt: string;
  caption: string;
  setAlt: (v: string) => void;
  setCaption: (v: string) => void;
}) => (
  <div className="mt-3 space-y-2">
    <div>
      <label className="mb-1 block text-xs font-semibold text-gray-700">
        Image alt text <span className="font-normal text-gray-400">(SEO + screen readers)</span>
      </label>
      <input
        value={alt}
        maxLength={300}
        onChange={(e) => setAlt(e.target.value)}
        placeholder="e.g. A Dhakai Jamdani saree draped on a chair"
        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-200"
      />
    </div>
    <div>
      <label className="mb-1 block text-xs font-semibold text-gray-700">
        Caption <span className="font-normal text-gray-400">(optional, shown under image)</span>
      </label>
      <input
        value={caption}
        maxLength={300}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Short caption"
        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-200"
      />
    </div>
  </div>
);

interface BlogSectionProps {
  blogSections?: BlogSection[];
  setBlogSections: (data: BlogSection[] | null) => void;
}

export const BlogSectionEntry = ({
  blogSections,
  setBlogSections,
}: BlogSectionProps) => {
  /** Inline edit (existing row) */
  const [image, setImage] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [imageAlt, setImageAlt] = useState<string>("");
  const [imageCaption, setImageCaption] = useState<string>("");
  /** Add-new-section form at bottom (separate so opening edit does not clear draft) */
  const [newImage, setNewImage] = useState<string>("");
  const [newContent, setNewContent] = useState<string>("");
  const [newImageAlt, setNewImageAlt] = useState<string>("");
  const [newImageCaption, setNewImageCaption] = useState<string>("");
  const [editInfo, setEditInfo] = useState({
    isEditing: false,
    index: -1,
  });

  const sections = blogSections ?? [];

  const handleSetOption = (value: BlogSection) => {
    if (sections.length) {
      setBlogSections([...sections, value]);
    } else {
      setBlogSections([value]);
    }
  };

  const handleUpdateOption = (value: BlogSection) => {
    if (!sections.length || editInfo.index < 0) return;
    const copied = [...sections];
    copied[editInfo.index] = value;
    setBlogSections(copied);
    setEditInfo({ isEditing: false, index: -1 });
    setContent("");
    setImage("");
    setImageAlt("");
    setImageCaption("");
  };

  const handleRemove = (index: number) => {
    const next = sections.filter((_, i) => i !== index);
    setBlogSections(next.length ? next : null);

    if (editInfo.isEditing) {
      if (index === editInfo.index) {
        setEditInfo({ isEditing: false, index: -1 });
        setContent("");
        setImage("");
      } else if (index < editInfo.index) {
        setEditInfo({
          isEditing: true,
          index: editInfo.index - 1,
        });
      }
    }
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    if (editInfo.isEditing) return;
    const j = index + direction;
    if (j < 0 || j >= sections.length) return;
    const next = [...sections];
    [next[index], next[j]] = [next[j], next[index]];
    setBlogSections(next);
    // Keep edit index following the same block if user moved rows (optional); skip for simplicity
  };

  const startEdit = (sin: BlogSection, index: number) => {
    setEditInfo({ isEditing: true, index });
    setImage(sin.image ?? "");
    setContent(sin.content ?? "");
    setImageAlt(sin.imageAlt ?? "");
    setImageCaption(sin.imageCaption ?? "");
  };

  const cancelEdit = () => {
    setEditInfo({ isEditing: false, index: -1 });
    setContent("");
    setImage("");
  };

  const uploadSectionImage = async (
    file: File | null,
    setKey: (k: string) => void
  ) => {
    if (!file) {
      setKey("");
      return;
    }
    try {
      const data = {
        folderName: "blogImages",
        filename: file.name,
        extension: "png",
        contentType: file.type,
      };
      const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, data);

      setKey(res.data?.key);
      await fetch(res.data.signed_url, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });
      toast.success("Image uploaded successfully");
    } catch {
      toast.error("Error on file upload");
    }
  };

  const stripHtml = (html: string) =>
    html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

  const submitNewSection = () => {
    if (!newContent?.length) return;
    handleSetOption({
      content: newContent,
      image: newImage || "",
      imageAlt: newImage ? newImageAlt.trim() : "",
      imageCaption: newImage ? newImageCaption.trim() : "",
    });
    setNewImage("");
    setNewContent("");
    setNewImageAlt("");
    setNewImageCaption("");
  };

  const submitInlineEdit = () => {
    if (!content?.length) return;
    handleUpdateOption({
      content,
      image: image || "",
      imageAlt: image ? imageAlt.trim() : "",
      imageCaption: image ? imageCaption.trim() : "",
    });
  };

  const isRowEditing = (index: number) =>
    editInfo.isEditing && editInfo.index === index;

  const anotherRowIsEditing = editInfo.isEditing;

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Add blocks in order. Click Edit on a section to change it in place. Use
        the area at the bottom only to add a new section.
      </p>

      {sections.length > 0 ? (
        <ul className="space-y-3">
          {sections.map((sin, index) => (
            <li
              key={`blog-section-${index}-${sin.image || "no-img"}`}
              className={`rounded-xl border shadow-sm ${
                isRowEditing(index)
                  ? "border-amber-300 bg-amber-50/40 ring-2 ring-amber-200"
                  : "border-gray-200 bg-gray-50/80"
              } p-4`}
            >
              {isRowEditing(index) ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-amber-100/80 px-3 py-2 text-sm text-amber-950 ring-1 ring-amber-200">
                    <span>
                      Editing section <strong>{index + 1}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-xs font-medium text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
                    >
                      <FiX className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                      <CustomTextEditorTwo
                        placeholder="Write section content (headings, lists, links…)"
                        value={content || ""}
                        handleChange={(value) => setContent(value)}
                        label="Section content"
                      />
                      {content ? (
                        <p className="mt-1 text-xs text-gray-500">
                          Preview text: {stripHtml(content).slice(0, 120)}
                          {stripHtml(content).length > 120 ? "…" : ""}
                        </p>
                      ) : null}
                    </div>
                    <div className="lg:col-span-4">
                      <AdminImageSelector
                        label="Section image (optional)"
                        newImage={image}
                        previousImage={sin.image ?? ""}
                        setNewImage={(e) => uploadSectionImage(e, setImage)}
                      />
                      {image ? (
                        <ImageMetaFields
                          alt={imageAlt}
                          caption={imageCaption}
                          setAlt={setImageAlt}
                          setCaption={setImageCaption}
                        />
                      ) : null}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                      onClick={submitInlineEdit}
                      disabled={!content?.length}
                    >
                      Save section changes
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 flex-1 gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-gray-700 ring-1 ring-gray-200">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className="max-h-32 max-w-none overflow-y-auto text-sm leading-relaxed text-gray-800 [&_a]:text-blue-600 [&_p]:mb-1 [&_ul]:list-disc [&_ul]:pl-5"
                        dangerouslySetInnerHTML={{
                          __html: sin?.content
                            ? sin.content
                            : "<p class='text-gray-400'>No content</p>",
                        }}
                      />
                      {sin.image ? (
                        <div className="mt-3">
                          <img
                            src={`${AWS_IMAGE_URL}/${sin.image}`}
                            alt={sin.imageAlt ?? ""}
                            className="h-24 w-24 rounded-lg border border-gray-200 object-cover"
                          />
                          {sin.imageAlt ? (
                            <p className="mt-1 text-xs text-gray-500">Alt: {sin.imageAlt}</p>
                          ) : (
                            <p className="mt-1 text-xs font-medium text-amber-700">
                              Missing alt text
                            </p>
                          )}
                          {sin.imageCaption ? (
                            <p className="text-xs italic text-gray-500">{sin.imageCaption}</p>
                          ) : null}
                        </div>
                      ) : (
                        <p className="mt-2 text-xs text-gray-500">
                          No section image
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        title="Move up"
                        disabled={index === 0 || anotherRowIsEditing}
                        className="rounded-lg border border-gray-300 bg-white p-2 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                        onClick={() => moveSection(index, -1)}
                      >
                        <FiChevronUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        title="Move down"
                        disabled={
                          index === sections.length - 1 || anotherRowIsEditing
                        }
                        className="rounded-lg border border-gray-300 bg-white p-2 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                        onClick={() => moveSection(index, 1)}
                      >
                        <FiChevronDown className="h-4 w-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={anotherRowIsEditing}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
                      onClick={() => startEdit(sin, index)}
                    >
                      <FiEdit2 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                      onClick={() => handleRemove(index)}
                    >
                      <FiTrash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-4 py-8 text-center text-sm text-gray-500">
          No sections yet. Add your first section using the editor below.
        </div>
      )}

      {!editInfo.isEditing ? (
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:p-5">
          <h4 className="mb-3 text-base font-bold text-gray-800">
            {sections.length ? "Add another section" : "Add first section"}
          </h4>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <CustomTextEditorTwo
                placeholder="Write section content (headings, lists, links…)"
                value={newContent || ""}
                handleChange={(value) => setNewContent(value)}
                label="Section content"
              />
              {newContent ? (
                <p className="mt-1 text-xs text-gray-500">
                  Preview text: {stripHtml(newContent).slice(0, 120)}
                  {stripHtml(newContent).length > 120 ? "…" : ""}
                </p>
              ) : null}
            </div>
            <div className="lg:col-span-4">
              <AdminImageSelector
                label="Section image (optional)"
                newImage={newImage}
                previousImage=""
                setNewImage={(e) => uploadSectionImage(e, setNewImage)}
              />
              {newImage ? (
                <ImageMetaFields
                  alt={newImageAlt}
                  caption={newImageCaption}
                  setAlt={setNewImageAlt}
                  setCaption={setNewImageCaption}
                />
              ) : null}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              onClick={submitNewSection}
              disabled={!newContent?.length}
            >
              Add section to blog
            </button>
            {!newContent?.length ? (
              <span className="text-xs text-gray-500">
                Enter content in the editor to enable this button.
              </span>
            ) : null}
          </div>
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-amber-200 bg-amber-50/50 px-3 py-2 text-center text-sm text-amber-900">
          Finish or cancel editing the section above before adding a new one.
        </p>
      )}
    </div>
  );
};
