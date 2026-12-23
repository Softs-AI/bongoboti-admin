import AdminToggleField from "@/Components/ReusableComponents/AdminToggleField";
import {
  fieldHelperClass,
  fieldLabelClass,
  getFieldClass,
} from "@/Components/ReusableComponents/formFieldStyles";
import {
  Button,
  buttonClass,
  IconButton,
  Panel,
  Skeleton,
} from "@/Components/ui";
import {
  AWS_IMAGE_URL,
  BASE_URL_ADMIN,
  CLIENT_SIDE_URL,
} from "@/environment/environment";
import { ROUTES } from "@/Routes";
import {
  getAdminProductListApi,
  getAdminSingleProductDetailsApi,
} from "@/services/adminProductsServices";
import {
  adminAddNewLandingPageProductApi,
  adminUpdateLandingPageProductApi,
  getLandingPageSingleProductDetailsApi,
} from "@/services/adminLandingPageProductServices";
import { generateLandingPageWithAi } from "@/services/aiLandingPageServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import {
  LandingPageContent,
  LandingTestimonial,
  LandingTextItem,
} from "@/Types/LandingPageProductsTypes";
import { LANDING_ICON_OPTIONS } from "@/utils/landingIconOptions";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { ReactNode, useEffect, useId, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiExternalLink,
  FiImage,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUpload,
  FiX,
  FiZap,
} from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AddOnPickerModal from "./AddOnPickerModal";

/**
 * Create / edit a landing page (design 8).
 *
 * Pick a product, press "Create with AI" and every text section is written in
 * Bangla from the product's data; edit anything, add images, choose add-on
 * products for the order form, save. Legacy pages (designs 1–7) open here too:
 * their old fields are left untouched, and the Design picker switches them to
 * the new layout when the admin is ready.
 */

const NEW_DESIGN = 8;

/* ------------------------------------------------------------------------ */
/* types & defaults                                                          */
/* ------------------------------------------------------------------------ */

interface PickedProduct {
  _id: string;
  id: string;
  name: string;
  slug: string;
  size?: string;
  price: number;
  discountPrice: number;
  mainImageUrl: string;
  isAvailable?: boolean;
  variantCount?: number;
}

const EMPTY_CONTENT: LandingPageContent = {
  accentColor: "#1f5a35",
  announcements: [],
  heroBadge: "",
  heroDescription: "",
  ratingText: "",
  ctaLabel: "",
  stats: [],
  problemsTitle: "",
  problemsSubtitle: "",
  problems: [],
  benefitsTitle: "",
  benefitsSubtitle: "",
  benefits: [],
  ingredientsTitle: "",
  ingredientsSubtitle: "",
  ingredients: [],
  beforeAfterTitle: "",
  beforeAfterSubtitle: "",
  beforeImage: "",
  afterImage: "",
  beforeLabel: "",
  afterLabel: "",
  testimonialsTitle: "",
  testimonialsSubtitle: "",
  testimonials: [],
  showcaseImage: "",
  showcaseSubtitle: "",
  guaranteeTitle: "",
  guaranteeText: "",
  faqTitle: "",
  orderTitle: "",
  orderSubtitle: "",
  showVariants: true,
  addOnTitle: "",
};

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const toPicked = (p: any): PickedProduct => ({
  _id: p?._id,
  id: p?.id,
  name: p?.name,
  slug: p?.slug,
  size: p?.size,
  price: Number(p?.price ?? 0),
  discountPrice: Number(p?.discountPrice ?? 0),
  mainImageUrl: p?.mainImageUrl,
  isAvailable: p?.isAvailable,
  variantCount: Array.isArray(p?.variants) ? p.variants.length : undefined,
});

const imageSrc = (key?: string) =>
  !key ? "" : key.startsWith("http") ? key : `${AWS_IMAGE_URL}/${key}`;

const saveErrorMessage = (error: unknown, fallback: string) =>
  (axios.isAxiosError(error) && error.response?.data?.message) || fallback;

/* ------------------------------------------------------------------------ */
/* small building blocks                                                     */
/* ------------------------------------------------------------------------ */

const inputClass = getFieldClass(false, "px-3 [textarea]:py-2");

/** One section of the form. `id` is the target of the contents list. */
const Card = ({
  title,
  subtitle,
  action,
  children,
  id,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  id?: string;
}) => (
  <Panel
    id={id}
    title={title}
    description={subtitle}
    actions={action}
    className="scroll-mt-28"
  >
    {children}
  </Panel>
);

/** Sections in the order customers meet them on the page. */
const SECTIONS = [
  ["product", "Product"],
  ["hero", "Hero"],
  ["top-bar", "Top bar and trust stats"],
  ["problems", "Problems it solves"],
  ["benefits", "How it works and ingredients"],
  ["before-after", "Before and after"],
  ["reviews", "Customer reviews"],
  ["offer", "Offer card and guarantee"],
  ["faq", "FAQ"],
];

