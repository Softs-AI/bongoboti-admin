import AiWriterBand from "@/Components/ReusableComponents/AiWriterBand";
import {
  Alert,
  Button,
  buttonClass,
  ColorField,
  ErrorState,
  Field,
  FormFooter,
  FormGrid,
  FormSection,
  PageHeader,
  Panel,
  SelectField,
  Skeleton,
  Switch,
  TextAreaField,
  TextField,
} from "@/Components/ui";
import { BASE_URL_ADMIN, CLIENT_SIDE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import {
  adminAddNewLandingPageProductApi,
  adminUpdateLandingPageProductApi,
  getLandingPageSingleProductDetailsApi,
} from "@/services/adminLandingPageProductServices";
import { getAdminSingleProductDetailsApi } from "@/services/adminProductsServices";
import { generateLandingPageWithAi } from "@/services/aiLandingPageServices";
import {
  LandingPageContent,
  LandingTestimonial,
  LandingTextItem,
} from "@/Types/LandingPageProductsTypes";
import { getApiErrorMessage } from "@/utils/apiError";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FiExternalLink, FiPlus } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AddOnPickerModal from "./AddOnPickerModal";
import {
  ACCENT_COLORS,
  EMPTY_CONTENT,
  NEW_DESIGN,
  PickedProduct,
  ProductSource,
  toPicked,
  toSlug,
} from "./landingContent";
import {
  ImageField,
  ItemsEditor,
  ProductRow,
  ProductSearch,
} from "./LandingFields";
import LandingRail from "./LandingRail";
import { sectionHead } from "./landingSections";

/**
 * Create / edit a landing page (design 8).
 *
 * Pick a product, press "Generate page" and every text section is written in
 * Bangla from the product's data; edit anything, add images, choose add-on
 * products for the order form, save. Legacy pages (designs 1–7) open here too:
 * their old fields are left untouched, and the Design picker switches them to
 * the new layout when the admin is ready.
 */

const DESIGN_OPTIONS = [
  { value: String(NEW_DESIGN), label: "New design (recommended)" },
  ...[1, 2, 3, 4, 6, 7].map((design) => ({
    value: String(design),
    label: `Old design ${design}`,
  })),
];

/** The long text fields the AI writes from. */
interface FullProduct {
  name?: string;
  brand?: string;
  productCategory?: string;
  size?: string;
  price?: number;
  discountPrice?: number;
  details?: string;
  productDescription?: string;
  ingredients?: string;
  howToUse?: string;
  occasion?: unknown;
  fabric?: unknown;
}

interface ProductReview {
  reviewerName?: string;
  reviewMessage?: string;
  rating?: number | string;
}

