import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import { getOfferSchedule } from "@/Components/HomepageContentManage/offerSchedule";
import ProductPickerPanel from "@/Components/HomepageContentManage/ProductPickerPanel";
import { PickedProduct } from "@/Components/HomepageContentManage/SortableProductList";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";
import {
  FORM_PAGE_CLASS,
  RecordPageState,
  SectionNav,
  SettingsCard,
} from "@/Components/SettingsUI/SettingsUI";
import {
  Badge,
  Button,
  buttonClass,
  ColorField,
  DateTimeField,
  FormGrid,
  PageHeader,
  PercentField,
  SelectField,
  Switch,
  TextAreaField,
  TextField,
  FormFooter,
} from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  getSingleSpecialOfferApi,
  createSpecialOfferApi,
  updateSpecialOfferApi,
} from "@/services/specialOfferServices";
import {
  CONTENT_ALIGNMENT_OPTIONS,
  HOMEPAGE_OFFER_PRODUCT_LIMIT,
  NAVBAR_ANIMATION_OPTIONS,
  SEE_ALL_POSITION_OPTIONS,
  TITLE_ANIMATION_OPTIONS,
} from "@/utils/homepageOfferStyles";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ROUTES } from "@/Routes";
import { Link, useParams } from "react-router-dom";

const SECTIONS = [
  { id: "offer-details", label: "Details" },
  { id: "offer-products", label: "Products" },
  { id: "offer-homepage", label: "Homepage section" },
  { id: "offer-navbar", label: "Navbar chip" },
  { id: "offer-seo", label: "SEO" },
] as const;

/** The API answers a rejected colour or animation with a 400 and a reason. */
const saveErrorMessage = (error: unknown, fallback: string) =>
  (axios.isAxiosError(error) && error.response?.data?.message) || fallback;

const normalizeHex = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
};

/** Empty means "use the storefront's own styling"; a pasted hex may lack the "#". */
const OptionalColor = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) => (
  <ColorField
    label={label}
    value={value}
    onChange={(next) => onChange(normalizeHex(next))}
    helper={value ? "Clear the code to use the default." : "Storefront default"}
  />
);

const SeeAllPreview = () => (
  <span className="shrink-0 rounded-md bg-black px-3 py-1 text-xs text-white">
    See All
  </span>
);

