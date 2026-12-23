import { ContextDataType, DataContext } from "@/Context/DataProvider";
import {
  AWS_IMAGE_URL,
  BASE_URL_ADMIN,
  CLIENT_SIDE_URL,
} from "@/environment/environment";
import {
  adminUpdateBlogAuthorApi,
  getAdminBlogAuthorsApi,
  slugifyBlog,
  type BlogAuthor,
  type BlogAuthorPayload,
} from "@/services/adminBlogServices";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiExternalLink } from "react-icons/fi";
import { roleMeta } from "@/Components/ManageAdminComponents/adminRoles";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import {
  Alert,
  Avatar,
  Badge,
  formatNumber,
  Button,
  CellMain,
  DataTable,
  Drawer,
  EmptyState,
  FileField,
  FormGrid,
  PageHeader,
  TextAreaField,
  TextField,
} from "../ui";
import { TagInput } from "./BlogEditorParts";

const imgSrc = (key?: string) =>
  key ? (/^https?:\/\//.test(key) ? key : `${AWS_IMAGE_URL}/${key}`) : "";

const SOCIAL_FIELDS: {
  key: keyof BlogAuthorPayload;
  label: string;
  placeholder: string;
}[] = [
  {
    key: "facebookUrl",
    label: "Facebook",
    placeholder: "facebook.com/username",
  },
  {
    key: "instagramUrl",
    label: "Instagram",
    placeholder: "instagram.com/username",
  },
  {
    key: "linkedInUrl",
    label: "LinkedIn",
    placeholder: "linkedin.com/in/username",
  },
  { key: "twitterUrl", label: "X (Twitter)", placeholder: "x.com/username" },
  { key: "youtubeUrl", label: "YouTube", placeholder: "youtube.com/@channel" },
  { key: "websiteUrl", label: "Website", placeholder: "example.com" },
];

const toForm = (author: BlogAuthor): Required<BlogAuthorPayload> => ({
  authorSlug: author.authorSlug ?? "",
  designation: author.designation ?? "",
  bio: author.bio ?? "",
  expertise: author.expertise ?? [],
  credentials: author.credentials ?? "",
  profilePicture: author.profilePicture ?? "",
  facebookUrl: author.facebookUrl ?? "",
  instagramUrl: author.instagramUrl ?? "",
  linkedInUrl: author.linkedInUrl ?? "",
  twitterUrl: author.twitterUrl ?? "",
  youtubeUrl: author.youtubeUrl ?? "",
  websiteUrl: author.websiteUrl ?? "",
});

function AuthorEditor({
  author,
  onClose,
}: {
  author: BlogAuthor;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toForm(author));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const upload = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file");
      return;
    }
    setUploading(true);
    try {
      const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, {
        folderName: "authorImages",
        filename: file.name,
        extension: "png",
        contentType: file.type,
      });
      await fetch(res.data.signed_url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      set("profilePicture", res.data?.key ?? "");
    } catch {
      toast.error("Photo upload failed");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      await adminUpdateBlogAuthorApi(author._id, {
        ...form,
        authorSlug: slugifyBlog(form.authorSlug),
      });
      toast.success("Author profile saved");
      queryClient.invalidateQueries(["getAdminBlogAuthorsApi"]);
      onClose();
    } catch (error: unknown) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Could not save the profile");
    } finally {
      setSaving(false);
    }
  };

  const bioLength = form.bio.trim().length;

  return (
    <Drawer
      open
      onClose={onClose}
      size="lg"
      title={author.name}
      description="Public author profile"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            onClick={save}
            loading={saving}
            disabled={uploading}
          >
            Save profile
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-[10rem_minmax(0,1fr)]">
          <FileField
            label="Photo"
            helper="A clear, square headshot, at least 400 × 400 px."
            className="max-w-40"
            previewClass="aspect-square"
            fit="cover"
            value={imgSrc(form.profilePicture)}
            loading={uploading}
            onChange={(file) =>
              file ? upload(file) : set("profilePicture", "")
            }
          />
          <div className="flex min-w-0 flex-col gap-5">
            <TextField
              label="Job title"
              labelAside="Shown under the name"
              value={form.designation}
              maxLength={120}
              onChange={(e) => set("designation", e.target.value)}
              placeholder="e.g. Saree Stylist"
            />
            <TextField
              label="Credentials"
              helper="Degrees, certificates, years of experience."
              value={form.credentials}
              maxLength={300}
              onChange={(e) => set("credentials", e.target.value)}
              placeholder="e.g. 6 years in handloom saree retail"
            />
            <TextField
              label="Profile URL"
              leading={<span className="text-ui">/blogs/author/</span>}
              value={form.authorSlug}
              onChange={(e) => set("authorSlug", e.target.value)}
              onBlur={() => set("authorSlug", slugifyBlog(form.authorSlug))}
              placeholder={slugifyBlog(author.name)}
              helper={
                author.authorSlug &&
                slugifyBlog(form.authorSlug) !== author.authorSlug ? (
                  <span className="text-amber-800">
                    Changing this breaks existing links to the old profile URL.
                  </span>
                ) : undefined
              }
            />
          </div>
        </div>

        <TextAreaField
          label="Bio"
          labelAside={`${bioLength}/1500, 80+ recommended`}
          value={form.bio}
          maxLength={1500}
          rows={6}
          onChange={(e) => set("bio", e.target.value)}
          placeholder="Who you are, your experience with sarees, and why readers can trust your advice. Write in third person."
        />
        <TagInput
          label="Expertise"
          value={form.expertise}
          onChange={(v) => set("expertise", v)}
          placeholder="e.g. Jamdani, Benarasi, Saree care"
        />

        <section className="border-t border-line pt-5">
          <h3 className="text-sm font-semibold text-gray-900">Links</h3>
          <p className="mt-0.5 mb-4 text-xs text-gray-500">
            Real profiles help Google confirm who the author is.
          </p>
          <FormGrid>
            {SOCIAL_FIELDS.map((field) => (
              <TextField
                key={field.key}
                label={field.label}
                value={String(form[field.key] ?? "")}
                maxLength={300}
                onChange={(e) => set(field.key, e.target.value as never)}
                placeholder={field.placeholder}
              />
            ))}
          </FormGrid>
        </section>
      </div>
    </Drawer>
  );
}