/** Parts of the page copy that are one line or paragraph. */
type CopyKey = {
  [K in keyof LandingPageContent]: LandingPageContent[K] extends string
    ? K
    : never;
}[keyof LandingPageContent];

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

  const { api: pageApi, getKey: pageKey } =
    getLandingPageSingleProductDetailsApi(landingSlug);
  const {
    isLoading: pageLoading,
    isError: pageFailed,
    refetch: reloadPage,
  } = useQuery(pageKey(), pageApi, {
    enabled: type === "edit" && Boolean(landingSlug),
    refetchOnWindowFocus: false,
    onSuccess: (data) => {
      const page = data?.result;
      if (!page) return;
      if (page.productDetails) setProduct(toPicked(page.productDetails));
      setTitle(page.title ?? "");
      setSlug(page.slug ?? "");
      setPunchLine(page.punchLine ?? "");
      setImageUrl(page.imageUrl ?? "");
      setSelectedTheme(Number(page.selectedTheme) || 1);
      setFaqs(
        (page.generalQuestions ?? []).map((q) => ({
          question: q.question ?? "",
          answer: q.answer ?? "",
        })),
      );
      setAddOns((page.relatedProducts ?? []).map(toPicked));
      setContent({ ...EMPTY_CONTENT, ...(page.content ?? {}) });
    },
  });

  // Preset product, from the products table.
  const { api: presetApi, getKey: presetKey } =
    getAdminSingleProductDetailsApi(presetProductCode);
  useQuery(presetKey(), presetApi, {
    enabled: type === "new" && Boolean(presetProductCode),
    refetchOnWindowFocus: false,
    onSuccess: (data) => {
      if (data?.result) pickProduct(data.result);
    },
  });

  const pickProduct = (source: ProductSource) => {
    const picked = toPicked(source);
    setProduct(picked);
    setTitle((current) => current || picked.name);
    if (!slugTouched) setSlug(toSlug(picked.slug || picked.name));
    setAddOns((current) => current.filter((a) => a._id !== picked._id));
  };

  useEffect(() => {
    if (!slugTouched && title && !product) setSlug(toSlug(title));
  }, [title, slugTouched, product]);

  const runAi = async () => {
    if (!product) return toast.error("Pick a product first");
    setAiBusy(true);
    const toastId = toast.loading("Writing your landing page…");
    try {
      // The list endpoint omits the long text fields the AI needs.
      const { data } = await axios.get<{ result?: FullProduct }>(
        `${BASE_URL_ADMIN}/products/single/${product.id}`,
      );
      const full = data?.result;
      const asList = (value: unknown): string[] =>
        Array.isArray(value)
          ? value
          : String(value ?? "")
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
    } catch (error) {
      toast.error((error as Error)?.message ?? "AI generation failed", { id: toastId });
    } finally {
      setAiBusy(false);
    }
  };

  const importReviews = async () => {
    if (!product) return toast.error("Pick a product first");
    setImportingReviews(true);
    try {
      const res = await axios.get<{ reviews?: ProductReview[] }>(`${BASE_URL_ADMIN}/review/get-all`, {
        params: { productId: product._id, isApproved: true, size: 12, page: 1 },
      });
      const reviews: LandingTestimonial[] = (res.data?.reviews ?? [])
        .filter((r) => r?.reviewMessage?.trim())
        .slice(0, 6)
        .map((r) => ({
          name: r.reviewerName ?? "",
          location: "",
          text: r.reviewMessage ?? "",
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
      toast.error(getApiErrorMessage(error, "Couldn't save the landing page"));
    } finally {
      setSaving(false);
    }
  };

  const liveUrl = `${CLIENT_SIDE_URL}/landingpage/${landingSlug || toSlug(slug)}`;
  const isLegacy = selectedTheme !== NEW_DESIGN;
  const addOnIds = useMemo(() => addOns.map((a) => a._id), [addOns]);

  const isNew = type === "new";
  const isLoadingPage = !isNew && pageLoading;
  const isBlocked = isLoadingPage || (!isNew && pageFailed);

  /** Binds a field to one text of the page copy. */
  const copy = (key: CopyKey) => ({
    value: content[key],
    onChange: (event: { target: { value: string } }) =>
      set(key, event.target.value),
  });

  const header = (
    <PageHeader
      title={isNew ? "New landing page" : title || "Edit landing page"}
      description={
        isBlocked ? undefined : (
          <span className="break-all">/landingpage/{toSlug(slug) || "…"}</span>
        )
      }
      actions={
        isNew || isBlocked ? undefined : (
          <a
            href={liveUrl}
            target="_blank"
            rel="noreferrer"
            className={buttonClass("secondary", "md")}
          >
            <FiExternalLink aria-hidden /> View page
          </a>
        )
      }
    />
  );

  if (isBlocked)
    return (
      <div>
        {header}
        {isLoadingPage ? (
          <div
            role="status"
            aria-label="Loading"
            className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]"
          >
            <div className="flex min-w-0 flex-col gap-5">
              <Skeleton className="h-56 w-full rounded-lg" />
              <Skeleton className="h-40 w-full rounded-lg" />
              <Skeleton className="h-96 w-full rounded-lg" />
            </div>
            <Skeleton className="hidden h-120 w-full rounded-lg xl:block" />
          </div>
        ) : (
          <Panel>
            <ErrorState
              message="The landing page could not be loaded."
              onRetry={reloadPage}
            />
          </Panel>
        )}
      </div>
    );

  return (
    <div>
      {header}

      {isLegacy ? (
        <Alert
          tone="warning"
          className="mb-5"
          title={`This page uses the old design ${selectedTheme}`}
          action={
            <Button size="sm" onClick={() => setSelectedTheme(NEW_DESIGN)}>
              Switch to the new design
            </Button>
          }
        >
          The sections below only appear on the new design.
        </Alert>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <LandingRail
          product={product}
          title={title}
          slug={slug}
          punchLine={punchLine}
          imageUrl={imageUrl}
          content={content}
          faqCount={faqs.length}
        />
        <div className="flex min-w-0 flex-col gap-5 max-xl:[&>section]:scroll-mt-16">
          <FormSection
            {...sectionHead("product")}
            description="The product this page sells. Its variants appear in the order form automatically."
          >
            {product ? (
              <div className="rounded-lg border border-line p-3">
                <ProductRow product={product} />
              </div>
            ) : null}
            <ProductSearch
              label={product ? "Change product" : "Find product"}
              required={!product}
              onPick={pickProduct}
              placeholder="Search by name or SKU"
            />
            <AiWriterBand
              title="Write the page with AI"
              description="Writes every section in Bangla from the product's details. It replaces the current copy; images, add-ons and reviews stay as they are."
              notes={aiNotes}
              onNotesChange={setAiNotes}
              placeholder="Optional notes, e.g. Eid offer: free delivery this week. For wedding guests. Friendly tone."
              action="Generate page"
              onRun={runAi}
              running={aiBusy}
              disabled={!product}
            />
          </FormSection>

          <FormSection
            {...sectionHead("design")}
            description="Empty sections are hidden on the page, so only fill what you have."
          >
            <FormGrid>
              <SelectField
                label="Layout"
                value={String(selectedTheme)}
                options={DESIGN_OPTIONS}
                placeholder={`Old design ${selectedTheme}`}
                onChange={(event) =>
                  setSelectedTheme(Number(event.target.value))
                }
              />
              <ColorField
                label="Brand colour"
                value={content.accentColor}
                fallback={EMPTY_CONTENT.accentColor}
                presets={ACCENT_COLORS}
                onChange={(color) => set("accentColor", color)}
              />
            </FormGrid>
          </FormSection>

          <FormSection
            {...sectionHead("hero")}
            description="The first screen customers see."
          >
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-[13rem_minmax(0,1fr)]">
              <ImageField
                label="Hero image"
                value={imageUrl}
                onChange={setImageUrl}
                helper="Leave empty to use the product photo."
                previewClass="aspect-3/4"
                className="w-full max-w-52"
              />
              <FormGrid>
                <TextField
                  label="Page title"
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Dhakai Jamdani Saree"
                />
                <TextField
                  label="Page link"
                  required
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(event.target.value);
                  }}
                  helper={
                    <span className="break-all">
                      bongoboti.com/landingpage/{toSlug(slug) || "…"}
                    </span>
                  }
                />
                <TextField
                  label="Highlight line"
                  helper="Shown under the title."
                  value={punchLine}
                  onChange={(event) => setPunchLine(event.target.value)}
                  placeholder="ক্লিনজিং এর সাথে পান গ্লাস স্কিন এর গ্লো!"
                />
                <TextField
                  label="Badge"
                  {...copy("heroBadge")}
                  placeholder="অরিজিনাল কোরিয়ান ক্লিনজার"
                />
                <TextAreaField
                  className="sm:col-span-full"
                  label="Short description"
                  {...copy("heroDescription")}
                />
                <TextField
                  label="Rating line"
                  {...copy("ratingText")}
                  placeholder="৫.০ — বেস্ট সেলিং কোরিয়ান ক্লিনজার"
                />
                <TextField
                  label="Order button label"
                  {...copy("ctaLabel")}
                  placeholder="এখনই অর্ডার করুন"
                />
              </FormGrid>
            </div>
          </FormSection>

          <FormSection {...sectionHead("top-bar")}>
            <ItemsEditor<{ text: string }>
              title="Announcement bar"
              items={content.announcements.map((text) => ({ text }))}
              onChange={(items) =>
                set(
                  "announcements",
                  items.map((item) => item.text),
                )
              }
              fields={[
                { key: "text", label: "e.g. ১০০% অরিজিনাল কোরিয়ান প্রোডাক্ট" },
              ]}
              newItem={() => ({ text: "" })}
              addLabel="Add line"
              max={5}
            />
            <ItemsEditor
              title="Stats band (4 work best)"
              items={content.stats}
              onChange={(items) => set("stats", items)}
              fields={[
                { key: "icon", label: "Icon", kind: "icon" },
                { key: "value", label: "Value", placeholder: "১০০%" },
                { key: "label", label: "Label", placeholder: "অরিজিনাল কোরিয়ান" },
              ]}
              newItem={() => ({ icon: "star", value: "", label: "" })}
              addLabel="Add stat"
              max={4}
            />
          </FormSection>

          <FormSection {...sectionHead("problems")}>
            <FormGrid>
              <TextField
                label="Section title"
                {...copy("problemsTitle")}
                placeholder="ত্বকের এই সমস্যাগুলো কি আপনারও?"
              />
              <TextField label="Subtitle" {...copy("problemsSubtitle")} />
            </FormGrid>
            <ItemsEditor<LandingTextItem>
              title="Problems"
              items={content.problems}
              onChange={(items) => set("problems", items)}
              fields={[
                { key: "title", label: "Problem" },
                {
                  key: "description",
                  label: "One line about it",
                  kind: "textarea",
                },
              ]}
              newItem={() => ({ title: "", description: "" })}
              addLabel="Add problem"
            />
          </FormSection>

          <FormSection {...sectionHead("benefits")}>
            <FormGrid>
              <TextField
                label="Section title"
                {...copy("benefitsTitle")}
                placeholder="যেভাবে কাজ করে"
              />
              <TextField label="Subtitle" {...copy("benefitsSubtitle")} />
            </FormGrid>
            <ItemsEditor<LandingTextItem>
              title="Benefits"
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
          </FormSection>

          <FormSection {...sectionHead("ingredients")}>
            <FormGrid>
              <TextField
                label="Section title"
                {...copy("ingredientsTitle")}
                placeholder="যা যা আছে ভেতরে"
              />
              <TextField label="Subtitle" {...copy("ingredientsSubtitle")} />
            </FormGrid>
            <ItemsEditor<LandingTextItem>
              title="Ingredients"
              items={content.ingredients}
              onChange={(items) => set("ingredients", items)}
              fields={[
                { key: "title", label: "Ingredient" },
                { key: "description", label: "What it does", kind: "textarea" },
              ]}
              newItem={() => ({ title: "", description: "" })}
              addLabel="Add ingredient"
            />
          </FormSection>

          <FormSection
            {...sectionHead("before-after")}
            description="Shown as a drag-to-compare slider. Both images are needed; use real customer photos."
          >
            <FormGrid>
              <TextField
                label="Section title"
                {...copy("beforeAfterTitle")}
                placeholder="ব্যবহারের আগে ও পরে"
              />
              <TextField label="Subtitle" {...copy("beforeAfterSubtitle")} />
              <ImageField
                label="Before image"
                value={content.beforeImage}
                previewClass="aspect-4/3"
                onChange={(key) => set("beforeImage", key)}
              />
              <ImageField
                label="After image"
                value={content.afterImage}
                previewClass="aspect-4/3"
                onChange={(key) => set("afterImage", key)}
              />
              <TextField
                label="Before label"
                {...copy("beforeLabel")}
                placeholder="ব্যবহারের আগে"
              />
              <TextField
                label="After label"
                {...copy("afterLabel")}
                placeholder="গ্লাস স্কিন গ্লো"
              />
            </FormGrid>
          </FormSection>

          <FormSection
            {...sectionHead("reviews")}
            description="Import the product's real, approved reviews, then edit or trim as needed."
            aside={
              <Button
                size="sm"
                onClick={importReviews}
                loading={importingReviews}
                disabled={!product}
              >
                Import reviews
              </Button>
            }
          >
            <FormGrid>
              <TextField
                label="Section title"
                {...copy("testimonialsTitle")}
                placeholder="ক্রেতাদের অভিজ্ঞতা"
              />
              <TextField label="Subtitle" {...copy("testimonialsSubtitle")} />
            </FormGrid>
            <ItemsEditor<LandingTestimonial>
              title="Reviews"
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
          </FormSection>

          <FormSection {...sectionHead("offer")}>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-[13rem_minmax(0,1fr)]">
              <ImageField
                label="Offer card image"
                value={content.showcaseImage}
                onChange={(key) => set("showcaseImage", key)}
                helper="A lifestyle or range photo. Empty uses the product photo."
                previewClass="aspect-square"
                className="w-full max-w-52"
              />
              <div className="flex min-w-0 flex-col gap-5">
                <TextAreaField
                  label="Offer card line"
                  rows={2}
                  {...copy("showcaseSubtitle")}
                />
                <TextField
                  label="Guarantee title"
                  {...copy("guaranteeTitle")}
                  placeholder="১০০% অরিজিনাল প্রোডাক্টের নিশ্চয়তা"
                />
                <TextAreaField
                  label="Guarantee text"
                  {...copy("guaranteeText")}
                />
              </div>
            </div>
          </FormSection>

          <FormSection {...sectionHead("faq")}>
            <TextField
              label="Section title"
              {...copy("faqTitle")}
              placeholder="সাধারণ কিছু প্রশ্ন"
            />
            <ItemsEditor<{ question: string; answer: string }>
              title="Questions"
              items={faqs}
              onChange={setFaqs}
              fields={[
                { key: "question", label: "Question" },
                { key: "answer", label: "Answer", kind: "textarea" },
              ]}
              newItem={() => ({ question: "", answer: "" })}
              addLabel="Add question"
            />
          </FormSection>

          <FormSection
            {...sectionHead("order-form")}
            description="Customers can buy the main product and add-ons in one order. Delivery charge, cash on delivery and bKash are added automatically."
          >
            <Switch
              label="Show variants"
              description="Let customers pick a size or variant"
              checked={content.showVariants !== false}
              onChange={(checked) => set("showVariants", checked)}
            />
            <FormGrid>
              <TextField
                label="Form title"
                {...copy("orderTitle")}
                placeholder="অর্ডার করতে নিচের ফর্মটি পূরণ করুন"
              />
              <TextField label="Form subtitle" {...copy("orderSubtitle")} />
              <TextField
                label="Add-ons heading"
                {...copy("addOnTitle")}
                placeholder="সাথে নিতে পারেন"
              />
            </FormGrid>
            <Field
              group
              label={`Add-on products (${addOns.length})`}
              helper="Out-of-stock add-ons are hidden from customers automatically."
            >
              {addOns.length ? (
                <ul className="m-0 mb-3 list-none divide-y divide-line rounded-md border border-line p-0">
                  {addOns.map((addOn) => (
                    <li key={addOn._id} className="m-0 px-3 py-2">
                      <ProductRow
                        product={addOn}
                        onRemove={() =>
                          setAddOns((current) =>
                            current.filter((a) => a._id !== addOn._id),
                          )
                        }
                      />
                    </li>
                  ))}
                </ul>
              ) : null}
              <Button
                size="sm"
                icon={<FiPlus />}
                onClick={() => setAddOnPickerOpen(true)}
              >
                {addOns.length ? "Add or remove products" : "Add products"}
              </Button>
            </Field>
          </FormSection>
        </div>
      </div>

      <FormFooter
        status={
          canSave ? undefined : "Pick a product and fill in the title and link."
        }
      >
        <Link
          to={ROUTES.PRODUCTS.LANDING("1")}
          className={buttonClass("secondary")}
        >
          Cancel
        </Link>
        <Button
          variant="primary"
          onClick={handleSave}
          loading={saving}
          disabled={!canSave}
        >
          {isNew ? "Create page" : "Save changes"}
        </Button>
      </FormFooter>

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
    </div>
  );
};

export default LandingPageEditor;
