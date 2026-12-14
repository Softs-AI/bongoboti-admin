import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { BASE_URL_ADMIN, CLIENT_SIDE_URL } from "@/environment/environment";
import {
  getAdminCategoryListApi,
  SingleCategory,
} from "@/services/adminBannerBrandAndXategoryServices";
import {
  adminAddNewBlogApi,
  adminCheckBlogSlug,
  adminUpdateBlogApi,
  blogPublicState,
  estimateBlogStats,
  getAdminBlogAuthorsApi,
  getAdminBlogDetailsApi,
  slugifyBlog,
  type BlogFaq,
  type BlogLinkedProduct,
  type BlogPayload,
  type BlogStatus,
  type SingleBlog,
} from "@/services/adminBlogServices";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiCalendar,
  FiCheck,
  FiClock,
  FiExternalLink,
  FiFileText,
  FiLoader,
  FiX,
} from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import AdminImageSelector from "../ReusableComponents/AdminImageSelector";
import {
  EditorCard,
  FaqEditor,
  FieldLabel,
  GooglePreview,
  ProductPicker,
  SeoChecklist,
  TagInput,
  TakeawaysEditor,
  Toggle,
  type ChecklistItem,
} from "./BlogEditorParts";
import { BlogSectionEntry, type BlogSection } from "./BlogSectionsEntry";
import { inputClass } from "./blogEditorStyles";

interface Props {
  type: string;
  blogId?: string;
}

interface FormState {
  title: string;
  subtitle: string;
  slug: string;
  brief: string;
  category: string;
  tags: string[];
  image: string;
  imageAlt: string;
  descriptions: BlogSection[];
  faqs: BlogFaq[];
  keyTakeaways: string[];
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  canonicalUrl: string;
  noIndex: boolean;
  isFeatured: boolean;
  status: BlogStatus;
  /** `datetime-local` value in the editor's time zone, or "". */
  publishedAt: string;
  authorDetails: string;
  reviewedBy: string;
  relatedProducts: BlogLinkedProduct[];
}

const EMPTY_FORM: FormState = {
  title: "",
  subtitle: "",
  slug: "",
  brief: "",
  category: "",
  tags: [],
  image: "",
  imageAlt: "",
  descriptions: [],
  faqs: [],
  keyTakeaways: [],
  metaTitle: "",
  metaDescription: "",
  keywords: "",
  canonicalUrl: "",
  noIndex: false,
  isFeatured: false,
  status: "draft",
  publishedAt: "",
  authorDetails: "",
  reviewedBy: "",
  relatedProducts: [],
};

const pad = (n: number) => String(n).padStart(2, "0");
const toLocalInput = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
};
const fromLocalInput = (value: string) => {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d.toISOString();
};
const formatDate = (iso?: string | null) =>
  iso
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(iso))
    : "";

const blogToForm = (blog: SingleBlog): FormState => ({
  title: blog.title ?? "",
  subtitle: blog.subtitle ?? "",
  slug: blog.slug ?? "",
  brief: blog.brief ?? "",
  category:
    typeof blog.category === "object" && blog.category ? blog.category._id : blog.category ?? "",
  tags: blog.tags ?? [],
  image: blog.image ?? "",
  imageAlt: blog.imageAlt ?? "",
  descriptions: (blog.descriptions ?? []).map((s) => ({
    content: s.content ?? "",
    image: s.image ?? "",
    imageAlt: s.imageAlt ?? "",
    imageCaption: s.imageCaption ?? "",
  })),
  faqs: (blog.faqs ?? []).map((f) => ({ question: f.question, answer: f.answer })),
  keyTakeaways: blog.keyTakeaways ?? [],
  metaTitle: blog.metaTitle ?? "",
  metaDescription: blog.metaDescription ?? "",
  keywords: blog.keywords ?? "",
  canonicalUrl: blog.canonicalUrl ?? "",
  noIndex: Boolean(blog.noIndex),
  isFeatured: Boolean(blog.isFeatured),
  status: blog.status ?? "published",
  publishedAt: toLocalInput(blog.publishedAt),
  authorDetails: blog.authorDetails?._id ?? "",
  reviewedBy: blog.reviewedBy?._id ?? "",
  relatedProducts: blog.relatedProducts ?? [],
});

