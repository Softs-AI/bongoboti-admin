import AdminToggleField from "@/Components/ReusableComponents/AdminToggleField";
import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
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
import { ReactNode, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiExternalLink,
  FiImage,
  FiLayers,
  FiMessageSquare,
  FiPackage,
  FiPlus,
  FiSave,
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

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20";
const labelClass = "mb-1 block text-xs font-semibold text-gray-700";

const Card = ({
  title,
  subtitle,
  icon,
  action,
  children,
  id,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  id?: string;
}) => (
  <section
    id={id}
    className="scroll-mt-24 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
  >
    <header className="flex items-start justify-between gap-2 border-b border-gray-100 bg-gray-50/60 px-4 py-2.5">
      <div className="flex items-start gap-2.5">
        {icon ? (
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#8a1538]/10 text-[#8a1538]">
            {icon}
          </span>
        ) : null}
        <div>
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
          {subtitle ? (
            <p className="mt-0.5 text-[11px] text-gray-500">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {action}
    </header>
    <div className="p-4">{children}</div>
  </section>
);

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
}) => (
  <div className={className}>
    {label ? <label className={labelClass}>{label}</label> : null}
    {multiline ? (
      <textarea
        rows={2}
        className={`${inputClass} resize-y`}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : (
      <input
        type="text"
        className={inputClass}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    )}
    {hint ? <p className="mt-1 text-[10px] text-gray-400">{hint}</p> : null}
  </div>
);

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
      <label className={labelClass}>{label}</label>
      <div className="flex items-center gap-3">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50">
          {value ? (
            <img
              src={imageSrc(value)}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            <FiImage className="size-5 text-gray-300" />
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/5">
            <FiUpload className="size-3.5" />
            {busy ? "Uploading…" : value ? "Replace" : "Upload"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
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
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-left text-[11px] font-medium text-rose-600 hover:underline"
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>
      {hint ? <p className="mt-1 text-[10px] text-gray-400">{hint}</p> : null}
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
    <div className="flex flex-col gap-2">
      {items.map((item, index) => (
        <div
          key={index}
          className="flex items-start gap-2 rounded-lg border border-gray-200 bg-gray-50/50 p-2.5"
        >
          <span className="mt-2 w-5 shrink-0 text-center text-[10px] font-bold text-gray-400">
            {index + 1}
          </span>
          <div className="grid flex-1 grid-cols-1 gap-2 md:grid-cols-12">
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
              if (field.kind === "icon") {
                return (
                  <select
                    key={field.key}
                    className={`${inputClass} ${span}`}
                    value={value || "check"}
                    onChange={(e) => update(index, field.key, e.target.value)}
                    title={field.label}
                  >
                    {LANDING_ICON_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                );
              }
              if (field.kind === "rating") {
                return (
                  <select
                    key={field.key}
                    className={`${inputClass} ${span}`}
                    value={value || 5}
                    onChange={(e) =>
                      update(index, field.key, Number(e.target.value))
                    }
                    title={field.label}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {"★".repeat(n)}
                      </option>
                    ))}
                  </select>
                );
              }
              return field.kind === "textarea" ? (
                <textarea
                  key={field.key}
                  rows={2}
                  className={`${inputClass} ${span} resize-y`}
                  placeholder={field.placeholder ?? field.label}
                  value={value}
                  onChange={(e) => update(index, field.key, e.target.value)}
                />
              ) : (
                <input
                  key={field.key}
                  className={`${inputClass} ${span}`}
                  placeholder={field.placeholder ?? field.label}
                  value={value}
                  onChange={(e) => update(index, field.key, e.target.value)}
                />
              );
            })}
          </div>
          <button
            type="button"
            title="Remove"
            onClick={() => onChange(items.filter((_, i) => i !== index))}
            className="mt-1 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <FiTrash2 className="size-3.5" />
          </button>
        </div>
      ))}
      {!max || items.length < max ? (
        <button
          type="button"
          onClick={() => onChange([...items, newItem()])}
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:border-[#8a1538] hover:text-[#8a1538]"
        >
          <FiPlus className="size-3.5" /> {addLabel}
        </button>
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
      <FiSearch className="pointer-events-none absolute left-3 top-2.5 size-4 text-gray-400" />
      <input
        className={`${inputClass} pl-9`}
        placeholder={placeholder}
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      {query.length >= 2 ? (
        <div className="absolute z-30 mt-1 max-h-80 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-xl">
          {isFetching ? (
            <p className="p-3 text-xs text-gray-400">Searching…</p>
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
                className="flex w-full cursor-pointer items-center gap-2.5 border-b border-gray-50 px-3 py-2 text-left transition last:border-0 hover:bg-[#8a1538]/5"
              >
                <img
                  src={imageSrc(p.mainImageUrl)}
                  alt=""
                  className="size-9 shrink-0 rounded border border-gray-100 object-cover"
                />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-1 text-xs font-semibold text-gray-800">
                    {p.name}
                  </span>
                  <span className="text-[11px] text-gray-500">
                    {p.id} · ৳{p.discountPrice || p.price}
                    {p.isAvailable === false ? " · out of stock" : ""}
                  </span>
                </span>
              </button>
            ))
          ) : (
            <p className="p-3 text-xs text-gray-400">No products found</p>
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
  <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-2.5">
    <img
      src={imageSrc(product.mainImageUrl)}
      alt=""
      className="size-11 shrink-0 rounded border border-gray-100 object-cover"
    />
    <div className="min-w-0 flex-1">
      <p className="line-clamp-1 text-xs font-semibold text-gray-800">
        {product.name}
      </p>
      <p className="text-[11px] text-gray-500">
        {product.id} · ৳{product.discountPrice || product.price}
        {product.isAvailable === false ? (
          <span className="ml-1 font-semibold text-rose-600">· out of stock</span>
        ) : null}
      </p>
      {extra}
    </div>
    {onRemove ? (
      <button
        type="button"
        title="Remove"
        onClick={onRemove}
        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
      >
        <FiX className="size-4" />
      </button>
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

  if (type === "edit" && pageLoading) return <SpinnerLoader />;

  /* -------------------------------- UI -------------------------------- */
  return (
    <div className="flex flex-col gap-3 pb-10">
      {/* header */}
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white/95 p-3 shadow-sm backdrop-blur">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to={ROUTES.PRODUCTS.LANDING("1")}
            title="Back to landing pages"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/5 hover:text-[#8a1538]"
          >
            <FiArrowLeft />
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-gray-900 md:text-lg">
              {type === "new" ? "New landing page" : title || "Edit landing page"}
            </h1>
            <p className="truncate font-mono text-[11px] text-gray-500">
              /landingpage/{toSlug(slug) || "…"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {type === "edit" ? (
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
            >
              <FiExternalLink className="size-3.5" /> View page
            </a>
          ) : null}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !canSave}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#8a1538] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
          >
            <FiSave />
            {saving ? "Saving…" : type === "new" ? "Create page" : "Save changes"}
          </button>
        </div>
      </div>

      {isLegacy ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          <span>
            This page uses the old design {selectedTheme}. The sections below
            only appear on the new design.
          </span>
          <button
            type="button"
            onClick={() => setSelectedTheme(NEW_DESIGN)}
            className="cursor-pointer rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
          >
            Switch to the new design
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-12 gap-3">
        {/* ------------------------------- main column ------------------------------- */}
        <div className="col-span-12 flex flex-col gap-3 xl:col-span-8">
          <Card
            title="1. Product"
            subtitle="The product this page sells. Its variants appear in the order form automatically."
            icon={<FiPackage className="size-3.5" />}
          >
            {product ? (
              <ProductRow
                product={product}
                extra={
                  product.variantCount ? (
                    <p className="text-[11px] font-medium text-emerald-700">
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
                    ? "Change product — search name or SKU"
                    : "Search product by name or SKU (e.g. GMK-P1553)"
                }
              />
            </div>
          </Card>

          {/* AI creator */}
          <section className="overflow-hidden rounded-xl border border-[#8a1538]/30 bg-gradient-to-br from-[#8a1538]/10 via-white to-amber-50 p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#8a1538] text-white shadow">
                  <FiZap className="size-5" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-gray-900">
                    Create with AI
                  </h2>
                  <p className="mt-0.5 max-w-md text-[11px] text-gray-600">
                    Writes every section in Bangla from the product&apos;s
                    details — headline, problems, benefits, ingredients, FAQ and
                    more. It replaces the current copy; images, add-ons and
                    reviews stay as they are.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={runAi}
                disabled={aiBusy || !product}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#8a1538] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                {aiBusy ? (
                  <>
                    <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Writing…
                  </>
                ) : (
                  <>
                    <FiZap /> Generate page
                  </>
                )}
              </button>
            </div>
            <TextField
              className="mt-3"
              label="Notes for the AI (optional)"
              value={aiNotes}
              onChange={setAiNotes}
              multiline
              placeholder="e.g. Eid offer: free delivery this week. Target: wedding guests, first-time buyers. Friendly tone."
            />
          </section>

          <Card
            title="2. Hero"
            subtitle="The first screen customers see."
            icon={<FiLayers className="size-3.5" />}
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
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

          <Card title="3. Top bar & trust stats" icon={<FiLayers className="size-3.5" />}>
            <label className={labelClass}>Announcement bar</label>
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
            <label className={`${labelClass} mt-4`}>Stats band (4 work best)</label>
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

          <Card title="4. Problems it solves" icon={<FiLayers className="size-3.5" />}>
            <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-2">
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

          <Card title="5. How it works & ingredients" icon={<FiLayers className="size-3.5" />}>
            <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-2">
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
            <div className="mb-3 mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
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
            title="6. Before & after"
            subtitle="Shown as a drag-to-compare slider. Both images are needed; use real customer photos."
            icon={<FiImage className="size-3.5" />}
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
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
            title="7. Customer reviews"
            subtitle="Import the product's real, approved reviews — edit or trim as needed."
            icon={<FiMessageSquare className="size-3.5" />}
            action={
              <button
                type="button"
                onClick={importReviews}
                disabled={importingReviews || !product}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-700 transition hover:border-[#8a1538]/40 hover:text-[#8a1538] disabled:opacity-50"
              >
                {importingReviews ? "Importing…" : "Import reviews"}
              </button>
            }
          >
            <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-2">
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

          <Card title="8. Offer card & guarantee" icon={<FiLayers className="size-3.5" />}>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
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

          <Card title="9. FAQ" icon={<FiMessageSquare className="size-3.5" />}>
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
        <div className="col-span-12 flex flex-col gap-3 xl:col-span-4">
          <Card title="Design" icon={<FiLayers className="size-3.5" />}>
            <label className={labelClass}>Layout</label>
            <select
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
            <label className={`${labelClass} mt-3`}>Brand colour</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={content.accentColor || "#1f5a35"}
                onChange={(e) => set("accentColor", e.target.value)}
                className="h-9 w-12 cursor-pointer rounded border border-gray-200"
              />
              <input
                className={`${inputClass} font-mono`}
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
                    onClick={() => set("accentColor", color)}
                    className="size-6 cursor-pointer rounded-full border-2 border-white shadow ring-1 ring-gray-200"
                    style={{ background: color }}
                  />
                ),
              )}
            </div>
          </Card>

          <Card
            title="Order form"
            subtitle="Customers can buy the main product (any variant) plus add-ons in one order."
            icon={<FiPackage className="size-3.5" />}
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
                <label className={labelClass}>
                  Add-on products ({addOns.length})
                </label>
                <button
                  type="button"
                  onClick={() => setAddOnPickerOpen(true)}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#8a1538]/50 bg-[#8a1538]/5 px-3 py-2.5 text-xs font-semibold text-[#8a1538] transition hover:bg-[#8a1538]/10"
                >
                  <FiPlus className="size-3.5" />
                  {addOns.length ? "Add or remove products" : "Add products"}
                </button>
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
                    <p className="rounded-lg border border-dashed border-gray-200 p-3 text-center text-[11px] text-gray-400">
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

          <p className="px-1 text-[11px] leading-relaxed text-gray-400">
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
