"use client";

import ProductListToSelectForOrder from "@/Components/Orders/ProductListToSelectForOrder";
import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import AdminToggleField from "@/Components/ReusableComponents/AdminToggleField";
import ReusableFilterInput from "@/Components/ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import { BASE_URL_ADMIN } from "@/environment/environment";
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
import { useEffect, useId, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FiX } from "react-icons/fi";
import { ROUTES } from "@/Routes";
import SortableProductList from "@/Components/HomepageContentManage/SortableProductList";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import { Badge, Button, IconButton, PageHeader, Panel } from "@/Components/ui";
import { useParams } from "react-router-dom";

/* -------------------- APPEARANCE INPUTS -------------------- */

/* Module scope on purpose: a component declared inside the page would be a new
 * type on every render, remounting these inputs and dropping focus mid-typing.
 */

const inputClass = getFieldClass(false, "px-3 [textarea&]:py-2");
const labelClass = "mb-1.5 block text-xs font-medium text-gray-700";
const hintClass = "mt-1.5 text-xs text-gray-500";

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
}) => {
  const id = useId();
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        <span
          className={`text-xs tabular-nums ${
            value.length > recommended ? "text-amber-700" : "text-gray-500"
          }`}
        >
          {value.length}/{recommended}
        </span>
      </div>
      {rows ? (
        <textarea
          id={id}
          rows={rows}
          className={inputClass}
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
      {hint ? <p className={hintClass}>{hint}</p> : null}
    </div>
  );
};

/** The API answers a rejected colour or animation with a 400 and a reason. */
const saveErrorMessage = (error: unknown, fallback: string) =>
  (axios.isAxiosError(error) && error.response?.data?.message) || fallback;

const normalizeHex = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
};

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
}) => {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        className={inputClass}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint ? <p className={hintClass}>{hint}</p> : null}
    </div>
  );
};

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
    <span className={labelClass}>{label}</span>
    <div className="flex h-9 items-center gap-1.5 rounded-md border border-gray-300 bg-white pr-0.5 pl-1.5 transition-colors duration-150 focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-600/15 hover:border-gray-400">
      <label
        className="relative size-6 shrink-0 cursor-pointer overflow-hidden rounded border border-gray-300"
        style={{ backgroundColor: value || "#ffffff" }}
        title="Pick a colour"
      >
        <input
          type="color"
          aria-label={`${label}: pick a colour`}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          value={value || "#000000"}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
      <input
        type="text"
        aria-label={`${label}: hex value`}
        placeholder="Default"
        className="w-full min-w-0 border-none bg-transparent px-1 text-sm text-gray-900 tabular-nums outline-none placeholder:text-gray-400"
        value={value}
        onChange={(e) => onChange(normalizeHex(e.target.value))}
      />
      {value ? (
        <IconButton label="Clear colour" onClick={() => onChange("")}>
          <FiX className="size-3.5" />
        </IconButton>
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
  <label className="block">
    <span className={labelClass}>{label}</span>
    <select
      className={getFieldClass(false, "cursor-pointer px-2.5")}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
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

  /* -------------------- UI -------------------- */

  return (
    <div>
      {type === "edit" && offerLoading ? (
        <SpinnerLoader />
      ) : (
        <>
          {/* Title and save stay in reach while the long form scrolls. */}
          <div className="sticky -top-4 z-20 -mx-4 -mt-4 mb-4 border-b border-line bg-canvas px-4 pt-3 lg:-top-6 lg:-mx-6 lg:-mt-6 lg:px-6">
            <PageHeader
              back={{ to: ROUTES.OFFERS.SPECIAL_OFFER, label: "Special offers" }}
              title={
                <span className="line-clamp-1">
                  {type === "add-new" ? "New special offer" : title || "Edit offer"}
                </span>
              }
              description={
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums">
                  <Badge dot tone={isLive ? "success" : "neutral"}>
                    {isLive ? "Live" : "Scheduled"}
                  </Badge>
                  <span>
                    {selectedProducts.length} product
                    {selectedProducts.length === 1 ? "" : "s"}
                  </span>
                  {specialDiscount ? <span>{specialDiscount}% off</span> : null}
                  {slug ? <span className="break-all">/{slug}</span> : null}
                </span>
              }
              actions={
                <Button
                  variant="primary"
                  onClick={handleSave}
                  loading={saving}
                  disabled={!title.trim()}
                >
                  {type === "add-new" ? "Save offer" : "Update offer"}
                </Button>
              }
            />
          </div>

          <div className="flex flex-col gap-4">
            <Panel
              title="Offer details"
              description="Shown on the offer page and the homepage section."
            >
              <div className="grid grid-cols-1 gap-6 md:grid-cols-[12rem_minmax(0,1fr)]">
                <div className="max-w-48">
                  <AdminImageSelector
                    label="Offer banner"
                    newImage={mainImage}
                    previousImage={bannerUrl!}
                    setNewImage={(e) =>
                      handleUploadFilesOnAws(e, setMainImage, true)
                    }
                  />
                </div>

                <div className="grid grid-cols-1 content-start gap-4 sm:grid-cols-2">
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
                    hint="Filled in from the title. Edit it if you need a different link."
                  />
                  <TextField
                    label="Description"
                    value={description}
                    onChange={setDescription}
                    placeholder="Short line shown under the title"
                    className="sm:col-span-2"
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
                  <TextField
                    label="Special discount (%)"
                    type="number"
                    value={specialDiscount}
                    onChange={(value) => setSpecialDiscount(Number(value))}
                  />
                </div>
              </div>
            </Panel>

            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
              <Panel
                flush
                title="Add products"
                description="Filter the catalogue, then add products to this offer."
                actions={
                  activeFilterCount ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={clearProductFilters}
                    >
                      Clear {activeFilterCount}{" "}
                      {activeFilterCount === 1 ? "filter" : "filters"}
                    </Button>
                  ) : null
                }
              >
                <div className="grid grid-cols-1 items-end gap-2 p-3 sm:grid-cols-2">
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
                    label="Brand"
                    value={brandFilter}
                    options={brandOptions}
                    onChange={setBrandFilter}
                  />
                  <SelectField
                    label="Category"
                    value={categoryFilter}
                    options={categoryOptions}
                    onChange={setCategoryFilter}
                  />
                </div>

                {!isLoading ? (
                  <div className="max-h-[560px] overflow-auto border-t border-line">
                    <ProductListToSelectForOrder
                      products={products?.results}
                      handleSelectProduct={handleSelectProduct}
                      selectedIds={selectedIds}
                    />
                  </div>
                ) : (
                  <SpinnerLoader />
                )}
              </Panel>

              <Panel
                flush
                title={`Selected products (${selectedProducts.length})`}
                description={`Drag to reorder. The homepage shows the first ${HOMEPAGE_OFFER_PRODUCT_LIMIT}.`}
              >
                <SortableProductList
                  products={selectedProducts}
                  onReorder={setSelectedProducts}
                  onRemove={handleRemoveProduct}
                  getPrice={(product) => product.discountPrice || product.price}
                  limit={HOMEPAGE_OFFER_PRODUCT_LIMIT}
                  overflowLabel="Shown on the offer page only"
                />
              </Panel>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Panel
                title="Homepage section"
                description={`Shows the first ${HOMEPAGE_OFFER_PRODUCT_LIMIT} products in your chosen order.`}
              >
                <div className="flex flex-col gap-4">
                  <AdminToggleField
                    label="Show on homepage"
                    description="The rest stay on the offer's own page."
                    checked={showInHomepage}
                    onChange={setShowInHomepage}
                  />
                  <AdminToggleField
                    label="Show 'See all' button"
                    description="Links through to the offer's own page, where every product is listed."
                    checked={showSeeAllButton}
                    onChange={setShowSeeAllButton}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                    <SelectField
                      label="Title and description position"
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

                  <div className="border-t border-line pt-4">
                    <p className="mb-3 text-xs font-medium text-gray-700">
                      Preview
                    </p>
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`min-w-0 flex-1 ${
                          contentAlignment === "center" ? "text-center" : ""
                        }`}
                      >
                        <h3
                          className="text-2xl font-semibold break-words"
                          style={{
                            color:
                              titleAnimation === "shine"
                                ? undefined
                                : titleColor || undefined,
                          }}
                        >
                          {title || "Special Offer"}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {description || "Offer description"}
                        </p>
                      </div>

                      {showSeeAllButton && seeAllPosition === "right" ? (
                        <span className="shrink-0 rounded-lg bg-black px-3 py-1 text-xs text-white">
                          See All
                        </span>
                      ) : null}
                    </div>

                    <div aria-hidden className="mt-3 grid grid-cols-4 gap-2">
                      {[0, 1, 2, 3].map((slot) => (
                        <div key={slot} className="h-14 rounded-md bg-gray-100" />
                      ))}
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
              </Panel>

              <Panel
                title="Navbar chip"
                description="Adds a shortcut to this offer in the storefront navbar."
              >
                <div className="flex flex-col gap-4">
                  <AdminToggleField
                    label="Show in navbar"
                    description="Links straight to this offer."
                    checked={showInNavbar}
                    onChange={setShowInNavbar}
                  />

                  <TextField
                    label="Navbar label"
                    value={navbarLabel}
                    onChange={setNavbarLabel}
                    placeholder={title || "Falls back to the offer title"}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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

                  <div className="border-t border-line pt-4">
                    <p className="mb-3 text-xs font-medium text-gray-700">
                      Preview
                    </p>
                    {/* Fallback colours are the storefront's own chip. */}
                    <span
                      className="inline-flex max-w-full items-center rounded-full border px-3 py-1 text-sm"
                      style={{
                        backgroundColor: navbarBgColor || "#ffffff",
                        color: navbarTextColor || "#000000",
                        borderColor: navbarBorderColor || "#e7cad1",
                      }}
                    >
                      <span className="truncate">
                        {navbarLabel || title || "Offer"}
                      </span>
                    </span>
                    <p className={hintClass}>
                      Colours only. The animation plays on the storefront.
                    </p>
                  </div>
                </div>
              </Panel>
            </div>

            <Panel
              title="SEO"
              description="Used by this offer's own page. Leave a field empty to fall back to the offer's title and description."
            >
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <CountedField
                  label="Meta title"
                  value={metaTitle}
                  onChange={setMetaTitle}
                  recommended={60}
                  placeholder={title ? `${title} | Bongoboti` : "Offer | Bongoboti"}
                  hint="Used exactly as written, so add the '| Bongoboti' suffix yourself."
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
                  hint="Comma separated."
                  className="lg:col-span-3"
                />
              </div>
            </Panel>
          </div>
        </>
      )}
    </div>
  );
};

export default AddOrEditOfferSectionPage;