const AddOrEditOfferSectionPage = ({ type }: { type: "add-new" | "edit" }) => {
  const { id } = useParams();
  /* -------------------- STATES -------------------- */

  const [selectedProducts, setSelectedProducts] = useState<PickedProduct[]>([]);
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

  const {
    data: specialOffer,
    isLoading: offerLoading,
    isError,
    refetch,
  } = useQuery(specialOfferGetKey(), specialOfferApi, {
    refetchOnWindowFocus: false,
    enabled: type === "edit",
  });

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

  const schedule = getOfferSchedule(startTime, endTime);

  /* -------------------- SAVE OFFER -------------------- */

  const { api: SaveSpecialOfferApi } = createSpecialOfferApi();

  const { mutate: saveOffer, isLoading: saving } = useMutation(
    SaveSpecialOfferApi,
    {
      onSuccess: () => toast.success("Special offer saved successfully"),
      onError: (error) =>
        toast.error(saveErrorMessage(error, "Failed to save offer")),
    },
  );

  //update offer api
  const { api: AdminUpdateOfferApi } = updateSpecialOfferApi();
  const { mutateAsync: adminUpdateOfferMutedAsync, isLoading: updating } =
    useMutation(AdminUpdateOfferApi, {
      onSuccess: () => toast.success("Special offer updated successfully"),
      onError: (error) =>
        toast.error(saveErrorMessage(error, "Failed to update offer")),
    });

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

  /* -------------------- AWS UPLOAD -------------------- */

  const handleUploadFilesOnAws = async (
    file: File | null,
    handleSet: (key: string) => void,
    isMainImage: boolean,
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
    } catch {
      toast.error("Upload failed");
    }
  };

  /* -------------------- UI -------------------- */

  // On an error too: an empty form here would overwrite the saved offer.
  if (type === "edit" && (offerLoading || isError))
    return (
      <RecordPageState
        className={FORM_PAGE_CLASS}
        title="Edit offer"
        error={isError ? "This offer could not be loaded." : undefined}
        onRetry={() => refetch()}
      />
    );

  return (
    <div className={FORM_PAGE_CLASS}>
      <PageHeader
        title={type === "add-new" ? "New special offer" : title || "Edit offer"}
        status={
          <Badge dot tone={schedule.tone}>
            {schedule.label}
          </Badge>
        }
        description={
          slug ? <span className="break-all">/{slug}</span> : undefined
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[11rem_minmax(0,1fr)]">
        <SectionNav sections={SECTIONS} />

        <div className="flex min-w-0 flex-col gap-5">
          <SettingsCard
            id="offer-details"
            title="Offer details"
            description="Shown on the offer page and the homepage section."
          >
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 xl:grid-cols-[10rem_minmax(0,1fr)]">
              <AdminImageSelector
                label="Offer banner"
                newImage={mainImage}
                previousImage={bannerUrl}
                setNewImage={(file) =>
                  handleUploadFilesOnAws(file, setMainImage, true)
                }
              />
              <FormGrid className="content-start">
                <TextField
                  label="Offer title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Eid mega sale"
                />
                <TextField
                  label="Slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="eid-mega-sale"
                  helper="Filled in from the title. Edit it if you need a different link."
                />
                <TextField
                  label="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short line shown under the title"
                  className="sm:col-span-full"
                />
                <DateTimeField
                  clearable
                  label="Start time"
                  value={startTime}
                  onChange={setStartTime}
                />
                <DateTimeField
                  clearable
                  label="End time"
                  value={endTime}
                  onChange={setEndTime}
                  helper="Leave both empty to run the offer indefinitely."
                />
                <PercentField
                  label="Special discount"
                  value={specialDiscount}
                  onChange={(e) => setSpecialDiscount(Number(e.target.value))}
                />
              </FormGrid>
            </div>
          </SettingsCard>

          <ProductPickerPanel
            id="offer-products"
            description={`Drag to reorder. The homepage shows the first ${HOMEPAGE_OFFER_PRODUCT_LIMIT}.`}
            products={selectedProducts}
            onChange={setSelectedProducts}
            getPrice={(product) => product.discountPrice || product.price}
            limit={HOMEPAGE_OFFER_PRODUCT_LIMIT}
            overflowLabel="Shown on the offer page only"
          />

          <SettingsCard
            id="offer-homepage"
            title="Homepage section"
            description={`Shows the first ${HOMEPAGE_OFFER_PRODUCT_LIMIT} products in your chosen order.`}
          >
            <Switch
              placement="end"
              label="Show on homepage"
              description="The rest stay on the offer's own page."
              checked={showInHomepage}
              onChange={setShowInHomepage}
            />
            <Switch
              placement="end"
              label="Show 'See all' button"
              description="Links through to the offer's own page, where every product is listed."
              checked={showSeeAllButton}
              onChange={setShowSeeAllButton}
            />
            <FormGrid>
              <OptionalColor
                label="Title colour"
                value={titleColor}
                onChange={setTitleColor}
              />
              <SelectField
                label="Title animation"
                value={titleAnimation}
                options={TITLE_ANIMATION_OPTIONS}
                onChange={(e) => setTitleAnimation(e.target.value)}
              />
              <SelectField
                label="Title and description position"
                value={contentAlignment}
                options={CONTENT_ALIGNMENT_OPTIONS}
                onChange={(e) => setContentAlignment(e.target.value)}
              />
              {showSeeAllButton ? (
                <SelectField
                  label="'See all' position"
                  value={seeAllPosition}
                  options={SEE_ALL_POSITION_OPTIONS}
                  onChange={(e) => setSeeAllPosition(e.target.value)}
                />
              ) : null}
            </FormGrid>

            <div className="border-t border-line pt-5">
              <p className="mb-3 text-xs font-medium text-gray-700">Preview</p>
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`min-w-0 flex-1 ${
                    contentAlignment === "center" ? "text-center" : ""
                  }`}
                >
                  <p
                    className="text-2xl font-semibold break-words text-gray-900"
                    style={{
                      color:
                        titleAnimation === "shine"
                          ? undefined
                          : titleColor || undefined,
                    }}
                  >
                    {title || "Special Offer"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {description || "Offer description"}
                  </p>
                </div>
                {showSeeAllButton && seeAllPosition === "right" ? (
                  <SeeAllPreview />
                ) : null}
              </div>
              <div aria-hidden className="mt-3 grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((slot) => (
                  <div key={slot} className="h-14 rounded-md bg-gray-100" />
                ))}
              </div>
              {showSeeAllButton && seeAllPosition === "bottom" ? (
                <div className="mt-3 text-center">
                  <SeeAllPreview />
                </div>
              ) : null}
            </div>
          </SettingsCard>

          <SettingsCard
            id="offer-navbar"
            title="Navbar chip"
            description="Adds a shortcut to this offer in the storefront navbar."
          >
            <Switch
              placement="end"
              label="Show in navbar"
              description="Links straight to this offer."
              checked={showInNavbar}
              onChange={setShowInNavbar}
            />
            <FormGrid>
              <TextField
                label="Navbar label"
                value={navbarLabel}
                onChange={(e) => setNavbarLabel(e.target.value)}
                placeholder={title || "Falls back to the offer title"}
              />
              <SelectField
                label="Navbar animation"
                value={navbarAnimation}
                options={NAVBAR_ANIMATION_OPTIONS}
                onChange={(e) => setNavbarAnimation(e.target.value)}
              />
            </FormGrid>
            <FormGrid cols={3}>
              <OptionalColor
                label="Background"
                value={navbarBgColor}
                onChange={setNavbarBgColor}
              />
              <OptionalColor
                label="Text"
                value={navbarTextColor}
                onChange={setNavbarTextColor}
              />
              <OptionalColor
                label="Border"
                value={navbarBorderColor}
                onChange={setNavbarBorderColor}
              />
            </FormGrid>

            <div className="border-t border-line pt-5">
              <p className="mb-3 text-xs font-medium text-gray-700">Preview</p>
              {/* Fallback colours stand in for the storefront's own chip. */}
              <span
                className="inline-flex max-w-full items-center rounded-full border border-brand-200 bg-white px-3 py-1 text-sm text-black"
                style={{
                  backgroundColor: navbarBgColor || undefined,
                  color: navbarTextColor || undefined,
                  borderColor: navbarBorderColor || undefined,
                }}
              >
                <span className="truncate">
                  {navbarLabel || title || "Offer"}
                </span>
              </span>
              <p className="mt-1.5 text-xs text-gray-500">
                Colours only. The animation plays on the storefront.
              </p>
            </div>
          </SettingsCard>

          <SettingsCard
            id="offer-seo"
            title="SEO"
            description="Used by this offer's own page. Leave a field empty to fall back to the offer's title and description."
          >
            <TextField
              label="Meta title"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              placeholder={title ? `${title} | Bongoboti` : "Offer | Bongoboti"}
              helper={
                <>
                  Used exactly as written, so add the "| Bongoboti" suffix
                  yourself.
                  <SeoFieldMeter kind="title" value={metaTitle} />
                </>
              }
            />
            <TextAreaField
              label="Meta description"
              rows={3}
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              placeholder={description || "One or two lines for search results"}
              helper={
                <SeoFieldMeter kind="description" value={metaDescription} />
              }
            />
            <TextField
              label="Keywords"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="eid sale, saree offer, discount"
              helper="Comma separated."
            />
          </SettingsCard>
        </div>
      </div>

      <FormFooter
        status={
          <span className="tabular-nums">
            {selectedProducts.length} product
            {selectedProducts.length === 1 ? "" : "s"}
            {specialDiscount ? `, ${specialDiscount}% off` : ""}
          </span>
        }
      >
        <Link
          to={ROUTES.OFFERS.SPECIAL_OFFER}
          className={buttonClass("secondary")}
        >
          Cancel
        </Link>
        <Button
          variant="primary"
          onClick={handleSave}
          loading={saving || updating}
          disabled={!title.trim()}
        >
          {type === "add-new" ? "Save offer" : "Update offer"}
        </Button>
      </FormFooter>
    </div>
  );
};

export default AddOrEditOfferSectionPage;
