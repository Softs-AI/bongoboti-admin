import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { ReactNode, useState } from "react";
import toast from "react-hot-toast";
import { FiChevronDown, FiChevronUp, FiEdit2, FiTrash2 } from "react-icons/fi";
import AdminImageSelector from "../ReusableComponents/AdminImageSelector";
import CustomTextEditorTwo from "../ReusableComponents/CustomTextEditorTwo";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import { Badge, Button, TextField } from "../ui";

export interface BlogSection {
  content: string;
  image: string;
  imageAlt?: string;
  imageCaption?: string;
}

type SectionDraft = Required<BlogSection>;

const EMPTY_DRAFT: SectionDraft = {
  content: "",
  image: "",
  imageAlt: "",
  imageCaption: "",
};

const toSection = (draft: SectionDraft): BlogSection => ({
  content: draft.content,
  image: draft.image || "",
  imageAlt: draft.image ? draft.imageAlt.trim() : "",
  imageCaption: draft.image ? draft.imageCaption.trim() : "",
});

const uploadSectionImage = async (
  file: File | null,
  setKey: (key: string) => void,
) => {
  if (!file) {
    setKey("");
    return;
  }
  try {
    const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, {
      folderName: "blogImages",
      filename: file.name,
      extension: "png",
      contentType: file.type,
    });

    setKey(res.data?.key);
    await fetch(res.data.signed_url, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    toast.success("Image uploaded successfully");
  } catch {
    toast.error("Error on file upload");
  }
};

