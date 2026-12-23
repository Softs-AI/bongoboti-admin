import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { AWS_IMAGE_URL, BASE_URL_ADMIN, CLIENT_SIDE_URL } from "@/environment/environment";
import {
  adminUpdateBlogAuthorApi,
  getAdminBlogAuthorsApi,
  slugifyBlog,
  type BlogAuthor,
  type BlogAuthorPayload,
} from "@/services/adminBlogServices";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";
import {
  FiAlertCircle,
  FiCamera,
  FiEdit2,
  FiExternalLink,
  FiLoader,
  FiX,
} from "react-icons/fi";
import { Badge, Button, ErrorState, IconButton, PageHeader, Skeleton } from "../ui";
import { EditorCard, FieldLabel, TagInput } from "./BlogEditorParts";
import { inputClass, prefixFieldClass } from "./blogEditorStyles";

const imgSrc = (key?: string) =>
  key ? (/^https?:\/\//.test(key) ? key : `${AWS_IMAGE_URL}/${key}`) : "";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

function Avatar({ author, size = 56 }: { author: Pick<BlogAuthor, "name" | "profilePicture">; size?: number }) {
  const src = imgSrc(author.profilePicture);
  return src ? (
    <img
      src={src}
      alt=""
      style={{ width: size, height: size }}
      className="shrink-0 rounded-full object-cover"
    />
  ) : (
    <span
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className="flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-medium text-brand-700"
    >
      {initials(author.name)}
    </span>
  );
}

const SOCIAL_FIELDS: { key: keyof BlogAuthorPayload; label: string; placeholder: string }[] = [
  { key: "facebookUrl", label: "Facebook", placeholder: "facebook.com/username" },
  { key: "instagramUrl", label: "Instagram", placeholder: "instagram.com/username" },
  { key: "linkedInUrl", label: "LinkedIn", placeholder: "linkedin.com/in/username" },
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

function AuthorEditor({ author, onClose }: { author: BlogAuthor; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toForm(author));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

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
      const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
      toast.error(message || "Could not save the profile");
    } finally {
      setSaving(false);
    }
  };

  const bioLength = form.bio.trim().length;

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex justify-end bg-gray-900/40" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Edit ${author.name}`}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-xl flex-col bg-canvas shadow-dialog"
      >
        <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
          <div>
            <p className="text-base font-semibold text-gray-900">{author.name}</p>
            <p className="text-xs text-gray-500">Public author profile</p>
          </div>
          <IconButton label="Close" onClick={onClose}>
            <FiX className="size-4" />
          </IconButton>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <EditorCard title="Identity">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar author={{ name: author.name, profilePicture: form.profilePicture }} size={72} />
                <label
                  title="Change photo"
                  className="absolute -right-1 -bottom-1 flex size-8 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-gray-700 transition-colors focus-within:outline-2 focus-within:outline-brand-600 hover:text-gray-900"
                >
                  {uploading ? <FiLoader className="h-4 w-4 animate-spin" /> : <FiCamera className="h-4 w-4" />}
                  <input
                    type="file"
                    accept="image/*"
                    aria-label="Change photo"
                    className="sr-only"
                    onChange={(e) => upload(e.target.files?.[0])}
                  />
                </label>
              </div>
              <div className="text-xs text-gray-500">
                <p>A clear, square headshot (at least 400 × 400 px).</p>
                {form.profilePicture ? (
                  <button
                    type="button"
                    onClick={() => set("profilePicture", "")}
                    className="mt-1 font-medium text-red-600 hover:underline"
                  >
                    Remove photo
                  </button>
                ) : null}
              </div>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <FieldLabel hint="Shown under the name">Job title</FieldLabel>
                <input
                  value={form.designation}
                  maxLength={120}
                  onChange={(e) => set("designation", e.target.value)}
                  placeholder="e.g. Saree Stylist"
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel hint="Degrees, certificates, years of experience">Credentials</FieldLabel>
                <input
                  value={form.credentials}
                  maxLength={300}
                  onChange={(e) => set("credentials", e.target.value)}
                  placeholder="e.g. 6 years in handloom saree retail"
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Profile URL</FieldLabel>
                <div className={prefixFieldClass}>
                  <span className="flex items-center bg-gray-50 px-3 text-xs text-gray-500">
                    /blogs/author/
                  </span>
                  <input
                    value={form.authorSlug}
                    onChange={(e) => set("authorSlug", e.target.value)}
                    onBlur={() => set("authorSlug", slugifyBlog(form.authorSlug))}
                    placeholder={slugifyBlog(author.name)}
                    className="min-w-0 flex-1 border-0 px-3 text-sm outline-none"
                  />
                </div>
                {author.authorSlug && slugifyBlog(form.authorSlug) !== author.authorSlug ? (
                  <p className="mt-1 text-xs text-amber-700">
                    Changing this breaks existing links to the old profile URL.
                  </p>
                ) : null}
              </div>
            </div>
          </EditorCard>

          <EditorCard title="About">
            <div className="space-y-4">
              <div>
                <FieldLabel hint={`${bioLength}/1500, 80+ recommended`}>Bio</FieldLabel>
                <textarea
                  value={form.bio}
                  maxLength={1500}
                  rows={6}
                  onChange={(e) => set("bio", e.target.value)}
                  placeholder="Who you are, your experience with sarees, and why readers can trust your advice. Write in third person."
                  className={`${inputClass} resize-y leading-relaxed`}
                />
              </div>
              <div>
                <FieldLabel>Expertise</FieldLabel>
                <TagInput
                  value={form.expertise}
                  onChange={(v) => set("expertise", v)}
                  placeholder="e.g. Jamdani, Benarasi, Saree care"
                />
              </div>
            </div>
          </EditorCard>

          <EditorCard title="Links" description="Real profiles help Google confirm who the author is.">
            <div className="grid gap-3 sm:grid-cols-2">
              {SOCIAL_FIELDS.map((field) => (
                <div key={field.key}>
                  <FieldLabel>{field.label}</FieldLabel>
                  <input
                    value={String(form[field.key] ?? "")}
                    maxLength={300}
                    onChange={(e) => set(field.key, e.target.value as never)}
                    placeholder={field.placeholder}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </EditorCard>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-line bg-surface px-4 py-3">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save} loading={saving} disabled={uploading}>
            Save profile
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const BlogAuthorsManager = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [editing, setEditing] = useState<BlogAuthor | null>(null);
  const { api, getKey } = getAdminBlogAuthorsApi();
  const { data: authors = [], isLoading, isError, refetch } = useQuery(getKey(), api, {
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

  return (
    <div>
      <PageHeader
        back={{ to: ROUTES.BLOGS.HOME, label: "Blog posts" }}
        title="Blog authors"
        count={isLoading ? undefined : authors.length}
        description="Every post shows its author’s photo, job title and bio, and each author gets a public profile page. Complete profiles help readers trust the advice and help Google rank it."
      />

      {incomplete ? (
        <p className="mb-4 flex items-center gap-2 text-sm text-amber-800">
          <FiAlertCircle aria-hidden className="size-4 shrink-0" />
          {incomplete} published author{incomplete === 1 ? "" : "s"} need{incomplete === 1 ? "s" : ""} a
          complete profile
        </p>
      ) : null}

      {isLoading ? (
        <div role="status" aria-label="Loading authors" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-48 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="Could not load the authors." onRetry={refetch} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((author) => {
            const isSelf = author._id === userDetails?._id;
            const canEdit = isSelf || canEditAll;
            const profileUrl = author.authorSlug
              ? `${CLIENT_SIDE_URL ?? "https://bongoboti.com"}/blogs/author/${author.authorSlug}`
              : "";
            return (
              <article
                key={author._id}
                className="flex flex-col rounded-lg border border-line bg-surface p-4"
              >
                <div className="flex items-start gap-3">
                  <Avatar author={author} size={44} />
                  <div className="min-w-0 flex-1">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                      <span className="truncate" title={author.name}>
                        {author.name}
                      </span>
                      {isSelf ? <Badge tone="brand">You</Badge> : null}
                    </h2>
                    <p className="truncate text-sm text-gray-600">
                      {author.designation || <span className="text-gray-500">No job title</span>}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500 tabular-nums">
                      <span className="capitalize">{author.role}</span>, {author.postCount}{" "}
                      {author.postCount === 1 ? "post" : "posts"}
                    </p>
                  </div>
                </div>

                {author.bio ? (
                  <p className="mt-3 line-clamp-3 text-sm text-gray-600">{author.bio}</p>
                ) : null}

                {author.expertise?.length ? (
                  <p className="mt-2 text-xs text-gray-500">
                    {author.expertise.slice(0, 4).join(", ")}
                  </p>
                ) : null}

                <div className="mt-3">
                  {author.profileComplete ? (
                    <Badge dot tone="success">
                      Profile complete
                    </Badge>
                  ) : (
                    <p className="flex items-start gap-1 text-xs text-amber-800">
                      <FiAlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />
                      Missing: {author.missing.join(", ")}
                    </p>
                  )}
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  {canEdit ? (
                    <Button size="sm" icon={<FiEdit2 />} onClick={() => setEditing(author)}>
                      Edit profile
                    </Button>
                  ) : (
                    <span className="flex-1 text-xs text-gray-500">Only admins can edit others</span>
                  )}
                  {profileUrl && author.postCount > 0 ? (
                    <a
                      href={profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      title="View public profile"
                      aria-label={`View public profile of ${author.name}`}
                      className="ml-auto inline-flex size-8 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
                    >
                      <FiExternalLink className="h-4 w-4" />
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editing ? <AuthorEditor author={editing} onClose={() => setEditing(null)} /> : null}
    </div>
  );
};

export default BlogAuthorsManager;
