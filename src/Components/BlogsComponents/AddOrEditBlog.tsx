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
import { FiExternalLink, FiRefreshCw } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import {
  Alert,
  Badge,
  Button,
  DateTimeField,
  DescriptionList,
  IconButton,
  PageHeader,
  Panel,
  SelectField,
  Switch,
  TextAreaField,
  TextField,
  buttonClass,
  type Tone,
  formatNumber,
  FormFooter,
  formatDay,
  formatDayTime,
} from "../ui";
import { FORM_PAGE_CLASS, RecordPageState } from "../SettingsUI/SettingsUI";
import AdminImageSelector from "../ReusableComponents/AdminImageSelector";
import {
  FaqEditor,
  GooglePreview,
  ProductPicker,
  SeoChecklist,
  TagInput,
  TakeawaysEditor,
  type ChecklistItem,
} from "./BlogEditorParts";
import { BlogSectionEntry, type BlogSection } from "./BlogSectionsEntry";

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
const formatDate = (iso?: string | null) => (iso ? formatDayTime(iso) : "");

const blogToForm = (blog: SingleBlog): FormState => ({
  title: blog.title ?? "",
  subtitle: blog.subtitle ?? "",
  slug: blog.slug ?? "",
  brief: blog.brief ?? "",
  category:
    typeof blog.category === "object" && blog.category
      ? blog.category._id
      : (blog.category ?? ""),
  tags: blog.tags ?? [],
  image: blog.image ?? "",
  imageAlt: blog.imageAlt ?? "",
  descriptions: (blog.descriptions ?? []).map((s) => ({
    content: s.content ?? "",
    image: s.image ?? "",
    imageAlt: s.imageAlt ?? "",
    imageCaption: s.imageCaption ?? "",
  })),
  faqs: (blog.faqs ?? []).map((f) => ({
    question: f.question,
    answer: f.answer,
  })),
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

const STATUS_TONE: Record<string, Tone> = {
  draft: "neutral",
  scheduled: "info",
  published: "success",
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

  const { api: categoriesApi, getKey: categoriesKey } = getAdminCategoryListApi(
    {
      categoryType: "blog",
    },
  );
  const { data: categories } = useQuery(categoriesKey(), categoriesApi, {
    refetchOnWindowFocus: false,
  });

  const { api: authorsApi, getKey: authorsKey } = getAdminBlogAuthorsApi();
  const { data: authors = [] } = useQuery(authorsKey(), authorsApi, {
    refetchOnWindowFocus: false,
  });

  const { api: detailsApi, getKey: detailsKey } = getAdminBlogDetailsApi(
    blogId ?? "",
  );
  const {
    data: details,
    isLoading: detailsLoading,
    isError: detailsError,
    refetch,
  } = useQuery(detailsKey(), detailsApi, {
    refetchOnWindowFocus: false,
    enabled: isEdit,
  });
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
      baseline.current = JSON.stringify({
        ...EMPTY_FORM,
        authorDetails: userDetails._id,
      });
    }
  }, [authors, userDetails?._id, isEdit, form.authorDetails]);

  /* ----------------------------------------------------------- slug */

  const effectiveSlug = slugifyBlog(slugTouched ? form.slug : form.title);
  useEffect(() => {
    if (!slugTouched)
      setForm((prev) => ({ ...prev, slug: slugifyBlog(prev.title) }));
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
        .then(
          (res) =>
            !cancelled && setSlugState(res.available ? "available" : "taken"),
        )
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
  const isFuture = Boolean(
    publishDate && new Date(publishDate).getTime() > Date.now(),
  );
  const savedState = saved ? blogPublicState(saved) : "draft";
  const author = authors.find((a) => a._id === form.authorDetails);
  const bodyHtml = form.descriptions.map((s) => s.content).join(" ");
  const effectiveTitle =
    form.metaTitle.trim() || `${form.title.trim()} | Bongoboti Blog`;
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
      ok:
        effectiveDescription.length >= 120 &&
        effectiveDescription.length <= 160,
    },
    {
      label: "URL slug is short (≤ 75 characters)",
      ok: effectiveSlug.length > 0 && effectiveSlug.length <= 75,
    },
    {
      label: "Cover image has alt text",
      ok: Boolean(form.image && form.imageAlt.trim()),
      level: "fail",
    },
    {
      label: sectionImages.length
        ? `All section images have alt text (${sectionImages.filter((s) => s.imageAlt?.trim()).length}/${sectionImages.length})`
        : "Section images have alt text",
      ok: sectionImages.every((s) => s.imageAlt?.trim()),
    },
    {
      label: `Article is 600+ words (now ${stats.wordCount})`,
      ok: stats.wordCount >= 600,
    },
    { label: "Body uses H2 subheadings", ok: /<h[12][\s>]/i.test(bodyHtml) },
    {
      label: "Links to other pages or products",
      ok: /<a\s[^>]*href=/i.test(bodyHtml) || form.relatedProducts.length > 0,
    },
    {
      label: "Has 3+ key takeaways",
      ok: form.keyTakeaways.filter((t) => t.trim()).length >= 3,
    },
    {
      label: "Has 2+ FAQs",
      ok:
        form.faqs.filter((f) => f.question.trim() && f.answer.trim()).length >=
        2,
    },
    { label: "Has 2+ tags", ok: form.tags.length >= 2 },
    {
      label: "Author profile is complete",
      ok: Boolean(author?.profileComplete),
      level: "fail",
    },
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
        if (res?.result?.id)
          navigate(ROUTES.BLOGS.EDIT(res.result.id), { replace: true });
      }
      queryClient.invalidateQueries(["getAdminBlogsListApi"]);
      queryClient.invalidateQueries(["getAdminBlogAuthorsApi"]);
      const future = Boolean(
        payload.publishedAt &&
        new Date(payload.publishedAt).getTime() > Date.now(),
      );
      toast.success(
        status === "draft"
          ? "Draft saved"
          : future
            ? "Post scheduled"
            : isEdit
              ? "Post updated"
              : "Post published",
      );
    } catch (error: unknown) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Could not save the post");
    } finally {
      setSaving(false);
    }
  };

  /* ------------------------------------------------------------ view */

  if (isEdit && !saved)
    return (
      <RecordPageState
        className={FORM_PAGE_CLASS}
        title="Edit post"
        error={
          detailsLoading
            ? undefined
            : detailsError
              ? "This post could not be loaded."
              : "Post not found."
        }
        onRetry={detailsError ? () => refetch() : undefined}
      />
    );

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

  const authorOptions = authors.map((a) => ({
    value: a._id,
    label: a.designation ? `${a.name}, ${a.designation}` : a.name,
  }));

  return (
    <div className={FORM_PAGE_CLASS}>
      <PageHeader
        title={form.title || (isEdit ? "Untitled post" : "New post")}
        status={
          isEdit ? (
            <Badge dot tone={STATUS_TONE[savedState]} className="capitalize">
              {savedState}
            </Badge>
          ) : undefined
        }
        actions={
          isEdit && savedState !== "draft" ? (
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              className={buttonClass("outline")}
            >
              <FiExternalLink aria-hidden /> View
            </a>
          ) : undefined
        }
      />

      {showErrors && errorList.length ? (
        <Alert tone="danger" title="Fix these before saving" className="mb-5">
          <ul className="m-0 list-disc pl-5">
            {errorList.map((e) => (
              <li key={e} className="m-0">
                {e}
              </li>
            ))}
          </ul>
        </Alert>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* --------------------------------------------------- the writing */}
        <div className="flex min-w-0 flex-col gap-5">
          <Panel title="Headline">
            <div className="flex flex-col gap-5">
              <TextField
                label="Title"
                required
                labelAside={`${form.title.length}/200`}
                error={showErrors && errors.title}
                inputClassName="font-medium"
                value={form.title}
                maxLength={200}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. How to Choose Your First Jamdani Saree"
              />
              <TextField
                label="Subtitle"
                labelAside="Optional"
                value={form.subtitle}
                maxLength={300}
                onChange={(e) => set("subtitle", e.target.value)}
                placeholder="One line that expands on the title"
              />
              <TextField
                label="URL"
                required
                error={showErrors && errors.slug}
                labelAside={
                  <span role="status">
                    {slugState === "checking" ? (
                      "Checking…"
                    ) : slugState === "available" ? (
                      <span className="text-emerald-700">Available</span>
                    ) : slugState === "taken" ? (
                      <span className="text-red-700">Taken</span>
                    ) : null}
                  </span>
                }
                leading={
                  <span className="text-ui">
                    <span className="hidden sm:inline">bongoboti.com</span>
                    /blogs/
                  </span>
                }
                trailing={
                  slugTouched && !isEdit ? (
                    <IconButton
                      label="Generate from title"
                      onClick={() => setSlugTouched(false)}
                    >
                      <FiRefreshCw aria-hidden className="size-3.5" />
                    </IconButton>
                  ) : undefined
                }
                value={slugTouched ? form.slug : effectiveSlug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value);
                }}
                onBlur={() => set("slug", slugifyBlog(form.slug))}
                placeholder="post-url"
                helper={
                  isEdit && saved && effectiveSlug !== saved.slug ? (
                    <span className="text-amber-800">
                      Changing the URL is safe: the old URL “{saved.slug}” will
                      redirect here.
                    </span>
                  ) : (
                    "Short, lowercase, with the main keyword."
                  )
                }
              />
              <TextAreaField
                label="Summary"
                required
                labelAside={`${form.brief.length} characters, 120–300 ideal`}
                error={showErrors && errors.brief}
                value={form.brief}
                maxLength={1000}
                rows={3}
                onChange={(e) => set("brief", e.target.value)}
                placeholder="2–3 sentences shown on cards, at the top of the article and as the fallback search snippet."
              />
            </div>
          </Panel>

          <Panel
            title="Article body"
            description="Ordered sections. Use Heading 2 for main sections and Heading 3 inside them: they build the table of contents."
            actions={
              <span className="text-xs text-gray-500 tabular-nums">
                {formatNumber(stats.wordCount)} words, {stats.readingTime} min
                read
              </span>
            }
          >
            {showErrors && errors.body ? (
              <p className="mb-4 text-xs text-red-700">{errors.body}</p>
            ) : null}
            <BlogSectionEntry
              blogSections={form.descriptions}
              setBlogSections={(v) => set("descriptions", v ?? [])}
            />
          </Panel>

          <Panel
            title="Key takeaways"
            description="3–5 short points shown in a summary box above the article. Great for skimmers and AI answers."
          >
            <TakeawaysEditor
              value={form.keyTakeaways}
              onChange={(v) => set("keyTakeaways", v)}
            />
          </Panel>

          <Panel
            title="FAQs"
            description="Real questions customers ask. Shown at the end of the article and marked up for Google."
          >
            <FaqEditor value={form.faqs} onChange={(v) => set("faqs", v)} />
          </Panel>
        </div>

        {/* -------------------------------------------- publishing and SEO */}
        <aside className="flex min-w-0 flex-col gap-5">
          <Panel title="Publish">
            <div className="flex flex-col gap-5">
              <DateTimeField
                clearable
                label="Publish date"
                labelAside="Your local time"
                placeholder="When you publish"
                value={form.publishedAt}
                onChange={(value) => set("publishedAt", value)}
                helper={
                  form.publishedAt
                    ? isFuture
                      ? "Future date: the post goes live automatically then."
                      : "Shown as the publish date on the article."
                    : "Empty = the moment you publish."
                }
              />
              <Switch
                placement="end"
                checked={form.isFeatured}
                onChange={(v) => set("isFeatured", v)}
                label="Featured"
                description="Shown as the lead story on the blog home."
              />
              {isEdit && saved ? (
                <DescriptionList
                  className="border-t border-line pt-4"
                  items={[
                    ...(saved.publishedAt && savedState !== "draft"
                      ? [
                          {
                            key: "published",
                            label:
                              savedState === "scheduled"
                                ? "Goes live"
                                : "Published",
                            value: formatDate(saved.publishedAt),
                          },
                        ]
                      : []),
                    ...(saved.contentUpdatedAt
                      ? [
                          {
                            key: "updated",
                            label: "Content updated",
                            value: formatDate(saved.contentUpdatedAt),
                          },
                        ]
                      : []),
                    {
                      key: "views",
                      label: "Views",
                      value: formatNumber(saved.views),
                    },
                    { key: "id", label: "Post ID", value: saved.id },
                  ]}
                />
              ) : null}
              {isEdit && savedState !== "draft" ? (
                <Button disabled={saving} onClick={() => save("draft")}>
                  Unpublish (move to drafts)
                </Button>
              ) : null}
            </div>
          </Panel>

          <Panel
            title="Cover image"
            description="16:9, at least 1200 × 675 px. Used on cards, the article header and social shares."
          >
            <div className="flex flex-col gap-5">
              <div>
                <AdminImageSelector
                  label=""
                  newImage={form.image}
                  previousImage={saved?.image ?? ""}
                  setNewImage={(file) => uploadCover(file)}
                />
                {showErrors && errors.image ? (
                  <p className="mt-1.5 text-xs text-red-700">{errors.image}</p>
                ) : null}
              </div>
              <TextField
                label="Alt text"
                labelAside={`${form.imageAlt.length}/300`}
                value={form.imageAlt}
                maxLength={300}
                onChange={(e) => set("imageAlt", e.target.value)}
                placeholder="Describe what is in the image"
                helper={<SeoFieldMeter kind="alt" value={form.imageAlt} />}
              />
            </div>
          </Panel>

          <Panel title="Details">
            <div className="flex flex-col gap-5">
              <SelectField
                label="Category"
                required
                error={showErrors && errors.category}
                value={form.category}
                placeholder="Select a category"
                options={(categories?.results ?? []).map(
                  (c: SingleCategory) => ({ value: c._id, label: c.name }),
                )}
                onChange={(e) => set("category", e.target.value)}
              />
              <TagInput
                label="Tags"
                value={form.tags}
                onChange={(v) => set("tags", v)}
              />
              <SelectField
                label="Author"
                value={form.authorDetails}
                options={[
                  { value: "", label: isEdit ? "Select author" : "Me" },
                  ...authorOptions,
                ]}
                onChange={(e) => set("authorDetails", e.target.value)}
                helper={
                  author && !author.profileComplete ? (
                    <span className="text-amber-800">
                      Profile missing: {author.missing.join(", ")}.{" "}
                      <Link
                        to={ROUTES.BLOGS.AUTHORS}
                        className="font-medium underline"
                      >
                        Complete it
                      </Link>
                    </span>
                  ) : undefined
                }
              />
              <SelectField
                label="Fact-checked by"
                labelAside="Optional"
                value={form.reviewedBy}
                options={[
                  { value: "", label: "No reviewer" },
                  ...authorOptions.filter(
                    (option) => option.value !== form.authorDetails,
                  ),
                ]}
                onChange={(e) => set("reviewedBy", e.target.value)}
              />
            </div>
          </Panel>

          <Panel
            title="Search and social"
            description="Leave blank to use the title and summary."
          >
            <div className="flex flex-col gap-5">
              <GooglePreview
                title={effectiveTitle}
                description={effectiveDescription}
                url={displayUrl}
                date={
                  publishDate ? formatDay(publishDate) : undefined
                }
              />
              <TextField
                label="Meta title"
                value={form.metaTitle}
                maxLength={200}
                onChange={(e) => set("metaTitle", e.target.value)}
                placeholder={`${form.title || "Post title"} | Bongoboti Blog`}
                helper={
                  <SeoFieldMeter
                    kind="title"
                    value={effectiveTitle}
                    showWordCount
                  />
                }
              />
              <TextAreaField
                label="Meta description"
                value={form.metaDescription}
                maxLength={400}
                rows={3}
                onChange={(e) => set("metaDescription", e.target.value)}
                placeholder={
                  form.brief ||
                  "What will the reader learn? Include the main keyword."
                }
                helper={
                  <SeoFieldMeter
                    kind="description"
                    value={effectiveDescription}
                    showWordCount
                  />
                }
              />
              <TextField
                label="Focus keywords"
                labelAside="Comma separated"
                value={form.keywords}
                maxLength={1000}
                onChange={(e) => set("keywords", e.target.value)}
                placeholder="jamdani saree, how to choose saree bangladesh"
                helper={<SeoFieldMeter kind="keywords" value={form.keywords} />}
              />
              <details className="border-t border-line pt-4">
                <summary className="cursor-pointer rounded-sm text-ui font-medium text-gray-900">
                  Advanced
                </summary>
                <div className="mt-4 flex flex-col gap-5">
                  <TextField
                    label="Canonical URL"
                    helper="Only if this post is a copy of another page."
                    value={form.canonicalUrl}
                    maxLength={500}
                    onChange={(e) => set("canonicalUrl", e.target.value)}
                    placeholder="https://bongoboti.com/blogs/original-post"
                  />
                  <Switch
                    placement="end"
                    checked={form.noIndex}
                    onChange={(v) => set("noIndex", v)}
                    label="Hide from search engines (noindex)"
                    description="The post stays readable but Google will not list it, and it leaves the sitemap."
                  />
                </div>
              </details>
            </div>
          </Panel>

          <Panel
            title="SEO checklist"
            description="Advice, not required to save."
          >
            <SeoChecklist items={checklist} />
          </Panel>

          <Panel
            title="Shop this article"
            description="Products mentioned in the article. They appear in a box of the same name."
          >
            <ProductPicker
              value={form.relatedProducts}
              onChange={(v) => set("relatedProducts", v)}
            />
          </Panel>
        </aside>
      </div>

      <FormFooter
        status={
          dirty ? (
            <span className="text-amber-800">Unsaved changes</span>
          ) : isEdit ? (
            "All changes saved"
          ) : undefined
        }
      >
        {savedState === "draft" ? (
          <Button disabled={saving} onClick={() => save("draft")}>
            Save draft
          </Button>
        ) : null}
        <Button
          variant="primary"
          loading={saving}
          onClick={() => save("published")}
        >
          {primaryLabel}
        </Button>
      </FormFooter>
    </div>
  );
};

export default AddOrEditBlog;