const TextField = ({
  label,
  value,
  onChange,
  placeholder,
  hint,
  multiline,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  multiline?: boolean;
  className?: string;
}) => {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={3}
          className={`${inputClass} resize-y`}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          id={id}
          type="text"
          className={inputClass}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {hint ? <p className={fieldHelperClass}>{hint}</p> : null}
    </div>
  );
};

/** Uploads to S3 the same way every admin form does (signed PUT). */
const uploadImage = async (file: File): Promise<string> => {
  const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-one`, {
    filename: file.name,
    extension: file.name.split(".").pop() || "png",
    contentType: file.type,
  });
  await fetch(res.data.signed_url, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  return res.data?.key;
};

const ImageField = ({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (key: string) => void;
  hint?: string;
}) => {
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <p className={fieldLabelClass}>{label}</p>
      <div className="flex items-center gap-3">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-gray-50">
          {value ? (
            <img
              src={imageSrc(value)}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            <FiImage aria-hidden className="size-5 text-gray-400" />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <label
            className={buttonClass(
              "secondary",
              "sm",
              "cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-brand-600",
            )}
          >
            <FiUpload aria-hidden className="size-3.5" />
            {busy ? "Uploading…" : value ? "Replace" : "Upload"}
            <input
              type="file"
              accept="image/*"
              aria-label={`${label}: upload image`}
              className="sr-only"
              disabled={busy}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setBusy(true);
                try {
                  onChange(await uploadImage(file));
                  toast.success("Image uploaded");
                } catch {
                  toast.error("Upload failed");
                } finally {
                  setBusy(false);
                }
              }}
            />
          </label>
          {value ? (
            <Button
              size="sm"
              variant="danger-soft"
              aria-label={`${label}: remove image`}
              onClick={() => onChange("")}
            >
              Remove
            </Button>
          ) : null}
        </div>
      </div>
      {hint ? <p className={fieldHelperClass}>{hint}</p> : null}
    </div>
  );
};

type FieldSpec<T> = {
  key: keyof T & string;
  label: string;
  kind?: "text" | "textarea" | "icon" | "rating";
  placeholder?: string;
};

/** Edits an array of small objects: add, remove, edit each field. */
function ItemsEditor<T extends object>({
  items,
  onChange,
  fields,
  newItem,
  addLabel,
  max,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  fields: FieldSpec<T>[];
  newItem: () => T;
  addLabel: string;
  max?: number;
}) {
  const update = (index: number, key: keyof T, value: unknown) =>
    onChange(
      items.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );

  return (
    <div className="flex flex-col divide-y divide-line border-t border-line">
      {items.map((item, index) => (
        <div key={index} className="flex items-start gap-2 py-3">
          <span className="mt-2 w-5 shrink-0 text-xs text-gray-500 tabular-nums">
            {index + 1}
          </span>
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 md:grid-cols-12">
            {fields.map((field) => {
              const value = (item as any)[field.key] ?? "";
              const span =
                field.kind === "textarea"
                  ? "md:col-span-12"
                  : field.kind === "icon" || field.kind === "rating"
                    ? "md:col-span-3"
                    : fields.length > 2
                      ? "md:col-span-4"
                      : "md:col-span-12";
              // A list of single lines is already named by its heading.
              const isOnlyField = fields.length === 1;
              const wrap = (control: ReactNode) => (
                <label key={field.key} className={`block min-w-0 ${span}`}>
                  <span
                    className={isOnlyField ? "sr-only" : fieldLabelClass}
                  >
                    {field.label}
                  </span>
                  {control}
                </label>
              );
              if (field.kind === "icon") {
                return wrap(
                  <select
                    className={inputClass}
                    value={value || "check"}
                    onChange={(e) => update(index, field.key, e.target.value)}
                  >
                    {LANDING_ICON_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>,
                );
              }
              if (field.kind === "rating") {
                return wrap(
                  <select
                    className={inputClass}
                    value={value || 5}
                    onChange={(e) =>
                      update(index, field.key, Number(e.target.value))
                    }
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {"★".repeat(n)}
                      </option>
                    ))}
                  </select>,
                );
              }
              return wrap(
                field.kind === "textarea" ? (
                  <textarea
                    rows={2}
                    className={`${inputClass} resize-y`}
                    placeholder={field.placeholder}
                    value={value}
                    onChange={(e) => update(index, field.key, e.target.value)}
                  />
                ) : (
                  <input
                    className={inputClass}
                    placeholder={
                      field.placeholder ?? (isOnlyField ? field.label : undefined)
                    }
                    value={value}
                    onChange={(e) => update(index, field.key, e.target.value)}
                  />
                ),
              );
            })}
          </div>
          <IconButton
            label={`Remove item ${index + 1}`}
            tone="danger"
            onClick={() => onChange(items.filter((_, i) => i !== index))}
          >
            <FiTrash2 className="size-4" />
          </IconButton>
        </div>
      ))}
      {!max || items.length < max ? (
        <div className="pt-3">
          <Button
            size="sm"
            icon={<FiPlus aria-hidden />}
            onClick={() => onChange([...items, newItem()])}
          >
            {addLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/** Search the catalogue by name or SKU and pick a product. */
const ProductSearch = ({
  onPick,
  excludeIds = [],
  placeholder,
}: {
  onPick: (product: AdminSingleProductType) => void;
  excludeIds?: string[];
  placeholder: string;
}) => {
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setQuery(term.trim()), 350);
    return () => clearTimeout(timer);
  }, [term]);

  const isCode = /^gmk-|^\d+$/i.test(query);
  const { api, getKey } = getAdminProductListApi({
    name: isCode ? "" : query,
    id: isCode ? query : "",
    size: 8,
    page: 1,
  } as any);
  const { data, isFetching } = useQuery(getKey(), api, {
    enabled: query.length >= 2,
    refetchOnWindowFocus: false,
  });
  const results = (data?.results ?? []).filter(
    (p: AdminSingleProductType) => !excludeIds.includes(p._id),
  );

  return (
    <div className="relative">
      <FiSearch
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400"
      />
      <input
        className={getFieldClass(false, "pr-3 pl-9")}
        placeholder={placeholder}
        aria-label={placeholder}
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      {query.length >= 2 ? (
        <div className="absolute z-30 mt-1 max-h-80 w-full overflow-y-auto rounded-lg border border-line bg-white shadow-lg">
          {isFetching ? (
            <p className="p-3 text-sm text-gray-500">Searching…</p>
          ) : results.length ? (
            results.map((p: AdminSingleProductType) => (
              <button
                type="button"
                key={p._id}
                onClick={() => {
                  onPick(p);
                  setTerm("");
                  setQuery("");
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 border-b border-line px-3 py-2 text-left transition-colors last:border-0 hover:bg-gray-50 focus-visible:-outline-offset-2"
              >
                <img
                  src={imageSrc(p.mainImageUrl)}
                  alt=""
                  className="size-9 shrink-0 rounded-md border border-line object-cover"
                />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-1 text-[13px] font-medium text-gray-900">
                    {p.name}
                  </span>
                  <span className="text-xs text-gray-500">
                    {p.id} · ৳{p.discountPrice || p.price}
                    {p.isAvailable === false ? " · out of stock" : ""}
                  </span>
                </span>
              </button>
            ))
          ) : (
            <p className="p-3 text-sm text-gray-500">No products found</p>
          )}
        </div>
      ) : null}
    </div>
  );
};

const ProductRow = ({
  product,
  onRemove,
  extra,
}: {
  product: PickedProduct;
  onRemove?: () => void;
  extra?: ReactNode;
}) => (
  <div className="flex items-center gap-3 py-1">
    <img
      src={imageSrc(product.mainImageUrl)}
      alt=""
      className="size-10 shrink-0 rounded-md border border-line object-cover"
    />
    <div className="min-w-0 flex-1">
      <p className="line-clamp-1 text-[13px] font-medium text-gray-900">
        {product.name}
      </p>
      <p className="text-xs text-gray-500">
        {product.id} · ৳{product.discountPrice || product.price}
        {product.isAvailable === false ? (
          <span className="text-red-700"> · out of stock</span>
        ) : null}
      </p>
      {extra}
    </div>
    {onRemove ? (
      <IconButton label={`Remove ${product.name}`} onClick={onRemove}>
        <FiX className="size-4" />
      </IconButton>
    ) : null}
  </div>
);

/* ------------------------------------------------------------------------ */
/* the editor                                                                */
/* ------------------------------------------------------------------------ */

interface Props {
  type: "new" | "edit";
  /** The page's slug when editing. */
  landingSlug?: string;
}

const LandingPageEditor = ({ type, landingSlug = "" }: Props) => {
  const navigate = useNavigate();
  const presetProductCode =
    new URLSearchParams(useLocation().search).get("productId") ?? "";

  const [product, setProduct] = useState<PickedProduct | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(type === "edit");
  const [punchLine, setPunchLine] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [selectedTheme, setSelectedTheme] = useState(NEW_DESIGN);
  const [faqs, setFaqs] = useState<{ question: string; answer: string }[]>([]);
  const [addOns, setAddOns] = useState<PickedProduct[]>([]);
  const [content, setContent] = useState<LandingPageContent>(EMPTY_CONTENT);
  const [aiNotes, setAiNotes] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [importingReviews, setImportingReviews] = useState(false);
  const [addOnPickerOpen, setAddOnPickerOpen] = useState(false);

  const set = <K extends keyof LandingPageContent>(
    key: K,
    value: LandingPageContent[K],
  ) => setContent((current) => ({ ...current, [key]: value }));

  /* ---------------------------- load (edit) ---------------------------- */
  const { api: pageApi, getKey: pageKey } =
    getLandingPageSingleProductDetailsApi(landingSlug);
  const { isLoading: pageLoading } = useQuery(pageKey(), pageApi, {
    enabled: type === "edit" && Boolean(landingSlug),
    refetchOnWindowFocus: false,
    onSuccess: (data) => {
      const page: any = data?.result;
      if (!page) return;
      if (page.productDetails) setProduct(toPicked(page.productDetails));
      setTitle(page.title ?? "");
      setSlug(page.slug ?? "");
      setPunchLine(page.punchLine ?? "");
      setImageUrl(page.imageUrl ?? "");
      setSelectedTheme(Number(page.selectedTheme) || 1);
      setFaqs(
        (page.generalQuestions ?? []).map((q: any) => ({
          question: q.question ?? "",
          answer: q.answer ?? "",
        })),
      );
      setAddOns((page.relatedProducts ?? []).map(toPicked));
      setContent({ ...EMPTY_CONTENT, ...(page.content ?? {}) });
    },
  });

  /* ----------------- preset product (from the products table) ----------------- */
  const { api: presetApi, getKey: presetKey } =
    getAdminSingleProductDetailsApi(presetProductCode);
  useQuery(presetKey(), presetApi, {
    enabled: type === "new" && Boolean(presetProductCode),
    refetchOnWindowFocus: false,
    onSuccess: (data: any) => {
      if (data?.result) pickProduct(data.result);
    },
  });

  const pickProduct = (p: any) => {
    const picked = toPicked(p);
    setProduct(picked);
    setTitle((current) => current || picked.name);
    if (!slugTouched) setSlug(toSlug(picked.slug || picked.name));
    setAddOns((current) => current.filter((a) => a._id !== picked._id));
  };

  useEffect(() => {
    if (!slugTouched && title && !product) setSlug(toSlug(title));
  }, [title, slugTouched, product]);

  /* -------------------------------- AI -------------------------------- */
  const runAi = async () => {
    if (!product) return toast.error("Pick a product first");
    setAiBusy(true);
    const toastId = toast.loading("Writing your landing page…");
    try {
      // The list endpoint omits the long text fields the AI needs.
      const full: any = (
        await axios.get(`${BASE_URL_ADMIN}/products/single/${product.id}`)
      ).data?.result;
      const asList = (v: any) =>
        Array.isArray(v)
          ? v
          : String(v ?? "")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);

      const ai = await generateLandingPageWithAi({
        name: full?.name ?? product.name,
        brand: full?.brand,
        category: full?.productCategory,
        size: full?.size,
        price: Number(full?.price ?? product.price),
        discountPrice: Number(full?.discountPrice ?? product.discountPrice),
        details: full?.details,
        description: full?.productDescription,
        ingredients: full?.ingredients,
        howToUse: full?.howToUse,
        occasions: asList(full?.occasion),
        fabrics: asList(full?.fabric),
        notes: aiNotes,
      });

      setTitle(ai.title || product.name);
      setPunchLine(ai.punchLine);
      setFaqs(ai.faqs);
      setSelectedTheme(NEW_DESIGN);
      setContent((current) => ({
        ...current,
        heroBadge: ai.heroBadge,
        heroDescription: ai.heroDescription,
        ratingText: ai.ratingText,
        ctaLabel: ai.ctaLabel,
        announcements: ai.announcements,
        stats: ai.stats,
        problemsTitle: ai.problemsTitle,
        problemsSubtitle: ai.problemsSubtitle,
        problems: ai.problems,
        benefitsTitle: ai.benefitsTitle,
        benefitsSubtitle: ai.benefitsSubtitle,
        benefits: ai.benefits,
        ingredientsTitle: ai.ingredientsTitle,
        ingredientsSubtitle: ai.ingredientsSubtitle,
        ingredients: ai.ingredients,
        beforeAfterTitle: ai.beforeAfterTitle,
        beforeAfterSubtitle: ai.beforeAfterSubtitle,
        testimonialsTitle: ai.testimonialsTitle,
        testimonialsSubtitle: ai.testimonialsSubtitle,
        showcaseSubtitle: ai.showcaseSubtitle,
        guaranteeTitle: ai.guaranteeTitle,
        guaranteeText: ai.guaranteeText,
        faqTitle: ai.faqTitle,
        orderTitle: ai.orderTitle,
        orderSubtitle: ai.orderSubtitle,
        addOnTitle: ai.addOnTitle,
      }));
      toast.success("Done — review the copy, then save", { id: toastId });
    } catch (error: any) {
      toast.error(error?.message ?? "AI generation failed", { id: toastId });
    } finally {
      setAiBusy(false);
    }
  };

  /* ------------------------------ reviews ------------------------------ */
  const importReviews = async () => {
    if (!product) return toast.error("Pick a product first");
    setImportingReviews(true);
    try {
      const res = await axios.get(`${BASE_URL_ADMIN}/review/get-all`, {
        params: { productId: product._id, isApproved: true, size: 12, page: 1 },
      });
      const reviews: LandingTestimonial[] = (res.data?.reviews ?? [])
        .filter((r: any) => r?.reviewMessage?.trim())
        .slice(0, 6)
        .map((r: any) => ({
          name: r.reviewerName ?? "",
          location: "",
          text: r.reviewMessage,
          rating: Math.max(1, Math.min(5, Number(r.rating) || 5)),
        }));
      if (!reviews.length) {
        toast("No approved reviews for this product yet");
        return;
      }
      set("testimonials", reviews);
      toast.success(`Imported ${reviews.length} reviews`);
    } catch {
      toast.error("Couldn't load reviews");
    } finally {
      setImportingReviews(false);
    }
  };

  /* -------------------------------- save -------------------------------- */
  const { api: createApi } = adminAddNewLandingPageProductApi();
  const { mutateAsync: createPage } = useMutation(createApi);
  const { api: updateApi } = adminUpdateLandingPageProductApi(landingSlug);
  const { mutateAsync: updatePage } = useMutation(updateApi);

  const canSave = Boolean(product && title.trim() && slug.trim());

  const handleSave = async () => {
    if (!canSave || !product) {
      return toast.error("Pick a product and fill in the title and link");
    }
    const payload = {
      productDetails: product._id,
      id: product.id,
      slug: toSlug(slug),
      title: title.trim(),
      punchLine: punchLine.trim() || title.trim(),
      imageUrl,
      selectedTheme,
      generalQuestions: faqs.filter((q) => q.question.trim() && q.answer.trim()),
      relatedProducts: addOns.map((a) => a._id),
      content: {
        ...content,
        announcements: content.announcements.filter((a) => a.trim()),
      },
    };
    setSaving(true);
    try {
      if (type === "new") {
        await createPage(payload);
        toast.success("Landing page created");
      } else {
        await updatePage(payload);
        toast.success("Landing page saved");
      }
      if (type === "new" || payload.slug !== landingSlug) {
        navigate(ROUTES.PRODUCTS.LANDING_EDIT(payload.slug), { replace: true });
      }
    } catch (error) {
      toast.error(saveErrorMessage(error, "Couldn't save the landing page"));
    } finally {
      setSaving(false);
    }
  };

  const liveUrl = `${CLIENT_SIDE_URL}/landingpage/${landingSlug || toSlug(slug)}`;
  const isLegacy = selectedTheme !== NEW_DESIGN;
  const addOnIds = useMemo(() => addOns.map((a) => a._id), [addOns]);

  if (type === "edit" && pageLoading) {
    return (
      <div role="status" aria-label="Loading" className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  /* -------------------------------- UI -------------------------------- */
  return (
    <div className="pb-10">
      <div className="sticky -top-4 z-20 -mx-4 -mt-4 mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas px-4 py-3 lg:-top-6 lg:-mx-6 lg:-mt-6 lg:px-6">
        <div className="min-w-0 flex-1 basis-60">
          <Link
            to={ROUTES.PRODUCTS.LANDING("1")}
            className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-900"
          >
            <FiArrowLeft aria-hidden className="size-3.5" /> Landing pages
          </Link>
          <h1 className="truncate text-lg font-semibold text-gray-900">
            {type === "new" ? "New landing page" : title || "Edit landing page"}
          </h1>
          <p className="truncate text-xs text-gray-500">
            /landingpage/{toSlug(slug) || "…"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {type === "edit" ? (
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              className={buttonClass("secondary", "md")}
            >
              <FiExternalLink aria-hidden className="size-3.5" /> View page
            </a>
          ) : null}
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={saving || !canSave}
          >
            {saving ? "Saving…" : type === "new" ? "Create page" : "Save changes"}
          </Button>
        </div>
      </div>

      {isLegacy ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span>
            This page uses the old design {selectedTheme}. The sections below
            only appear on the new design.
          </span>
          <Button size="sm" onClick={() => setSelectedTheme(NEW_DESIGN)}>
            Switch to the new design
          </Button>
        </div>
      ) : null}

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* ------------------------------- main column ------------------------------- */}
        <div className="flex min-w-0 flex-col gap-4">
          <Card
            id="product" title="Product"
            subtitle="The product this page sells. Its variants appear in the order form automatically."
          >
            {product ? (
              <ProductRow
                product={product}
                extra={
                  product.variantCount ? (
                    <p className="text-xs text-gray-500">
                      {product.variantCount} other variant
                      {product.variantCount === 1 ? "" : "s"} will be selectable
                    </p>
                  ) : null
                }
              />
            ) : null}
            <div className={product ? "mt-3" : ""}>
              <ProductSearch
                onPick={pickProduct}
                placeholder={
                  product
                    ? "Change product: search name or SKU"
                    : "Search product by name or SKU (e.g. GMK-P1553)"
                }
              />
            </div>
          </Card>

          {/* AI creator */}
          <Card
            title="Create with AI"
            subtitle="Writes every section in Bangla from the product's details: headline, problems, benefits, ingredients, FAQ and more. It replaces the current copy; images, add-ons and reviews stay as they are."
          >
            <TextField
              label="Notes for the AI (optional)"
              value={aiNotes}
              onChange={setAiNotes}
              multiline
              placeholder="e.g. Eid offer: free delivery this week. Target: wedding guests, first-time buyers. Friendly tone."
            />
            <Button
              className="mt-3"
              icon={<FiZap aria-hidden />}
              onClick={runAi}
              loading={aiBusy}
              disabled={aiBusy || !product}
            >
              {aiBusy ? "Writing…" : "Generate page"}
            </Button>
          </Card>

          <Card
            id="hero" title="Hero"
            subtitle="The first screen customers see."
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextField
                label="Page title (headline)"
                value={title}
                onChange={setTitle}
                placeholder="Dhakai Jamdani Saree"
              />
              <TextField
                label="Page link"
                value={slug}
                onChange={(v) => {
                  setSlugTouched(true);
                  setSlug(v);
                }}
                hint={`bongoboti.com/landingpage/${toSlug(slug) || "…"}`}
              />
              <TextField
                label="Highlight line (under the title)"
                value={punchLine}
                onChange={setPunchLine}
                placeholder="ক্লিনজিং এর সাথে পান গ্লাস স্কিন এর গ্লো!"
              />
              <TextField
                label="Badge"
                value={content.heroBadge}
                onChange={(v) => set("heroBadge", v)}
                placeholder="অরিজিনাল কোরিয়ান ক্লিনজার"
              />
              <TextField
                className="md:col-span-2"
                label="Short description"
                value={content.heroDescription}
                onChange={(v) => set("heroDescription", v)}
                multiline
              />
              <TextField
                label="Rating line"
                value={content.ratingText}
                onChange={(v) => set("ratingText", v)}
                placeholder="৫.০ — বেস্ট সেলিং কোরিয়ান ক্লিনজার"
              />
              <TextField
                label="Order button label"
                value={content.ctaLabel}
                onChange={(v) => set("ctaLabel", v)}
                placeholder="এখনই অর্ডার করুন"
              />
              <ImageField
                label="Hero image"
                value={imageUrl}
                onChange={setImageUrl}
                hint="Leave empty to use the product photo."
              />
            </div>
          </Card>

          <Card id="top-bar" title="Top bar & trust stats">
            <h3 className={fieldLabelClass}>Announcement bar</h3>
            <ItemsEditor<{ text: string }>
              items={content.announcements.map((text) => ({ text }))}
              onChange={(items) =>
                set(
                  "announcements",
                  items.map((i) => i.text),
                )
              }
              fields={[{ key: "text", label: "e.g. ১০০% অরিজিনাল কোরিয়ান প্রোডাক্ট" }]}
              newItem={() => ({ text: "" })}
              addLabel="Add line"
              max={5}
            />
            <h3 className={`${fieldLabelClass} mt-6`}>Stats band (4 work best)</h3>
            <ItemsEditor
              items={content.stats}
              onChange={(items) => set("stats", items)}
              fields={[
                { key: "icon", label: "Icon", kind: "icon" },
                { key: "value", label: "Value (e.g. ১০০%)" },
                { key: "label", label: "Label (e.g. অরিজিনাল কোরিয়ান)" },
              ]}
              newItem={() => ({ icon: "star", value: "", label: "" })}
              addLabel="Add stat"
              max={4}
            />
          </Card>

          <Card id="problems" title="Problems it solves">
            <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextField
                label="Section title"
                value={content.problemsTitle}
                onChange={(v) => set("problemsTitle", v)}
                placeholder="ত্বকের এই সমস্যাগুলো কি আপনারও?"
              />
              <TextField
                label="Subtitle"
                value={content.problemsSubtitle}
                onChange={(v) => set("problemsSubtitle", v)}
              />
            </div>
            <ItemsEditor<LandingTextItem>
              items={content.problems}
              onChange={(items) => set("problems", items)}
              fields={[
                { key: "title", label: "Problem" },
                { key: "description", label: "One line about it", kind: "textarea" },
              ]}
              newItem={() => ({ title: "", description: "" })}
              addLabel="Add problem"
            />
          </Card>

          <Card id="benefits" title="How it works & ingredients">
            <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextField
                label="Benefits title"
                value={content.benefitsTitle}
                onChange={(v) => set("benefitsTitle", v)}
                placeholder="যেভাবে কাজ করে"
              />
              <TextField
                label="Subtitle"
                value={content.benefitsSubtitle}
                onChange={(v) => set("benefitsSubtitle", v)}
              />
            </div>
            <ItemsEditor<LandingTextItem>
              items={content.benefits}
              onChange={(items) => set("benefits", items)}
              fields={[
                { key: "icon", label: "Icon", kind: "icon" },
                { key: "title", label: "Benefit" },
                { key: "description", label: "Explanation", kind: "textarea" },
              ]}
              newItem={() => ({ icon: "sparkle", title: "", description: "" })}
              addLabel="Add benefit"
            />
            <div className="mt-6 mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextField
                label="Ingredients title"
                value={content.ingredientsTitle}
                onChange={(v) => set("ingredientsTitle", v)}
                placeholder="যা যা আছে ভেতরে"
              />
              <TextField
                label="Subtitle"
                value={content.ingredientsSubtitle}
                onChange={(v) => set("ingredientsSubtitle", v)}
              />
            </div>
            <ItemsEditor<LandingTextItem>
              items={content.ingredients}
              onChange={(items) => set("ingredients", items)}
              fields={[
                { key: "title", label: "Ingredient" },
                { key: "description", label: "What it does", kind: "textarea" },
              ]}
              newItem={() => ({ title: "", description: "" })}
              addLabel="Add ingredient"
            />
          </Card>

          <Card
            id="before-after" title="Before & after"
            subtitle="Shown as a drag-to-compare slider. Both images are needed; use real customer photos."
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextField
                label="Section title"
                value={content.beforeAfterTitle}
                onChange={(v) => set("beforeAfterTitle", v)}
                placeholder="ব্যবহারের আগে ও পরে"
              />
              <TextField
                label="Subtitle"
                value={content.beforeAfterSubtitle}
                onChange={(v) => set("beforeAfterSubtitle", v)}
              />
              <ImageField
                label="Before image"
                value={content.beforeImage}
                onChange={(v) => set("beforeImage", v)}
              />
              <ImageField
                label="After image"
                value={content.afterImage}
                onChange={(v) => set("afterImage", v)}
              />
              <TextField
                label="Before label"
                value={content.beforeLabel}
                onChange={(v) => set("beforeLabel", v)}
                placeholder="ব্যবহারের আগে"
              />
              <TextField
                label="After label"
                value={content.afterLabel}
                onChange={(v) => set("afterLabel", v)}
                placeholder="গ্লাস স্কিন গ্লো"
              />
            </div>
          </Card>

          <Card
            id="reviews" title="Customer reviews"
            subtitle="Import the product's real, approved reviews, then edit or trim as needed."
            action={
              <Button
                size="sm"
                onClick={importReviews}
                disabled={importingReviews || !product}
              >
                {importingReviews ? "Importing…" : "Import reviews"}
              </Button>
            }
          >
            <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextField
                label="Section title"
                value={content.testimonialsTitle}
                onChange={(v) => set("testimonialsTitle", v)}
                placeholder="ক্রেতাদের অভিজ্ঞতা"
              />
              <TextField
                label="Subtitle"
                value={content.testimonialsSubtitle}
                onChange={(v) => set("testimonialsSubtitle", v)}
              />
            </div>
            <ItemsEditor<LandingTestimonial>
              items={content.testimonials}
              onChange={(items) => set("testimonials", items)}
              fields={[
                { key: "name", label: "Name" },
                { key: "location", label: "City" },
                { key: "rating", label: "Rating", kind: "rating" },
                { key: "text", label: "Review", kind: "textarea" },
              ]}
              newItem={() => ({ name: "", location: "", text: "", rating: 5 })}
              addLabel="Add review"
              max={6}
            />
          </Card>

          <Card id="offer" title="Offer card & guarantee">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <ImageField
                label="Offer card image"
                value={content.showcaseImage}
                onChange={(v) => set("showcaseImage", v)}
                hint="A lifestyle or range photo. Empty uses the product photo."
              />
              <TextField
                label="Offer card line"
                value={content.showcaseSubtitle}
                onChange={(v) => set("showcaseSubtitle", v)}
                multiline
              />
              <TextField
                label="Guarantee title"
                value={content.guaranteeTitle}
                onChange={(v) => set("guaranteeTitle", v)}
                placeholder="১০০% অরিজিনাল প্রোডাক্টের নিশ্চয়তা"
              />
              <TextField
                label="Guarantee text"
                value={content.guaranteeText}
                onChange={(v) => set("guaranteeText", v)}
                multiline
              />
            </div>
          </Card>

          <Card id="faq" title="FAQ">
            <TextField
              className="mb-3"
              label="Section title"
              value={content.faqTitle}
              onChange={(v) => set("faqTitle", v)}
              placeholder="সাধারণ কিছু প্রশ্ন"
            />
            <ItemsEditor<{ question: string; answer: string }>
              items={faqs}
              onChange={setFaqs}
              fields={[
                { key: "question", label: "Question" },
                { key: "answer", label: "Answer", kind: "textarea" },
              ]}
              newItem={() => ({ question: "", answer: "" })}
              addLabel="Add question"
            />
          </Card>
        </div>

        {/* ------------------------------- side column ------------------------------- */}
        <div className="flex min-w-0 flex-col gap-4">
          <nav aria-label="Page sections" className="hidden xl:block">
            <h2 className="mb-1.5 text-xs font-medium text-gray-700">
              Sections, in page order
            </h2>
            <ul className="m-0 list-none border-l border-line">
              {SECTIONS.map(([id, label]) => (
                <li key={id} className="m-0">
                  <a
                    href={`#${id}`}
                    className="block py-1 pl-3 text-[13px] text-gray-500 transition-colors hover:text-gray-900"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <Card title="Design">
            <label htmlFor="landing-layout" className={fieldLabelClass}>
              Layout
            </label>
            <select
              id="landing-layout"
              className={inputClass}
              value={selectedTheme}
              onChange={(e) => setSelectedTheme(Number(e.target.value))}
            >
              <option value={NEW_DESIGN}>New design (recommended)</option>
              {[1, 2, 3, 4, 6, 7].map((n) => (
                <option key={n} value={n}>
                  Old design {n}
                </option>
              ))}
            </select>
            <p className={`${fieldLabelClass} mt-4`}>Brand colour</p>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Brand colour picker"
                value={content.accentColor || "#1f5a35"}
                onChange={(e) => set("accentColor", e.target.value)}
                className="h-9 w-12 shrink-0 cursor-pointer rounded-md border border-gray-300 bg-white p-1"
              />
              <input
                aria-label="Brand colour hex code"
                className={inputClass}
                value={content.accentColor}
                onChange={(e) => set("accentColor", e.target.value)}
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {["#1f5a35", "#700c25", "#9d174d", "#1e3a8a", "#0f766e", "#111827"].map(
                (color) => (
                  <button
                    type="button"
                    key={color}
                    title={color}
                    aria-label={`Use colour ${color}`}
                    aria-pressed={content.accentColor === color}
                    onClick={() => set("accentColor", color)}
                    className="size-6 cursor-pointer rounded-full border-2 border-white ring-1 ring-gray-300 aria-pressed:ring-2 aria-pressed:ring-gray-900"
                    style={{ background: color }}
                  />
                ),
              )}
            </div>
          </Card>

          <Card
            title="Order form"
            subtitle="Customers can buy the main product (any variant) plus add-ons in one order."
          >
            <div className="flex flex-col gap-3">
              <AdminToggleField
                label="Show variants"
                description="Let customers pick a size/variant"
                checked={content.showVariants !== false}
                onChange={(v) => set("showVariants", v)}
              />
              <TextField
                label="Form title"
                value={content.orderTitle}
                onChange={(v) => set("orderTitle", v)}
                placeholder="অর্ডার করতে নিচের ফর্মটি পূরণ করুন"
              />
              <TextField
                label="Form subtitle"
                value={content.orderSubtitle}
                onChange={(v) => set("orderSubtitle", v)}
              />
              <TextField
                label="Add-ons heading"
                value={content.addOnTitle}
                onChange={(v) => set("addOnTitle", v)}
                placeholder="সাথে নিতে পারেন"
              />

              <div>
                <h3 className={fieldLabelClass}>
                  Add-on products ({addOns.length})
                </h3>
                <Button
                  size="sm"
                  icon={<FiPlus aria-hidden />}
                  onClick={() => setAddOnPickerOpen(true)}
                >
                  {addOns.length ? "Add or remove products" : "Add products"}
                </Button>
                <div className="mt-2 flex flex-col gap-2">
                  {addOns.map((addOn) => (
                    <ProductRow
                      key={addOn._id}
                      product={addOn}
                      onRemove={() =>
                        setAddOns((current) =>
                          current.filter((a) => a._id !== addOn._id),
                        )
                      }
                    />
                  ))}
                  {!addOns.length ? (
                    <p className="text-xs text-gray-500">
                      No add-ons yet. Out-of-stock add-ons are hidden from
                      customers automatically.
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </Card>

          <AddOnPickerModal
            open={addOnPickerOpen}
            onClose={() => setAddOnPickerOpen(false)}
            selectedIds={addOnIds}
            mainProductId={product?._id}
            onToggle={(picked, add) =>
              setAddOns((current) =>
                add
                  ? current.some((a) => a._id === picked._id)
                    ? current
                    : [...current, toPicked(picked)]
                  : current.filter((a) => a._id !== picked._id),
              )
            }
          />

          <p className="text-xs text-gray-500">
            Tip: empty sections are hidden on the page, so you only fill what you
            have. Delivery charge and cash on delivery / bKash are added to the
            form automatically.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LandingPageEditor;
