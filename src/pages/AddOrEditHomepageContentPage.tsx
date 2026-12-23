import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import { handleDeleteImageFromAws } from "@/Components/utils/deleteImage";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleBrand,
  SingleCategory,
  getAdminBrandsListApi,
  getAdminCategoryListApi,
  getAdminSingleHomeContentApi,
} from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import ProductPickerPanel from "@/Components/HomepageContentManage/ProductPickerPanel";
import { PickedProduct } from "@/Components/HomepageContentManage/SortableProductList";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";
import {
  FORM_PAGE_CLASS,
  RecordPageState,
} from "@/Components/SettingsUI/SettingsUI";
import {
  Button,
  buttonClass,
  Combobox,
  FormGrid,
  PageHeader,
  Panel,
  SelectField,
  TextAreaField,
  TextField,
  FormFooter,
} from "@/Components/ui";

const MAX_SELECTED_PRODUCTS = 10;

const AddOrEditHomepageContentPage = ({
  type,
}: {
  type: "add-new" | "edit";
}) => {
  const { id } = useParams();
  const navigate = useNavigate();

  /* -------------------- STATES -------------------- */

  const [selectedType, setSelectedType] = useState("brand");
  const [selectedOption, setSelectedOption] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [keywords, setKeywords] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [newImage, setNewImage] = useState<string>();
  const [previousImageUrl, setPreviousImageUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [selectedProducts, setSelectedProducts] = useState<PickedProduct[]>([]);
  /* -------------------- BRANDS & CATEGORIES -------------------- */

  const { api: getBrandsApi, getKey: getBrandsKey } = getAdminBrandsListApi();
  const { data: brands } = useQuery(getBrandsKey(), getBrandsApi);

  const { api: getCategoriesApi, getKey: getCategoriesKey } =
    getAdminCategoryListApi({ categoryType: "product" });
  const { data: categories } = useQuery(getCategoriesKey(), getCategoriesApi);

  const options =
    selectedType === "brand"
      ? brands?.results?.map((single: SingleBrand) => ({
          label: single.name,
          value: single.slug,
        }))
      : categories?.results?.map((single: SingleCategory) => ({
          label: single.name,
          value: single.slug,
        }));

  /* -------------------- GET SINGLE HOMEPAGE (EDIT) -------------------- */

  const { api: singleHomepageApi, getKey: singleHomepageKey } =
    getAdminSingleHomeContentApi(id as string);

  const {
    data: singleHomepage,
    isLoading: homepageLoading,
    isError,
    refetch,
  } = useQuery(singleHomepageKey(), singleHomepageApi, {
    refetchOnWindowFocus: false,
    enabled: type === "edit" && !!id,
  });

  useEffect(() => {
    if (singleHomepage?.results) {
      const content = singleHomepage.results;
      setSelectedType(content.selectedType || "brand");
      setSelectedOption(content.selectedOption || "");
      setMetaTitle(content.metaTitle || "");
      setMetaDescription(content.metaDescription || "");
      setImageAlt(content.imageAlt || "");
      setKeywords(content.keywords || "");
      setImageUrl(content.imageUrl || "");
      setPreviousImageUrl(content.imageUrl || "");
      setSelectedProducts(content.products || []);
    }
  }, [singleHomepage]);

  /* -------------------- AWS UPLOAD -------------------- */

  const handleUploadFilesOnAws = async (file: File | null) => {
    try {
      if (!file?.name) return toast.error("Invalid file");

      const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, {
        folderName: "categories",
        filename: file.name,
        extension: "png",
        contentType: file.type,
      });

      await fetch(res.data.signed_url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      setNewImage(res.data?.key);
      setImageUrl(res.data?.key);

      toast.success("File Uploaded");
    } catch {
      toast.error("Upload failed");
    }
  };

  /* -------------------- SAVE -------------------- */

  const handleSave = async () => {
    if (!selectedOption) return toast.error("Please select an option");

    const selectedBrand = brands?.results?.find(
      (brand: SingleBrand) => brand.slug === selectedOption,
    );
    const selectedCategory = categories?.results?.find(
      (category: SingleCategory) => category.slug === selectedOption,
    );

    const data = {
      imageUrl: imageUrl || null,
      selectedOption,
      selectedType,
      name:
        selectedType === "brand"
          ? (selectedBrand?.name ?? "")
          : (selectedCategory?.name ?? ""),
      metaTitle,
      metaDescription,
      imageAlt,
      keywords,
      products: selectedProducts.map((p) => p._id),
    };

    setIsSaving(true);
    try {
      if (type === "add-new") {
        await axios.post(`${BASE_URL_ADMIN}/homepage/add-new`, data);
        toast.success("Homepage content added successfully");
      } else {
        if (previousImageUrl && imageUrl !== previousImageUrl) {
          await handleDeleteImageFromAws(previousImageUrl);
        }
        await axios.patch(`${BASE_URL_ADMIN}/homepage/update/${id}`, data);
        toast.success("Homepage content updated successfully");
      }
      navigate("/homepage");
    } catch {
      toast.error(
        type === "add-new"
          ? "Failed to add homepage content"
          : "Failed to update homepage content",
      );
    } finally {
      setIsSaving(false);
    }
  };

  /* -------------------- UI -------------------- */

  // On an error too: an empty form here would overwrite the saved section.
  if (type === "edit" && (homepageLoading || isError))
    return (
      <RecordPageState
        className={FORM_PAGE_CLASS}
        title="Edit homepage section"
        error={isError ? "This section could not be loaded." : undefined}
        onRetry={() => refetch()}
      />
    );

  return (
    <div className={FORM_PAGE_CLASS}>
      <PageHeader
        title={
          type === "add-new" ? "New homepage section" : "Edit homepage section"
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="order-last flex min-w-0 flex-col gap-5 xl:order-none">
          <ProductPickerPanel
            description="Drag to set the order on the homepage."
            products={selectedProducts}
            onChange={setSelectedProducts}
            max={MAX_SELECTED_PRODUCTS}
          />

          <Panel
            title="SEO"
            description="Optional. Shapes how this appears in search."
          >
            <FormGrid>
              <TextField
                label="Meta title"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                helper={
                  <SeoFieldMeter kind="title" value={metaTitle} showWordCount />
                }
              />
              <TextField
                label="Image alt text"
                placeholder="Describe what is in the image"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                helper={<SeoFieldMeter kind="alt" value={imageAlt} />}
              />
              <TextAreaField
                label="Meta description"
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                helper={
                  <SeoFieldMeter
                    kind="description"
                    value={metaDescription}
                    showWordCount
                  />
                }
              />
              <TextAreaField
                label="Keywords"
                placeholder="Comma separated"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                helper={<SeoFieldMeter kind="keywords" value={keywords} />}
              />
            </FormGrid>
          </Panel>
        </div>

        <Panel title="Section">
          <div className="flex flex-col gap-5">
            <SelectField
              label="Type"
              required
              value={selectedType}
              options={[
                { value: "category", label: "Category" },
                { value: "brand", label: "Brand" },
              ]}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setSelectedOption("");
              }}
            />
            <Combobox
              label={selectedType === "brand" ? "Brand" : "Category"}
              required
              placeholder={
                selectedType === "brand" ? "Select brand" : "Select category"
              }
              value={selectedOption}
              valueLabel={singleHomepage?.results?.name}
              options={options ?? []}
              onChange={setSelectedOption}
            />
            <AdminImageSelector
              label="Section image"
              newImage={newImage}
              previousImage={imageUrl}
              setNewImage={(file) => handleUploadFilesOnAws(file)}
            />
          </div>
        </Panel>
      </div>

      <FormFooter>
        <Link to="/homepage" className={buttonClass("secondary")}>
          Cancel
        </Link>
        <Button variant="primary" onClick={handleSave} loading={isSaving}>
          {type === "add-new" ? "Save section" : "Update section"}
        </Button>
      </FormFooter>
    </div>
  );
};

export default AddOrEditHomepageContentPage;