/** Text, optional image and the buttons that finish one section. */
const SectionForm = ({
  draft,
  onChange,
  previousImage = "",
  actions,
}: {
  draft: SectionDraft;
  onChange: (update: (draft: SectionDraft) => SectionDraft) => void;
  previousImage?: string;
  actions: ReactNode;
}) => {
  const patch = (changes: Partial<SectionDraft>) =>
    onChange((previous) => ({ ...previous, ...changes }));

  return (
    <div className="space-y-5">
      <CustomTextEditorTwo
        placeholder="Write section content (headings, lists, links…)"
        value={draft.content}
        handleChange={(content) => patch({ content })}
        label="Section content"
      />
      <div className="flex flex-col gap-x-5 gap-y-4 sm:flex-row">
        <div className="w-40 shrink-0">
          <AdminImageSelector
            label="Image (optional)"
            newImage={draft.image}
            previousImage={previousImage}
            setNewImage={(file) =>
              uploadSectionImage(file, (image) => patch({ image }))
            }
          />
        </div>
        {draft.image ? (
          <div className="min-w-0 flex-1 space-y-5">
            <TextField
              label="Image alt text"
              helper="For search engines and screen readers."
              value={draft.imageAlt}
              maxLength={300}
              onChange={(e) => patch({ imageAlt: e.target.value })}
              placeholder="e.g. A Dhakai Jamdani saree draped on a chair"
            />
            <TextField
              label="Caption"
              helper="Optional, shown under the image."
              value={draft.imageCaption}
              maxLength={300}
              onChange={(e) => patch({ imageCaption: e.target.value })}
              placeholder="Short caption"
            />
          </div>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">{actions}</div>
    </div>
  );
};

const SectionPreview = ({ section }: { section: BlogSection }) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = section.content.replace(/<[^>]+>/g, " ").length > 320;
  return (
    <div className="min-w-0 flex-1">
      {section.content ? (
        <>
          <div
            className={`text-sm leading-relaxed break-words text-gray-900 [&_a]:text-brand-600 [&_p]:mb-1 [&_ul]:list-disc [&_ul]:pl-5 ${
              isLong && !expanded ? "max-h-32 overflow-hidden" : ""
            }`}
            dangerouslySetInnerHTML={{ __html: section.content }}
          />
          {isLong ? (
            <Button
              size="sm"
              variant="ghost"
              className="mt-1 -ml-2.5"
              aria-expanded={expanded}
              onClick={() => setExpanded((previous) => !previous)}
            >
              {expanded ? "Show less" : "Show all"}
            </Button>
          ) : null}
        </>
      ) : (
        <p className="text-sm text-gray-500">No content</p>
      )}
      {section.image ? (
        <div className="mt-3 flex items-center gap-3">
          <img
            src={`${AWS_IMAGE_URL}/${section.image}`}
            alt={section.imageAlt ?? ""}
            loading="lazy"
            className="size-16 shrink-0 rounded-md border border-line object-cover"
          />
          <div className="min-w-0 text-xs text-gray-500">
            {section.imageAlt ? (
              <p className="break-words">Alt: {section.imageAlt}</p>
            ) : (
              <p className="font-medium text-amber-800">Missing alt text</p>
            )}
            {section.imageCaption ? (
              <p className="break-words">Caption: {section.imageCaption}</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};

interface BlogSectionProps {
  blogSections?: BlogSection[];
  setBlogSections: (data: BlogSection[] | null) => void;
}

export const BlogSectionEntry = ({
  blogSections,
  setBlogSections,
}: BlogSectionProps) => {
  /** Kept apart from the edit form, so opening an edit doesn't clear it. */
  const [newDraft, setNewDraft] = useState(EMPTY_DRAFT);
  const [editDraft, setEditDraft] = useState(EMPTY_DRAFT);
  const [editIndex, setEditIndex] = useState(-1);

  const sections = blogSections ?? [];
  const isEditing = editIndex >= 0;

  const closeEdit = () => {
    setEditIndex(-1);
    setEditDraft(EMPTY_DRAFT);
  };

  const startEdit = (section: BlogSection, index: number) => {
    setEditIndex(index);
    setEditDraft({
      content: section.content ?? "",
      image: section.image ?? "",
      imageAlt: section.imageAlt ?? "",
      imageCaption: section.imageCaption ?? "",
    });
  };

  const submitEdit = () => {
    if (!editDraft.content.length) return;
    setBlogSections(
      sections.map((section, index) =>
        index === editIndex ? toSection(editDraft) : section,
      ),
    );
    closeEdit();
  };

  const submitNew = () => {
    if (!newDraft.content.length) return;
    setBlogSections([...sections, toSection(newDraft)]);
    setNewDraft(EMPTY_DRAFT);
  };

  const handleRemove = (index: number) => {
    const next = sections.filter((_, i) => i !== index);
    setBlogSections(next.length ? next : null);
    if (index === editIndex) closeEdit();
    else if (index < editIndex) setEditIndex(editIndex - 1);
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (isEditing || target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    setBlogSections(next);
  };

  return (
    <div className="space-y-5">
      {sections.length ? (
        <ol className="m-0 list-none divide-y divide-line border-b border-line">
          {sections.map((section, index) => (
            <li
              key={`${index}-${section.image || "no-image"}`}
              className="m-0 py-4 first:pt-0"
            >
              {index === editIndex ? (
                <div className="space-y-4">
                  <Badge dot tone="warning">
                    Editing section {index + 1}
                  </Badge>
                  <SectionForm
                    draft={editDraft}
                    onChange={setEditDraft}
                    previousImage={section.image ?? ""}
                    actions={
                      <>
                        <Button
                          onClick={submitEdit}
                          disabled={!editDraft.content.length}
                        >
                          Save section
                        </Button>
                        <Button variant="ghost" onClick={closeEdit}>
                          Cancel
                        </Button>
                      </>
                    }
                  />
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <span className="w-5 shrink-0 text-right text-xs leading-6 text-gray-500 tabular-nums">
                    {index + 1}
                  </span>
                  <SectionPreview section={section} />
                  <RowActionMenu
                    label={`Actions for section ${index + 1}`}
                    groups={[
                      [
                        {
                          key: "edit",
                          label: "Edit",
                          icon: <FiEdit2 />,
                          disabled: isEditing,
                          onClick: () => startEdit(section, index),
                        },
                        {
                          key: "up",
                          label: "Move up",
                          icon: <FiChevronUp />,
                          disabled: index === 0 || isEditing,
                          onClick: () => moveSection(index, -1),
                        },
                        {
                          key: "down",
                          label: "Move down",
                          icon: <FiChevronDown />,
                          disabled: index === sections.length - 1 || isEditing,
                          onClick: () => moveSection(index, 1),
                        },
                      ],
                      [
                        {
                          key: "remove",
                          label: "Remove",
                          icon: <FiTrash2 />,
                          danger: true,
                          onClick: () => handleRemove(index),
                        },
                      ],
                    ]}
                  />
                </div>
              )}
            </li>
          ))}
        </ol>
      ) : null}

      {isEditing ? (
        <p className="text-ui text-gray-500">
          Finish or cancel editing the section above before adding a new one.
        </p>
      ) : (
        <div>
          <h3 className="mb-3 text-ui font-medium text-gray-900">
            {sections.length
              ? "Add another section"
              : "Write the first section"}
          </h3>
          <SectionForm
            draft={newDraft}
            onChange={setNewDraft}
            actions={
              <>
                <Button onClick={submitNew} disabled={!newDraft.content.length}>
                  Add section to post
                </Button>
                {!newDraft.content.length ? (
                  <span className="text-xs text-gray-500">
                    Write some content first.
                  </span>
                ) : null}
              </>
            }
          />
        </div>
      )}
    </div>
  );
};
