"use client";

import ProductListToSelectForOrder from "@/Components/Orders/ProductListToSelectForOrder";
import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import AdminToggleField from "@/Components/ReusableComponents/AdminToggleField";
import ReusableFilterInput from "@/Components/ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import {
  getAdminBrandsListApi,
  getAdminCategoryListApi,
  SingleBrand,
  SingleCategory,
} from "@/services/adminBannerBrandAndXategoryServices";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import {
  getSingleSpecialOfferApi,
  createSpecialOfferApi,
  updateSpecialOfferApi,
} from "@/services/specialOfferServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import {
  CONTENT_ALIGNMENT_OPTIONS,
  HOMEPAGE_OFFER_PRODUCT_LIMIT,
  NAVBAR_ANIMATION_OPTIONS,
  SEE_ALL_POSITION_OPTIONS,
  TITLE_ANIMATION_OPTIONS,
} from "@/utils/homepageOfferStyles";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { ReactNode, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCalendar,
  FiChevronDown,
  FiEye,
  FiHome,
  FiImage,
  FiLayers,
  FiPackage,
  FiSave,
  FiSearch,
  FiTag,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { MdDragIndicator } from "react-icons/md";
import { Link } from "react-router-dom";
import { ROUTES } from "@/Routes";

/* Drag & Drop */
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useParams } from "react-router-dom";

/* -------------------- APPEARANCE INPUTS -------------------- */

/* Module scope on purpose: a component declared inside the page would be a new
 * type on every render, remounting these inputs and dropping focus mid-typing.
 */

/**
 * Google truncates around these lengths, so the counter turns amber past them
 * rather than blocking the save — it is guidance, not a rule.
 */