const toPayload = (form: FormState, status: BlogStatus): BlogPayload => ({
  title: form.title.trim(),
  subtitle: form.subtitle.trim(),
  slug: slugifyBlog(form.slug || form.title),
  brief: form.brief.trim(),
  category: form.category,
  tags: form.tags,
  image: form.image,
  imageAlt: form.imageAlt.trim(),
  descriptions: form.descriptions,
  faqs: form.faqs
    .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
    .filter((f) => f.question && f.answer),
  keyTakeaways: form.keyTakeaways.map((t) => t.trim()).filter(Boolean),
  metaTitle: form.metaTitle.trim(),
  metaDescription: form.metaDescription.trim(),
  keywords: form.keywords.trim(),
  canonicalUrl: form.canonicalUrl.trim(),
  noIndex: form.noIndex,
  isFeatured: form.isFeatured,
  status,
  publishedAt: fromLocalInput(form.publishedAt),
  authorDetails: form.authorDetails,
  reviewedBy: form.reviewedBy,
  relatedProducts: form.relatedProducts.map((p) => p._id),
});

type SlugState = "idle" | "checking" | "available" | "taken";

const STATUS_BADGE = {
  draft: "bg-gray-100 text-gray-700 ring-gray-200",
  scheduled: "bg-violet-50 text-violet-700 ring-violet-200",
  published: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

const AddOrEditBlog = ({ type, blogId }: Props) => {
  const isEdit = type === "edit" && Boolean(blogId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { userDetails }: ContextDataType = useContext(DataContext);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [slugState, setSlugState] = useState<SlugState>("idle");
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const baseline = useRef(JSON.stringify(EMPTY_FORM));

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  /* ---------------------------------------------------------- data */

  const { api: categoriesApi, getKey: categoriesKey } = getAdminCategoryListApi({
    categoryType: "blog",
  });
  const { data: categories } = useQuery(categoriesKey(), categoriesApi, {
    refetchOnWindowFocus: false,
  });

  const { api: authorsApi, getKey: authorsKey } = getAdminBlogAuthorsApi();
  const { data: authors = [] } = useQuery(authorsKey(), authorsApi, {
    refetchOnWindowFocus: false,
  });

  const { api: detailsApi, getKey: detailsKey } = getAdminBlogDetailsApi(blogId ?? "");
  const { data: details, isLoading: detailsLoading, refetch } = useQuery(
    detailsKey(),
    detailsApi,
    { refetchOnWindowFocus: false, enabled: isEdit },
  );
  const saved = details?.result;

  useEffect(() => {
    if (!saved) return;
    const next = blogToForm(saved);
    setForm(next);
    baseline.current = JSON.stringify(next);
  }, [saved]);

  // New post: credit the signed-in admin by default.
  useEffect(() => {
    if (isEdit || form.authorDetails || !userDetails?._id) return;
    if (authors.some((a) => a._id === userDetails._id)) {
      setForm((prev) => ({ ...prev, authorDetails: userDetails._id }));
      baseline.current = JSON.stringify({ ...EMPTY_FORM, authorDetails: userDetails._id });
    }
  }, [authors, userDetails?._id, isEdit, form.authorDetails]);

  /* ----------------------------------------------------------- slug */

  const effectiveSlug = slugifyBlog(slugTouched ? form.slug : form.title);
  useEffect(() => {
    if (!slugTouched) setForm((prev) => ({ ...prev, slug: slugifyBlog(prev.title) }));
  }, [form.title, slugTouched]);

  useEffect(() => {
    if (!effectiveSlug) {
      setSlugState("idle");
      return;
    }
    if (isEdit && saved && effectiveSlug === saved.slug) {
      setSlugState("available");
      return;
    }
    setSlugState("checking");
    let cancelled = false;
    const timer = setTimeout(() => {
      adminCheckBlogSlug(effectiveSlug, isEdit ? blogId : undefined)
        .then((res) => !cancelled && setSlugState(res.available ? "available" : "taken"))
        .catch(() => !cancelled && setSlugState("idle"));
    }, 450);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [effectiveSlug, isEdit, blogId, saved]);

  /* ------------------------------------------------------- derived */

  const dirty = JSON.stringify(form) !== baseline.current;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const stats = useMemo(
    () =>
      estimateBlogStats({
        brief: form.brief,
        descriptions: form.descriptions,
        faqs: form.faqs,
        keyTakeaways: form.keyTakeaways,
      }),
    [form.brief, form.descriptions, form.faqs, form.keyTakeaways],
  );

  const publishDate = fromLocalInput(form.publishedAt);
  const isFuture = Boolean(publishDate && new Date(publishDate).getTime() > Date.now());
  const savedState = saved ? blogPublicState(saved) : "draft";
  const author = authors.find((a) => a._id === form.authorDetails);
  const bodyHtml = form.descriptions.map((s) => s.content).join(" ");
  const effectiveTitle = form.metaTitle.trim() || `${form.title.trim()} | Bongoboti Blog`;
  const effectiveDescription = form.metaDescription.trim() || form.brief.trim();
  const sectionImages = form.descriptions.filter((s) => s.image);

  const errors = {
    title: !form.title.trim() ? "Title is required" : "",
    slug: !effectiveSlug
      ? "URL slug is required"
      : slugState === "taken"
        ? "This URL is already used by another post"
        : "",
    brief: !form.brief.trim() ? "Summary is required" : "",
    category: !form.category ? "Pick a category" : "",
    image: !form.image ? "Cover image is required" : "",
    body: !form.descriptions.length ? "Add at least one section" : "",
  };
  const errorList = Object.values(errors).filter(Boolean);

  const checklist: ChecklistItem[] = [
    {
      label: "Title is 30–70 characters",
      ok: form.title.trim().length >= 30 && form.title.trim().length <= 70,
    },
    {
      label: "Search title fits (≤ 60 characters)",
      ok: effectiveTitle.length > 0 && effectiveTitle.length <= 60,
    },
    {
      label: "Meta description is 120–160 characters",
      ok: effectiveDescription.length >= 120 && effectiveDescription.length <= 160,
    },
    { label: "URL slug is short (≤ 75 characters)", ok: effectiveSlug.length > 0 && effectiveSlug.length <= 75 },
    { label: "Cover image has alt text", ok: Boolean(form.image && form.imageAlt.trim()), level: "fail" },
    {
      label: sectionImages.length
        ? `All section images have alt text (${sectionImages.filter((s) => s.imageAlt?.trim()).length}/${sectionImages.length})`
        : "Section images have alt text",
      ok: sectionImages.every((s) => s.imageAlt?.trim()),
    },
    { label: `Article is 600+ words (now ${stats.wordCount})`, ok: stats.wordCount >= 600 },
    { label: "Body uses H2 subheadings", ok: /<h[12][\s>]/i.test(bodyHtml) },
    { label: "Links to other pages or products", ok: /<a\s[^>]*href=/i.test(bodyHtml) || form.relatedProducts.length > 0 },
    { label: "Has 3+ key takeaways", ok: form.keyTakeaways.filter((t) => t.trim()).length >= 3 },
    { label: "Has 2+ FAQs", ok: form.faqs.filter((f) => f.question.trim() && f.answer.trim()).length >= 2 },
    { label: "Has 2+ tags", ok: form.tags.length >= 2 },
    { label: "Author profile is complete", ok: Boolean(author?.profileComplete), level: "fail" },
    { label: "Fact-checked by a reviewer", ok: Boolean(form.reviewedBy) },
  ];

  /* ---------------------------------------------------------- image */

  const uploadCover = async (file: File | null) => {
    if (!file) {
      set("image", "");
      return;
    }
    try {
      const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, {
        folderName: "blogImages",
        filename: file.name,
        extension: "png",
        contentType: file.type,
      });
      await fetch(res.data.signed_url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      set("image", res.data?.key ?? "");
      toast.success("Cover uploaded");
    } catch {
      toast.error("Cover upload failed");
    }
  };

  /* ----------------------------------------------------------- save */

  const { api: addApi } = adminAddNewBlogApi();
  const { mutateAsync: addBlog } = useMutation(addApi);
  const { api: updateApi } = adminUpdateBlogApi(blogId ?? "");
  const { mutateAsync: updateBlog } = useMutation(updateApi);

  const save = async (status: BlogStatus) => {
    setShowErrors(true);
    if (errorList.length) {
      toast.error(errorList[0]);
      return;
    }
    if (slugState === "checking") {
      toast.error("Still checking the URL, try again in a second");
      return;
    }
    const payload = toPayload(form, status);
    setSaving(true);
    try {
      if (isEdit) {
        await updateBlog(payload);
        await refetch();
      } else {
        const res = await addBlog(payload);
        baseline.current = JSON.stringify(form);
        queryClient.invalidateQueries(["getAdminBlogsListApi"]);
        if (res?.result?.id) navigate(ROUTES.BLOGS.EDIT(res.result.id), { replace: true });
      }
      queryClient.invalidateQueries(["getAdminBlogsListApi"]);
      queryClient.invalidateQueries(["getAdminBlogAuthorsApi"]);
      const future = Boolean(payload.publishedAt && new Date(payload.publishedAt).getTime() > Date.now());
      toast.success(
        status === "draft" ? "Draft saved" : future ? "Post scheduled" : isEdit ? "Post updated" : "Post published",
      );
    } catch (error: unknown) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
      toast.error(message || "Could not save the post");
    } finally {
      setSaving(false);
    }
  };

  /* ------------------------------------------------------------ view */

  if (isEdit && detailsLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-gray-500">
        <FiLoader className="mr-2 h-5 w-5 animate-spin" /> Loading post…
      </div>
    );
  }
  if (isEdit && !saved) {
    return (
      <div className="py-24 text-center">
        <p className="font-semibold text-gray-800">Post not found</p>
        <Link to={ROUTES.BLOGS.HOME} className="mt-2 inline-block text-sm text-blue-600">
          Back to all posts
        </Link>
      </div>
    );
  }

  const primaryLabel =
    savedState === "draft"
      ? isFuture
        ? "Schedule"
        : "Publish"
      : isFuture
        ? "Update schedule"
        : "Update";
  const liveUrl = `${CLIENT_SIDE_URL ?? "https://bongoboti.com"}/blogs/${effectiveSlug}`;
  const displayUrl = `bongoboti.com › blogs › ${effectiveSlug || "…"}`;

  return (
    <>
      {/* top bar */}
      <div
        className="fixed left-0 right-0 top-[50px] z-40 border-b border-gray-200 bg-white/95 py-2.5 shadow-sm backdrop-blur-sm md:left-[220px] xl:left-[240px]"
        role="region"
        aria-label="Post actions"
      >
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={ROUTES.BLOGS.HOME}
              className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
              aria-label="Back to posts"
            >
              <FiArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-gray-900">
                {form.title || (isEdit ? "Untitled post" : "New post")}
              </p>
              <p className="flex items-center gap-2 text-xs text-gray-500">
                {isEdit ? (
                  <span
                    className={`rounded-full px-2 py-px text-[11px] font-semibold capitalize ring-1 ${STATUS_BADGE[savedState]}`}
                  >
                    {savedState}
                  </span>
                ) : null}
                {dirty ? (
                  <span className="text-amber-700">Unsaved changes</span>
                ) : isEdit ? (
                  <span>All changes saved</span>
                ) : null}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isEdit && savedState !== "draft" ? (
              <a
                href={liveUrl}
                target="_blank"
                rel="noreferrer"
                className="hidden items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 sm:inline-flex"
              >
                <FiExternalLink className="h-4 w-4" /> View
              </a>
            ) : null}
            {savedState === "draft" ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => save("draft")}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Save draft
              </button>
            ) : null}
            <button
              type="button"
              disabled={saving}
              onClick={() => save("published")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:bg-gray-400"
            >
              {saving ? <FiLoader className="h-4 w-4 animate-spin" /> : null}
              {primaryLabel}
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl pb-16 pt-[4.5rem]">
        {showErrors && errorList.length ? (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">Fix these before saving:</p>
              <ul className="mt-1 list-disc pl-5">
                {errorList.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* ------------------------------------------------ main column */}
          <div className="min-w-0 space-y-5">
            <EditorCard title="Headline" description="What readers and Google see first.">
              <div className="space-y-4">
                <div>
                  <FieldLabel required hint={`${form.title.length}/200`}>
                    Title
                  </FieldLabel>
                  <input
                    value={form.title}
                    maxLength={200}
                    onChange={(e) => set("title", e.target.value)}
                    placeholder="e.g. How to Choose Your First Jamdani Saree"
                    className={`${inputClass} text-base font-semibold`}
                  />
                  {showErrors && errors.title ? (
                    <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
                  ) : null}
                </div>

                <div>
                  <FieldLabel hint="Optional">Subtitle</FieldLabel>
                  <input
                    value={form.subtitle}
                    maxLength={300}
                    onChange={(e) => set("subtitle", e.target.value)}
                    placeholder="One line that expands on the title"
                    className={inputClass}
                  />
                </div>

                <div>
                  <FieldLabel required>URL</FieldLabel>
                  <div className="flex items-stretch overflow-hidden rounded-lg border border-slate-300 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
                    <span className="hidden items-center bg-gray-50 px-3 text-xs text-gray-500 sm:flex">
                      bongoboti.com/blogs/
                    </span>
                    <input
                      value={slugTouched ? form.slug : effectiveSlug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        set("slug", e.target.value);
                      }}
                      onBlur={() => set("slug", slugifyBlog(form.slug))}
                      placeholder="post-url"
                      className="min-w-0 flex-1 border-0 px-3 py-2 text-sm outline-none"
                    />
                    <span className="flex items-center px-3 text-xs">
                      {slugState === "checking" ? (
                        <FiLoader className="h-4 w-4 animate-spin text-gray-400" />
                      ) : slugState === "available" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600">
                          <FiCheck className="h-4 w-4" /> Available
                        </span>
                      ) : slugState === "taken" ? (
                        <span className="inline-flex items-center gap-1 text-rose-600">
                          <FiX className="h-4 w-4" /> Taken
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    {slugTouched && !isEdit ? (
                      <button
                        type="button"
                        className="text-blue-600 hover:underline"
                        onClick={() => setSlugTouched(false)}
                      >
                        Generate from title
                      </button>
                    ) : isEdit && saved && effectiveSlug !== saved.slug ? (
                      <span className="text-amber-700">
                        Changing the URL is safe: the old URL “{saved.slug}” will redirect here.
                      </span>
                    ) : (
                      "Short, lowercase, with the main keyword."
                    )}
                  </p>
                  {showErrors && errors.slug ? (
                    <p className="mt-1 text-xs text-rose-600">{errors.slug}</p>
                  ) : null}
                </div>

                <div>
                  <FieldLabel required hint={`${form.brief.length} chars · 120–300 ideal`}>
                    Summary
                  </FieldLabel>
                  <textarea
                    value={form.brief}
                    maxLength={1000}
                    rows={3}
                    onChange={(e) => set("brief", e.target.value)}
                    placeholder="2–3 sentences shown on cards, at the top of the article and as the fallback search snippet."
                    className={`${inputClass} resize-y leading-relaxed`}
                  />
                  {showErrors && errors.brief ? (
                    <p className="mt-1 text-xs text-rose-600">{errors.brief}</p>
                  ) : null}
                </div>
              </div>
            </EditorCard>

            <EditorCard title="Cover image" description="16:9, at least 1200 × 675 px. Used on cards, the article header and social shares.">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="w-40 shrink-0">
                  <AdminImageSelector
                    label=""
                    newImage={form.image}
                    previousImage={saved?.image ?? ""}
                    setNewImage={(file) => uploadCover(file)}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <FieldLabel hint={`${form.imageAlt.length}/300`}>Alt text</FieldLabel>
                  <input
                    value={form.imageAlt}
                    maxLength={300}
                    onChange={(e) => set("imageAlt", e.target.value)}
                    placeholder="Describe what is in the image"
                    className={inputClass}
                  />
                  <SeoFieldMeter kind="alt" value={form.imageAlt} />
                  {showErrors && errors.image ? (
                    <p className="mt-2 text-xs text-rose-600">{errors.image}</p>
                  ) : null}
                </div>
              </div>
            </EditorCard>

            <EditorCard
              title="Key takeaways"
              description="3–5 short points shown in a summary box above the article. Great for skimmers and AI answers."
            >
              <TakeawaysEditor value={form.keyTakeaways} onChange={(v) => set("keyTakeaways", v)} />
            </EditorCard>

            <EditorCard
              title="Article body"
              description="Ordered sections. Use Heading 2 for main sections and Heading 3 inside them: they build the table of contents."
              action={
                <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
                  {form.descriptions.length} section{form.descriptions.length === 1 ? "" : "s"}
                </span>
              }
            >
              <BlogSectionEntry
                blogSections={form.descriptions}
                setBlogSections={(v) => set("descriptions", v ?? [])}
              />
              {showErrors && errors.body ? (
                <p className="mt-2 text-xs text-rose-600">{errors.body}</p>
              ) : null}
            </EditorCard>

            <EditorCard
              title="FAQs"
              description="Real questions customers ask. Shown at the end of the article and marked up for Google."
            >
              <FaqEditor value={form.faqs} onChange={(v) => set("faqs", v)} />
            </EditorCard>

            <EditorCard title="Search & social" description="Leave blank to use the title and summary.">
              <div className="space-y-4">
                <GooglePreview
                  title={effectiveTitle}
                  description={effectiveDescription}
                  url={displayUrl}
                  date={publishDate ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(publishDate)) : undefined}
                />
                <div>
                  <FieldLabel>Meta title</FieldLabel>
                  <input
                    value={form.metaTitle}
                    maxLength={200}
                    onChange={(e) => set("metaTitle", e.target.value)}
                    placeholder={`${form.title || "Post title"} | Bongoboti Blog`}
                    className={inputClass}
                  />
                  <SeoFieldMeter kind="title" value={effectiveTitle} showWordCount />
                </div>
                <div>
                  <FieldLabel>Meta description</FieldLabel>
                  <textarea
                    value={form.metaDescription}
                    maxLength={400}
                    rows={3}
                    onChange={(e) => set("metaDescription", e.target.value)}
                    placeholder={form.brief || "What will the reader learn? Include the main keyword."}
                    className={`${inputClass} resize-y`}
                  />
                  <SeoFieldMeter kind="description" value={effectiveDescription} showWordCount />
                </div>
                <div>
                  <FieldLabel hint="Comma separated">Focus keywords</FieldLabel>
                  <input
                    value={form.keywords}
                    maxLength={1000}
                    onChange={(e) => set("keywords", e.target.value)}
                    placeholder="jamdani saree, how to choose saree bangladesh"
                    className={inputClass}
                  />
                  <SeoFieldMeter kind="keywords" value={form.keywords} />
                </div>
                <details className="rounded-lg border border-gray-200 px-3 py-2">
                  <summary className="cursor-pointer text-sm font-semibold text-gray-700">
                    Advanced
                  </summary>
                  <div className="mt-3 space-y-4 pb-1">
                    <div>
                      <FieldLabel hint="Only if this post is a copy of another page">
                        Canonical URL
                      </FieldLabel>
                      <input
                        value={form.canonicalUrl}
                        maxLength={500}
                        onChange={(e) => set("canonicalUrl", e.target.value)}
                        placeholder="https://bongoboti.com/blogs/original-post"
                        className={inputClass}
                      />
                    </div>
                    <Toggle
                      checked={form.noIndex}
                      onChange={(v) => set("noIndex", v)}
                      label="Hide from search engines (noindex)"
                      description="The post stays readable but Google will not list it, and it leaves the sitemap."
                    />
                  </div>
                </details>
              </div>
            </EditorCard>
          </div>

          {/* --------------------------------------------------- sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-[120px] lg:max-h-[calc(100vh-130px)] lg:self-start lg:overflow-y-auto lg:pb-4">
            <EditorCard title="Publish">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="rounded-lg bg-gray-50 px-2 py-2">
                    <p className="flex items-center justify-center gap-1 text-lg font-bold text-gray-900">
                      <FiClock className="h-4 w-4 text-gray-400" />
                      {stats.readingTime} min
                    </p>
                    <p className="text-[11px] text-gray-500">read time</p>
                  </div>
                  <div className="rounded-lg bg-gray-50 px-2 py-2">
                    <p className="flex items-center justify-center gap-1 text-lg font-bold text-gray-900">
                      <FiFileText className="h-4 w-4 text-gray-400" />
                      {stats.wordCount.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-gray-500">words</p>
                  </div>
                </div>

                <div>
                  <FieldLabel hint="Your local time">
                    <span className="inline-flex items-center gap-1">
                      <FiCalendar className="h-3.5 w-3.5" /> Publish date
                    </span>
                  </FieldLabel>
                  <input
                    type="datetime-local"
                    value={form.publishedAt}
                    onChange={(e) => set("publishedAt", e.target.value)}
                    className={inputClass}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    {form.publishedAt
                      ? isFuture
                        ? "Future date: the post goes live automatically then."
                        : "Shown as the publish date on the article."
                      : "Empty = the moment you publish."}
                  </p>
                  {form.publishedAt ? (
                    <button
                      type="button"
                      onClick={() => set("publishedAt", "")}
                      className="mt-1 text-xs text-blue-600 hover:underline"
                    >
                      Clear date
                    </button>
                  ) : null}
                </div>

                {isEdit && saved ? (
                  <dl className="space-y-1 border-t border-gray-100 pt-3 text-xs">
                    {saved.publishedAt && savedState !== "draft" ? (
                      <div className="flex justify-between gap-2">
                        <dt className="text-gray-500">{savedState === "scheduled" ? "Goes live" : "Published"}</dt>
                        <dd className="text-right text-gray-800">{formatDate(saved.publishedAt)}</dd>
                      </div>
                    ) : null}
                    {saved.contentUpdatedAt ? (
                      <div className="flex justify-between gap-2">
                        <dt className="text-gray-500">Content updated</dt>
                        <dd className="text-right text-gray-800">{formatDate(saved.contentUpdatedAt)}</dd>
                      </div>
                    ) : null}
                    <div className="flex justify-between gap-2">
                      <dt className="text-gray-500">Views</dt>
                      <dd className="text-gray-800">{(saved.views ?? 0).toLocaleString()}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-gray-500">Post ID</dt>
                      <dd className="font-mono text-gray-800">{saved.id}</dd>
                    </div>
                  </dl>
                ) : null}

                {isEdit && savedState !== "draft" ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => save("draft")}
                    className="w-full rounded-lg border border-gray-200 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Unpublish (move to drafts)
                  </button>
                ) : null}
              </div>
            </EditorCard>

            <EditorCard title="Organise">
              <div className="space-y-4">
                <div>
                  <FieldLabel required>Category</FieldLabel>
                  <select
                    value={form.category}
                    onChange={(e) => set("category", e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select a category</option>
                    {categories?.results?.map((c: SingleCategory) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {showErrors && errors.category ? (
                    <p className="mt-1 text-xs text-rose-600">{errors.category}</p>
                  ) : null}
                </div>
                <div>
                  <FieldLabel>Tags</FieldLabel>
                  <TagInput value={form.tags} onChange={(v) => set("tags", v)} />
                </div>
                <Toggle
                  checked={form.isFeatured}
                  onChange={(v) => set("isFeatured", v)}
                  label="Featured"
                  description="Shown as the lead story on the blog home."
                />
              </div>
            </EditorCard>

            <EditorCard title="People" description="Named experts build trust with readers and Google (E-E-A-T).">
              <div className="space-y-4">
                <div>
                  <FieldLabel>Author</FieldLabel>
                  <select
                    value={form.authorDetails}
                    onChange={(e) => set("authorDetails", e.target.value)}
                    className={inputClass}
                  >
                    <option value="">{isEdit ? "Select author" : "Me"}</option>
                    {authors.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.name}
                        {a.designation ? ` · ${a.designation}` : ""}
                      </option>
                    ))}
                  </select>
                  {author && !author.profileComplete ? (
                    <p className="mt-1.5 rounded-md bg-amber-50 px-2 py-1.5 text-xs text-amber-800">
                      Profile missing: {author.missing.join(", ")}.{" "}
                      <Link to={ROUTES.BLOGS.AUTHORS} className="font-semibold underline">
                        Complete it
                      </Link>
                    </p>
                  ) : null}
                </div>
                <div>
                  <FieldLabel hint="Optional">Fact-checked by</FieldLabel>
                  <select
                    value={form.reviewedBy}
                    onChange={(e) => set("reviewedBy", e.target.value)}
                    className={inputClass}
                  >
                    <option value="">No reviewer</option>
                    {authors
                      .filter((a) => a._id !== form.authorDetails)
                      .map((a) => (
                        <option key={a._id} value={a._id}>
                          {a.name}
                          {a.designation ? ` · ${a.designation}` : ""}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            </EditorCard>

            <EditorCard title="Shop this article">
              <ProductPicker
                value={form.relatedProducts}
                onChange={(v) => set("relatedProducts", v)}
              />
            </EditorCard>

            <EditorCard title="SEO checklist" description="Advice, not required to save.">
              <SeoChecklist items={checklist} />
            </EditorCard>
          </aside>
        </div>
      </div>
    </>
  );
};

export default AddOrEditBlog;