const BlogAuthorsManager = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [editing, setEditing] = useState<BlogAuthor | null>(null);
  const { api, getKey } = getAdminBlogAuthorsApi();
  const {
    data: authors = [],
    isLoading,
    isError,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const canEditAll = ["super-admin", "admin"].includes(userDetails?.role ?? "");
  const sorted = [...authors].sort(
    (a, b) =>
      Number(b._id === userDetails?._id) - Number(a._id === userDetails?._id) ||
      b.postCount - a.postCount ||
      a.name.localeCompare(b.name),
  );
  const writers = authors.filter((a) => a.postCount > 0);
  const incomplete = writers.filter((a) => !a.profileComplete).length;

  const publicUrl = (author: BlogAuthor) =>
    author.authorSlug && author.postCount > 0
      ? `${CLIENT_SIDE_URL ?? "https://bongoboti.com"}/blogs/author/${author.authorSlug}`
      : "";

  return (
    <div className="flex flex-col sm:h-full">
      <PageHeader
        title="Blog authors"
        count={isLoading || isError ? undefined : authors.length}
        description="Every post shows its author’s photo, job title and bio, and each author gets a public profile page."
      />

      {incomplete ? (
        <Alert
          tone="warning"
          className="mb-4 shrink-0"
          title={`${incomplete} published author${incomplete === 1 ? " needs" : "s need"} a complete profile`}
        >
          Complete profiles help readers trust the advice and help Google rank
          it.
        </Alert>
      ) : null}

      <DataTable
        fill
        label="Blog authors"
        rows={sorted}
        rowKey={(author) => author._id}
        minWidth={940}
        loading={isLoading}
        error={isError ? "Could not load the authors." : undefined}
        onRetry={() => refetch()}
        empty={<EmptyState title="No authors yet" />}
        columns={[
          {
            key: "author",
            header: "Author",
            cell: (author) => {
              const isSelf = author._id === userDetails?._id;
              return (
                <div className="flex items-center gap-3">
                  <Avatar name={author.name} picture={author.profilePicture} />
                  <CellMain
                    className="max-w-56"
                    title={author.name}
                    onClick={
                      isSelf || canEditAll
                        ? () => setEditing(author)
                        : undefined
                    }
                    aside={
                      isSelf ? (
                        <span className="shrink-0 text-xs text-gray-500">
                          You
                        </span>
                      ) : undefined
                    }
                    meta={author.designation || "No job title"}
                  />
                </div>
              );
            },
          },
          {
            key: "about",
            header: "About",
            cell: (author) =>
              author.bio || author.expertise?.length ? (
                <div className="max-w-sm">
                  {author.bio ? (
                    <p className="line-clamp-2" title={author.bio}>
                      {author.bio}
                    </p>
                  ) : null}
                  {author.expertise?.length ? (
                    <p className="truncate text-xs text-gray-500">
                      {author.expertise.slice(0, 4).join(", ")}
                    </p>
                  ) : null}
                </div>
              ) : null,
          },
          {
            key: "role",
            header: "Role",
            className: "whitespace-nowrap",
            cell: (author) => roleMeta(author.role).label,
          },
          {
            key: "posts",
            header: "Posts",
            align: "right",
            cell: (author) => formatNumber(author.postCount),
          },
          {
            key: "profile",
            header: "Profile",
            cell: (author) =>
              author.profileComplete ? (
                <Badge dot tone="success">
                  Complete
                </Badge>
              ) : (
                <div className="max-w-36">
                  <Badge dot tone="warning">
                    Incomplete
                  </Badge>
                  <p
                    className="mt-0.5 truncate text-xs text-gray-500"
                    title={`Missing: ${author.missing.join(", ")}`}
                  >
                    Missing: {author.missing.join(", ")}
                  </p>
                </div>
              ),
          },
          {
            key: "actions",
            header: "",
            align: "right",
            sticky: "right",
            width: 48,
            cell: (author) => {
              const canEdit = author._id === userDetails?._id || canEditAll;
              const profileUrl = publicUrl(author);
              return (
                <RowActionMenu
                  label={`Actions for ${author.name}`}
                  groups={[
                    [
                      {
                        key: "edit",
                        label: canEdit
                          ? "Edit profile"
                          : "Only admins can edit others",
                        icon: <FiEdit2 />,
                        disabled: !canEdit,
                        onClick: () => setEditing(author),
                      },
                      {
                        key: "view",
                        label: "View public profile",
                        icon: <FiExternalLink />,
                        to: profileUrl,
                        newTab: true,
                        hidden: !profileUrl,
                      },
                    ],
                  ]}
                />
              );
            },
          },
        ]}
      />

      {editing ? (
        <AuthorEditor author={editing} onClose={() => setEditing(null)} />
      ) : null}
    </div>
  );
};

export default BlogAuthorsManager;