const CountedField = ({
  label,
  value,
  onChange,
  recommended,
  placeholder,
  hint,
  rows,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  recommended: number;
  placeholder?: string;
  hint?: string;
  rows?: number;
  className?: string;
}) => (
  <div className={className}>
    <div className="flex items-baseline justify-between gap-2">
      <label className={labelClass}>{label}</label>
      <span
        className={`text-[10px] ${
          value.length > recommended ? "text-amber-600" : "text-gray-400"
        }`}
      >
        {value.length}/{recommended}
      </span>
    </div>
    {rows ? (
      <textarea
        rows={rows}
        className={inputClass}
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

/**
 * Colour is optional everywhere: an empty value means "use the storefront's
 * own styling", which is why Clear exists next to the swatch — a native
 * colour input can never be emptied on its own.
 *
 * The text field accepts a pasted hex with or without the leading "#", since
 * the API only stores the "#rrggbb" form.
 */
/** The API answers a rejected colour or animation with a 400 and a reason. */
const saveErrorMessage = (error: unknown, fallback: string) =>
  (axios.isAxiosError(error) && error.response?.data?.message) || fallback;

const normalizeHex = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
};

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20";

const labelClass = "mb-1.5 block text-xs font-semibold text-gray-700";

/** Card shell shared by every block on this page. */
const Card = ({
  title,
  subtitle,
  icon,
  action,
  children,
  className = "",
  bodyClassName = "p-4",
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) => (
  <section
    className={`overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm ${className}`}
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
    <div className={bodyClassName}>{children}</div>
  </section>
);

const TextField = ({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  hint,
  className = "",
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  hint?: string;
  className?: string;
}) => (
  <div className={className}>
    <label className={labelClass}>{label}</label>
    <input
      type={type}
      className={inputClass}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
    {hint ? <p className="mt-1 text-[10px] text-gray-400">{hint}</p> : null}
  </div>
);

/**
 * Colour is optional everywhere: an empty value means "use the storefront's
 * own styling", which is why Clear exists next to the swatch — a native
 * colour input can never be emptied on its own.
 *
 * The text field accepts a pasted hex with or without the leading "#", since
 * the API only stores the "#rrggbb" form.
 */
const ColorField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) => (
  <div>
    <label className={labelClass}>{label}</label>
    <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-1 shadow-sm transition focus-within:border-[#8a1538] focus-within:ring-2 focus-within:ring-[#8a1538]/20">
      <label
        className="relative size-8 shrink-0 cursor-pointer overflow-hidden rounded-md border border-gray-200"
        style={{ backgroundColor: value || "#ffffff" }}
        title="Pick a colour"
      >
        <input
          type="color"
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          value={value || "#000000"}
          onChange={(e) => onChange(e.target.value)}
        />
        {!value ? (
          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-gray-300">
            —
          </span>
        ) : null}
      </label>
      <input
        type="text"
        placeholder="Default"
        className="w-full border-none bg-transparent px-1 font-mono text-xs text-gray-800 outline-none"
        value={value}
        onChange={(e) => onChange(normalizeHex(e.target.value))}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          title="Clear colour"
          className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-gray-400 transition hover:bg-gray-100 hover:text-rose-600"
        >
          <FiX className="size-3" />
        </button>
      ) : null}
    </div>
  </div>
);

const SelectField = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) => (
  <div>
    <label className={labelClass}>{label}</label>
    <div className="relative">
      <select
        className={`${inputClass} cursor-pointer appearance-none pr-9`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FiChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-gray-400" />
    </div>
  </div>
);

const AddOrEditOfferSectionPage = ({ type }: { type: "add-new" | "edit" }) => {
  const { id } = useParams();
  /* -------------------- STATES -------------------- */

  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
  const [productName, setProductName] = useState("");
  const [productId, setProductId] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [specialDiscount, setSpecialDiscount] = useState(0);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [mainImage, setMainImage] = useState<string>();

  /* Homepage appearance */
  const [showInHomepage, setShowInHomepage] = useState(true);
  const [titleColor, setTitleColor] = useState("");
  const [titleAnimation, setTitleAnimation] = useState("none");
  const [contentAlignment, setContentAlignment] = useState("left");

  /* SEO for the offer's own page */
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [keywords, setKeywords] = useState("");
  const [showSeeAllButton, setShowSeeAllButton] = useState(true);
  const [seeAllPosition, setSeeAllPosition] = useState("right");

  /* Navbar chip */
  const [showInNavbar, setShowInNavbar] = useState(false);
  const [navbarLabel, setNavbarLabel] = useState("");
  const [navbarBgColor, setNavbarBgColor] = useState("");
  const [navbarTextColor, setNavbarTextColor] = useState("");
  const [navbarBorderColor, setNavbarBorderColor] = useState("");
  const [navbarAnimation, setNavbarAnimation] = useState("none");

  useEffect(() => {
    if (title) {
      const slug = title
        ?.replace(/ /g, "-")
        ?.replace(/[^a-zA-Z0-9-]/g, "")
        ?.toLowerCase()
        ?.replace("--", "-");

      setSlug(slug);
    }
  }, [title]);

  /* -------------------- GET SPECIAL OFFER -------------------- */

  const { api: specialOfferApi, getKey: specialOfferGetKey } =
    getSingleSpecialOfferApi(id as string);

  const { data: specialOffer, isLoading: offerLoading } = useQuery(
    specialOfferGetKey(),
    specialOfferApi,
    { refetchOnWindowFocus: false, enabled: type === "edit" }
  );

  useEffect(() => {
    if (specialOffer?.result) {
      const offer = specialOffer.result;
      setTitle(offer.title || "");
      setSlug(offer.slug || "");
      setDescription(offer.description || "");
      setBannerUrl(offer.bannerUrl || "");
      setSpecialDiscount(offer.specialDiscount || 0);
      setStartTime(offer.startTime?.slice(0, 16) || "");
      setEndTime(offer.endTime?.slice(0, 16) || "");
      setSelectedProducts(offer.products || []);
      // Offers created before these fields existed come back undefined, so the
      // homepage default stays "visible" and the navbar default stays "hidden".
      setShowInHomepage(offer.showInHomepage !== false);
      setTitleColor(offer.titleColor || "");
      setTitleAnimation(offer.titleAnimation || "none");
      setContentAlignment(offer.contentAlignment || "left");
      setMetaTitle(offer.metaTitle || "");
      setMetaDescription(offer.metaDescription || "");
      setKeywords(offer.keywords || "");
      setShowSeeAllButton(offer.showSeeAllButton !== false);
      setSeeAllPosition(offer.seeAllPosition || "right");
      setShowInNavbar(offer.showInNavbar === true);
      setNavbarLabel(offer.navbarLabel || "");
      setNavbarBgColor(offer.navbarBgColor || "");
      setNavbarTextColor(offer.navbarTextColor || "");
      setNavbarBorderColor(offer.navbarBorderColor || "");
      setNavbarAnimation(offer.navbarAnimation || "none");
    }
  }, [specialOffer]);

  /* -------------------- PRODUCT LIST -------------------- */

  const { api, getKey } = getAdminProductListApi({
    id: productId,
    name: productName,
    brand: brandFilter,
    productCategory: categoryFilter,
    isAvailable: "true",
    size: 20,
    page: 0,
  } as any);

  const { data: products, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  /* -------------------- FILTER OPTIONS -------------------- */

  const { api: brandsApi, getKey: brandsKey } = getAdminBrandsListApi();
  const { data: brands } = useQuery(brandsKey(), brandsApi, {
    refetchOnWindowFocus: false,
  });

  const { api: categoriesApi, getKey: categoriesKey } = getAdminCategoryListApi(
    { categoryType: "product" }
  );
  const { data: categories } = useQuery(categoriesKey(), categoriesApi, {
    refetchOnWindowFocus: false,
  });

  const brandOptions = useMemo(
    () => [
      { value: "", label: "All brands" },
      ...(brands?.results ?? []).map((single: SingleBrand) => ({
        value: single.slug,
        label: single.name,
      })),
    ],
    [brands?.results]
  );

  const categoryOptions = useMemo(
    () => [
      { value: "", label: "All categories" },
      ...(categories?.results ?? []).map((single: SingleCategory) => ({
        value: single.slug,
        label: single.name,
      })),
    ],
    [categories?.results]
  );

  const activeFilterCount = [
    productId,
    productName,
    brandFilter,
    categoryFilter,
  ].filter(Boolean).length;

  const clearProductFilters = () => {
    setProductId("");
    setProductName("");
    setBrandFilter("");
    setCategoryFilter("");
  };

  const selectedIds = useMemo(
    () => selectedProducts.map((product) => product._id),
    [selectedProducts]
  );

  const isLive =
    (!startTime || new Date(startTime) <= new Date()) &&
    (!endTime || new Date(endTime) >= new Date());

  /* -------------------- SAVE OFFER -------------------- */

  const { api: SaveSpecialOfferApi } = createSpecialOfferApi();

  const { mutate: saveOffer, isLoading: saving } = useMutation(
    SaveSpecialOfferApi,
    {
      onSuccess: () => toast.success("Special offer saved successfully"),
      onError: (error) =>
        toast.error(saveErrorMessage(error, "Failed to save offer")),
    }
  );

  //update offer api
  const { api: AdminUpdateOfferApi } = updateSpecialOfferApi();
  const { mutateAsync: adminUpdateOfferMutedAsync } = useMutation(
    AdminUpdateOfferApi,
    {
      onSuccess: () => toast.success("Special offer updated successfully"),
      onError: (error) =>
        toast.error(saveErrorMessage(error, "Failed to update offer")),
    }
  );

  const handleSave = () => {
    const productIds = selectedProducts.map((p) => p._id);
    const updateData = {
      title,
      slug,
      description,
      specialDiscount,
      bannerUrl,
      startTime: startTime || null,
      endTime: endTime || null,
      products: productIds,
      showInHomepage,
      titleColor,
      titleAnimation,
      contentAlignment,
      metaTitle,
      metaDescription,
      keywords,
      showSeeAllButton,
      seeAllPosition,
      showInNavbar,
      navbarLabel,
      navbarBgColor,
      navbarTextColor,
      navbarBorderColor,
      navbarAnimation,
    };
    if (type === "add-new") {
      saveOffer(updateData);
    } else {
      adminUpdateOfferMutedAsync({
        data: updateData,
        id: id as string,
      }).catch(() => {
        // Already reported by the mutation's onError toast.
      });
    }
  };

  /* -------------------- PRODUCT SELECTION -------------------- */

  const handleSelectProduct = (product: AdminSingleProductType) => {
    const exists = selectedProducts.some((p) => p._id === product._id);
    if (exists) return toast.error("Already added");

    setSelectedProducts((prev) => [...prev, product]);
    toast.success("Added");
  };

  const handleRemoveProduct = (_id: string) => {
    setSelectedProducts((prev) =>
      prev.filter((product) => product._id !== _id)
    );
  };

  /* -------------------- AWS UPLOAD -------------------- */

  const handleUploadFilesOnAws = async (
    file: any,
    handleSet: any,
    isMainImage: boolean
  ) => {
    try {
      if (!file?.name) return toast.error("Invalid file");

      const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-one`, {
        filename: file.name,
        extension: "png",
        contentType: file.type,
      });

      handleSet(res.data?.key);
      if (isMainImage) setBannerUrl(res.data?.key);

      await fetch(res.data.signed_url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      toast.success("File Uploaded");
    } catch (error) {
      toast.error("Upload failed");
    }
  };

  /* -------------------- DRAG & DROP -------------------- */

  const sensors = useSensors(useSensor(PointerSensor));

  const SortableItem = ({ product, position }: any) => {
    const onHomepage = position <= HOMEPAGE_OFFER_PRODUCT_LIMIT;
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: product._id });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        className={`flex items-center gap-2.5 rounded-xl border bg-white p-2.5 transition ${
          isDragging
            ? "border-[#8a1538] shadow-lg"
            : "border-gray-200 shadow-sm"
        } ${onHomepage ? "" : "bg-gray-50/70"}`}
      >
        <button
          type="button"
          {...listeners}
          className="cursor-grab text-gray-300 transition hover:text-[#8a1538] active:cursor-grabbing"
          title="Drag to reorder"
        >
          <MdDragIndicator className="size-5" />
        </button>

        <span
          className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
            onHomepage
              ? "bg-[#8a1538] text-white"
              : "bg-gray-200 text-gray-500"
          }`}
        >
          {position}
        </span>

        <img
          src={`${AWS_IMAGE_URL}/${product.mainImageUrl}`}
          alt={product.name}
          loading="lazy"
          className="size-11 shrink-0 rounded-lg border border-gray-200 object-cover"
        />

        <div className="min-w-0 flex-1">
          <p className="line-clamp-1 text-xs font-semibold text-gray-800">
            {product.name}
          </p>
          <p className="text-[11px] font-medium text-gray-500">
            ৳{(product.discountPrice || product.price)?.toLocaleString()}
          </p>
          {!onHomepage && (
            <p className="mt-0.5 text-[10px] font-medium text-amber-600">
              Offer page only — past the first {HOMEPAGE_OFFER_PRODUCT_LIMIT}
            </p>
          )}
        </div>

        <button
          onClick={() => handleRemoveProduct(product._id)}
          title="Remove"
          className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <FiTrash2 className="size-3.5" />
        </button>
      </div>
    );
  };

  /* -------------------- UI -------------------- */

  return (
    <div className="flex flex-col gap-3 pb-8">
      {type === "edit" && offerLoading ? (
        <SpinnerLoader />
      ) : (
        <>
          {/* -------------------------------- header -------------------------------- */}
          <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white/95 p-3 shadow-sm backdrop-blur">
            <div className="flex items-center gap-3">
              <Link
                to={ROUTES.OFFERS.SPECIAL_OFFER}
                title="Back to offers"
                className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/5 hover:text-[#8a1538]"
              >
                <FiArrowLeft />
              </Link>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base font-bold text-gray-900 md:text-lg">
                    {type === "add-new" ? "New special offer" : title || "Edit offer"}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
                      isLive
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                        : "bg-gray-100 text-gray-600 ring-gray-200"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        isLive ? "bg-emerald-500" : "bg-gray-400"
                      }`}
                    />
                    {isLive ? "Live" : "Scheduled"}
                  </span>
                </div>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                  <span className="inline-flex items-center gap-1">
                    <FiPackage className="size-3" />
                    {selectedProducts.length} product
                    {selectedProducts.length === 1 ? "" : "s"}
                  </span>
                  {specialDiscount ? (
                    <span className="inline-flex items-center gap-1">
                      <FiTag className="size-3" />
                      {specialDiscount}% off
                    </span>
                  ) : null}
                  {slug ? (
                    <span className="truncate font-mono">/{slug}</span>
                  ) : null}
                </p>
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving || !title.trim()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#8a1538] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
            >
              {saving ? (
                <>
                  <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  {type === "add-new" ? "Saving..." : "Updating..."}
                </>
              ) : (
                <>
                  <FiSave />
                  {type === "add-new" ? "Save offer" : "Update offer"}
                </>
              )}
            </button>
          </div>

          {/* -------------------------------- details -------------------------------- */}
          <Card
            title="Offer details"
            subtitle="Shown on the offer page and the homepage section."
            icon={<FiTag className="size-3.5" />}
          >
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-3 xl:col-span-2">
                <label className={labelClass}>
                  <span className="inline-flex items-center gap-1">
                    <FiImage className="size-3" /> Offer banner
                  </span>
                </label>
                <AdminImageSelector
                  label=""
                  newImage={mainImage}
                  previousImage={bannerUrl!}
                  setNewImage={(e) =>
                    handleUploadFilesOnAws(e, setMainImage, true)
                  }
                />
              </div>

              <div className="col-span-12 grid grid-cols-1 gap-4 md:col-span-9 md:grid-cols-2 xl:col-span-10 xl:grid-cols-3">
                <TextField
                  label="Offer title"
                  value={title}
                  onChange={setTitle}
                  placeholder="Eid mega sale"
                />
                <TextField
                  label="Slug"
                  value={slug}
                  onChange={setSlug}
                  placeholder="eid-mega-sale"
                  hint="Auto-filled from the title; edit if you need a different link."
                />
                <TextField
                  label="Special discount (%)"
                  type="number"
                  value={specialDiscount}
                  onChange={(value) => setSpecialDiscount(Number(value))}
                />
                <TextField
                  label="Description"
                  value={description}
                  onChange={setDescription}
                  placeholder="Short line shown under the title"
                  className="md:col-span-2 xl:col-span-1"
                />
                <TextField
                  label="Start time"
                  type="datetime-local"
                  value={startTime}
                  onChange={setStartTime}
                />
                <TextField
                  label="End time"
                  type="datetime-local"
                  value={endTime}
                  onChange={setEndTime}
                  hint="Leave both empty to run the offer indefinitely."
                />
              </div>
            </div>
          </Card>

          {/* ------------------------------- appearance ------------------------------- */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 lg:col-span-6">
              <Card
                title="Homepage section"
                subtitle={`Shows the first ${HOMEPAGE_OFFER_PRODUCT_LIMIT} products in your chosen order.`}
                icon={<FiHome className="size-3.5" />}
                className="h-full"
              >
                <div className="flex flex-col gap-3">
                  <AdminToggleField
                    label="Show on homepage"
                    description={`The rest stay on the offer's own page.`}
                    icon={<FiHome />}
                    checked={showInHomepage}
                    onChange={setShowInHomepage}
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <ColorField
                      label="Title colour"
                      value={titleColor}
                      onChange={setTitleColor}
                    />
                    <SelectField
                      label="Title animation"
                      value={titleAnimation}
                      options={TITLE_ANIMATION_OPTIONS}
                      onChange={setTitleAnimation}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <SelectField
                      label="Title & description position"
                      value={contentAlignment}
                      options={CONTENT_ALIGNMENT_OPTIONS}
                      onChange={setContentAlignment}
                    />
                    {showSeeAllButton ? (
                      <SelectField
                        label="'See all' position"
                        value={seeAllPosition}
                        options={SEE_ALL_POSITION_OPTIONS}
                        onChange={setSeeAllPosition}
                      />
                    ) : null}
                  </div>

                  <AdminToggleField
                    label="Show 'See all' button"
                    description="Links through to the offer's own page, where every product is listed."
                    icon={<FiArrowRight />}
                    checked={showSeeAllButton}
                    onChange={setShowSeeAllButton}
                  />

                  <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/70 px-4 py-3">
                    <p className="mb-2 flex items-center gap-1 text-[10px] font-semibold tracking-wide text-gray-400 uppercase">
                      <FiEye className="size-3" /> Preview
                    </p>

                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`min-w-0 flex-1 ${
                          contentAlignment === "center" ? "text-center" : ""
                        }`}
                      >
                        <h3
                          className="text-2xl font-bold"
                          style={{
                            color:
                              titleAnimation === "shine"
                                ? undefined
                                : titleColor || undefined,
                          }}
                        >
                          {title || "Special Offer"}
                        </h3>
                        <p className="text-sm text-gray-400">
                          {description || "Offer description"}
                        </p>
                      </div>

                      {showSeeAllButton && seeAllPosition === "right" ? (
                        <span className="shrink-0 rounded-lg bg-black px-3 py-1 text-xs text-white">
                          See All
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-3 rounded-lg border border-dashed border-gray-200 py-3 text-center text-[10px] tracking-wide text-gray-400 uppercase">
                      Products
                    </div>

                    {showSeeAllButton && seeAllPosition === "bottom" ? (
                      <div className="mt-3 text-center">
                        <span className="rounded-lg bg-black px-3 py-1 text-xs text-white">
                          See All
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>
              </Card>
            </div>

            <div className="col-span-12 lg:col-span-6">
              <Card
                title="Navbar chip"
                subtitle="Adds a shortcut to this offer in the storefront navbar."
                icon={<FiLayers className="size-3.5" />}
                className="h-full"
              >
                <div className="flex flex-col gap-3">
                  <AdminToggleField
                    label="Show in navbar"
                    description="Links straight to this offer."
                    icon={<FiLayers />}
                    checked={showInNavbar}
                    onChange={setShowInNavbar}
                  />

                  <TextField
                    label="Navbar label"
                    value={navbarLabel}
                    onChange={setNavbarLabel}
                    placeholder={title || "Falls back to the offer title"}
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <ColorField
                      label="Background"
                      value={navbarBgColor}
                      onChange={setNavbarBgColor}
                    />
                    <ColorField
                      label="Text"
                      value={navbarTextColor}
                      onChange={setNavbarTextColor}
                    />
                    <ColorField
                      label="Border"
                      value={navbarBorderColor}
                      onChange={setNavbarBorderColor}
                    />
                  </div>

                  <SelectField
                    label="Navbar animation"
                    value={navbarAnimation}
                    options={NAVBAR_ANIMATION_OPTIONS}
                    onChange={setNavbarAnimation}
                  />

                  <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/70 px-4 py-3">
                    <p className="mb-2 flex items-center gap-1 text-[10px] font-semibold tracking-wide text-gray-400 uppercase">
                      <FiEye className="size-3" /> Preview
                    </p>
                    <span
                      className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm shadow-sm"
                      style={{
                        backgroundColor: navbarBgColor || "#ffffff",
                        color: navbarTextColor || "#000000",
                        borderColor: navbarBorderColor || "#e7cad1",
                      }}
                    >
                      {navbarLabel || title || "Offer"}
                    </span>
                    <p className="mt-2 text-[10px] text-gray-400">
                      Colours only; the animation plays on the storefront.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* ----------------------------------- seo ---------------------------------- */}
          <Card
            title="SEO"
            subtitle="Used by this offer's own page. Leave a field empty to fall back to the offer's title and description."
            icon={<FiSearch className="size-3.5" />}
          >
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
              <CountedField
                label="Meta title"
                value={metaTitle}
                onChange={setMetaTitle}
                recommended={60}
                placeholder={title ? `${title} | Bongoboti` : "Offer | Bongoboti"}
                hint="Used exactly as written — add the '| Bongoboti' suffix yourself."
              />

              <CountedField
                label="Meta description"
                value={metaDescription}
                onChange={setMetaDescription}
                recommended={160}
                rows={3}
                placeholder={description || "One or two lines for search results"}
                className="lg:col-span-2"
              />

              <TextField
                label="Keywords"
                value={keywords}
                onChange={setKeywords}
                placeholder="eid sale, saree offer, discount"
                hint="Comma-separated."
                className="lg:col-span-3"
              />
            </div>
          </Card>

          {/* -------------------------------- products -------------------------------- */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 xl:col-span-7">
              <Card
                title="Select products"
                subtitle="Filter the catalogue, then add products to this offer."
                icon={<FiPackage className="size-3.5" />}
                action={
                  activeFilterCount ? (
                    <button
                      type="button"
                      onClick={clearProductFilters}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1 text-[11px] font-medium text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <FiX className="size-3" /> Clear ({activeFilterCount})
                    </button>
                  ) : null
                }
              >
                <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <ReusableFilterInput
                    previousValue={productId}
                    handleClick={(v: string) => setProductId(v)}
                    placeholder="Product SKU / ID"
                  />
                  <ReusableFilterInput
                    previousValue={productName}
                    handleClick={(v: string) => setProductName(v)}
                    placeholder="Product name"
                  />
                  <SelectField
                    label=""
                    value={brandFilter}
                    options={brandOptions}
                    onChange={setBrandFilter}
                  />
                  <SelectField
                    label=""
                    value={categoryFilter}
                    options={categoryOptions}
                    onChange={setCategoryFilter}
                  />
                </div>

                {!isLoading ? (
                  <ProductListToSelectForOrder
                    products={products?.results}
                    handleSelectProduct={handleSelectProduct}
                    selectedIds={selectedIds}
                  />
                ) : (
                  <SpinnerLoader />
                )}
              </Card>
            </div>

            <div className="col-span-12 xl:col-span-5">
              <Card
                title={`Selected products (${selectedProducts.length})`}
                subtitle={`Drag to reorder — the homepage shows the first ${HOMEPAGE_OFFER_PRODUCT_LIMIT}.`}
                icon={<FiCalendar className="size-3.5" />}
                className="h-full"
              >
                {selectedProducts.length ? (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={(event) => {
                      const { active, over } = event;
                      if (over && active.id !== over.id) {
                        const oldIndex = selectedProducts.findIndex(
                          (i) => i._id === active.id
                        );
                        const newIndex = selectedProducts.findIndex(
                          (i) => i._id === over.id
                        );

                        setSelectedProducts((items) =>
                          arrayMove(items, oldIndex, newIndex)
                        );
                      }
                    }}
                  >
                    <SortableContext
                      items={selectedProducts.map((p) => p._id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="flex max-h-[520px] flex-col gap-2 overflow-y-auto pr-1">
                        {selectedProducts.map((product, index) => (
                          <div key={product._id}>
                            {index === HOMEPAGE_OFFER_PRODUCT_LIMIT ? (
                              <div className="my-2 flex items-center gap-2">
                                <span className="h-px flex-1 bg-amber-200" />
                                <span className="text-[10px] font-semibold tracking-wide text-amber-600 uppercase">
                                  Offer page only
                                </span>
                                <span className="h-px flex-1 bg-amber-200" />
                              </div>
                            ) : null}
                            <SortableItem
                              product={product}
                              position={index + 1}
                            />
                          </div>
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 bg-gray-50/60 p-8 text-center">
                    <span className="flex size-11 items-center justify-center rounded-full bg-white text-gray-300 shadow-sm">
                      <FiPackage />
                    </span>
                    <p className="text-sm font-semibold text-gray-700">
                      No products yet
                    </p>
                    <p className="text-xs text-gray-500">
                      Add products from the list to build this offer.
                    </p>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AddOrEditOfferSectionPage;
