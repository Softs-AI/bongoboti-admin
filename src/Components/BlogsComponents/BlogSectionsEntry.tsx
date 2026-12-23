import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  FiChevronDown,
  FiChevronUp,
  FiEdit2,
  FiTrash2,
} from "react-icons/fi";
import AdminImageSelector from "../ReusableComponents/AdminImageSelector";
import { Badge, Button, IconButton } from "../ui";
import { inputClass } from "./blogEditorStyles";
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
  <div className="mt-3 space-y-3">
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-gray-700">
        Image alt text <span className="font-normal text-gray-500">(SEO + screen readers)</span>
      </span>
      <input
        value={alt}
        maxLength={300}
        onChange={(e) => setAlt(e.target.value)}
        placeholder="e.g. A Dhakai Jamdani saree draped on a chair"
        className={inputClass}
      />
    </label>
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-gray-700">
        Caption <span className="font-normal text-gray-500">(optional, shown under image)</span>
      </span>
      <input
        value={caption}
        maxLength={300}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Short caption"
        className={inputClass}
      />
    </label>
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
        Sections appear in this order. Edit one in place, or add a new one at the
        bottom.
      </p>

      {sections.length > 0 ? (
        <ol className="m-0 list-none divide-y divide-line border-y border-line">
          {sections.map((sin, index) => (
            <li
              key={`blog-section-${index}-${sin.image || "no-img"}`}
              className="m-0 py-4"
            >
              {isRowEditing(index) ? (
                <div className="space-y-4">
                  <Badge dot tone="warning">
                    Editing section {index + 1}
                  </Badge>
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
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="primary"
                      onClick={submitInlineEdit}
                      disabled={!content?.length}
                    >
                      Save section
                    </Button>
                    <Button onClick={cancelEdit}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 flex-1 gap-3">
                    <span className="w-5 shrink-0 text-right text-sm leading-relaxed text-gray-500 tabular-nums">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className="max-h-32 max-w-none overflow-y-auto text-sm leading-relaxed text-gray-800 [&_a]:text-brand-600 [&_p]:mb-1 [&_ul]:list-disc [&_ul]:pl-5"
                        dangerouslySetInnerHTML={{
                          __html: sin?.content
                            ? sin.content
                            : "<p class='text-gray-500'>No content</p>",
                        }}
                      />
                      {sin.image ? (
                        <div className="mt-3">
                          <img
                            src={`${AWS_IMAGE_URL}/${sin.image}`}
                            alt={sin.imageAlt ?? ""}
                            className="size-20 rounded-md border border-line object-cover"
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
                  <div className="flex shrink-0 items-center gap-0.5">
                    <IconButton
                      label="Move up"
                      disabled={index === 0 || anotherRowIsEditing}
                      onClick={() => moveSection(index, -1)}
                    >
                      <FiChevronUp className="size-4" />
                    </IconButton>
                    <IconButton
                      label="Move down"
                      disabled={
                        index === sections.length - 1 || anotherRowIsEditing
                      }
                      onClick={() => moveSection(index, 1)}
                    >
                      <FiChevronDown className="size-4" />
                    </IconButton>
                    <IconButton
                      label={`Edit section ${index + 1}`}
                      disabled={anotherRowIsEditing}
                      onClick={() => startEdit(sin, index)}
                    >
                      <FiEdit2 className="size-3.5" />
                    </IconButton>
                    <IconButton
                      label={`Remove section ${index + 1}`}
                      tone="danger"
                      onClick={() => handleRemove(index)}
                    >
                      <FiTrash2 className="size-3.5" />
                    </IconButton>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="border-y border-line py-6 text-center text-sm text-gray-500">
          No sections yet. Write the first one below.
        </p>
      )}

      {!editInfo.isEditing ? (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            {sections.length ? "Add another section" : "Add first section"}
          </h3>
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
            <Button onClick={submitNewSection} disabled={!newContent?.length}>
              Add section to post
            </Button>
            {!newContent?.length ? (
              <span className="text-xs text-gray-500">
                Write some content first.
              </span>
            ) : null}
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          Finish or cancel editing the section above before adding a new one.
        </p>
      )}
    </div>
  );
};
