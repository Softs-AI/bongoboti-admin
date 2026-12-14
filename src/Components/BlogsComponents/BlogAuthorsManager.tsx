import { ContextDataType, DataContext } from "@/Context/DataProvider";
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
  FiCheckCircle,
  FiEdit2,
  FiExternalLink,
  FiLoader,
  FiX,
} from "react-icons/fi";
import { EditorCard, FieldLabel, TagInput } from "./BlogEditorParts";
import { inputClass } from "./blogEditorStyles";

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
      className="shrink-0 rounded-full object-cover ring-2 ring-white"
    />
  ) : (
    <span
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#e6c4cc] to-[#8a1538] font-bold text-white ring-2 ring-white"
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
    <div className="fixed inset-0 z-[1000] flex justify-end bg-black/40" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Edit ${author.name}`}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-xl flex-col bg-gray-50 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-3">
          <div>
            <p className="text-base font-bold text-gray-900">{author.name}</p>
            <p className="text-xs text-gray-500">Public author profile</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <EditorCard title="Identity">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar author={{ name: author.name, profilePicture: form.profilePicture }} size={80} />
                <label className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-gray-900 text-white shadow hover:bg-gray-700">
                  {uploading ? <FiLoader className="h-4 w-4 animate-spin" /> : <FiCamera className="h-4 w-4" />}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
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
                    className="mt-1 text-rose-600 hover:underline"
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
                <div className="flex items-stretch overflow-hidden rounded-lg border border-slate-300 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
                  <span className="flex items-center bg-gray-50 px-3 text-xs text-gray-500">
                    /blogs/author/
                  </span>
                  <input
                    value={form.authorSlug}
                    onChange={(e) => set("authorSlug", e.target.value)}
                    onBlur={() => set("authorSlug", slugifyBlog(form.authorSlug))}
                    placeholder={slugifyBlog(author.name)}
                    className="min-w-0 flex-1 border-0 px-3 py-2 text-sm outline-none"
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
                <FieldLabel hint={`${bioLength}/1500 · 80+ recommended`}>Bio</FieldLabel>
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

        <div className="flex items-center justify-end gap-2 border-t border-gray-200 bg-white px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving || uploading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:bg-gray-400"
          >
            {saving ? <FiLoader className="h-4 w-4 animate-spin" /> : null}
            Save profile
          </button>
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
  const { data: authors = [], isLoading } = useQuery(getKey(), api, {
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
    <div className="mx-auto w-full max-w-6xl pb-12">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 md:text-2xl">Blog authors</h1>
          <p className="mt-1 max-w-2xl text-sm text-gray-600">
            Every post shows its author’s photo, job title and bio, and each author gets a public
            profile page. Complete profiles help readers trust the advice and help Google rank it.
          </p>
        </div>
        {incomplete ? (
          <p className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 ring-1 ring-amber-200">
            <FiAlertCircle className="h-4 w-4" />
            {incomplete} published author{incomplete === 1 ? "" : "s"} need{incomplete === 1 ? "s" : ""} a
            complete profile
          </p>
        ) : null}
      </header>

      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-gray-500">
          <FiLoader className="mr-2 h-5 w-5 animate-spin" /> Loading authors…
        </div>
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
                className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <Avatar author={author} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate font-bold text-gray-900">
                      {author.name}
                      {isSelf ? (
                        <span className="rounded-full bg-blue-50 px-1.5 py-px text-[10px] font-semibold text-blue-700">
                          You
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-sm text-gray-600">
                      {author.designation || <span className="italic text-gray-400">No job title</span>}
                    </p>
                    <p className="mt-0.5 text-xs capitalize text-gray-400">{author.role}</p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-gray-50 px-2 py-1 text-center">
                    <span className="block text-base font-bold leading-none text-gray-900">
                      {author.postCount}
                    </span>
                    <span className="text-[10px] text-gray-500">posts</span>
                  </span>
                </div>

                {author.bio ? (
                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-gray-600">{author.bio}</p>
                ) : null}

                {author.expertise?.length ? (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {author.expertise.slice(0, 4).map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full bg-[#8a1538]/10 px-2 py-0.5 text-[11px] font-medium text-[#6b1030]"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="mt-3">
                  {author.profileComplete ? (
                    <p className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <FiCheckCircle className="h-3.5 w-3.5" /> Profile complete
                    </p>
                  ) : (
                    <p className="flex items-start gap-1 text-xs text-amber-700">
                      <FiAlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />
                      Missing: {author.missing.join(", ")}
                    </p>
                  )}
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() => setEditing(author)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gray-900 py-2 text-sm font-semibold text-white hover:bg-gray-700"
                    >
                      <FiEdit2 className="h-3.5 w-3.5" /> Edit profile
                    </button>
                  ) : (
                    <span className="flex-1 text-xs text-gray-400">Only admins can edit others</span>
                  )}
                  {profileUrl && author.postCount > 0 ? (
                    <a
                      href={profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      title="View public profile"
                      className="inline-flex items-center justify-center rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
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
