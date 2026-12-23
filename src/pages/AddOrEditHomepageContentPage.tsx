import ProductListToSelectForOrder from "@/Components/Orders/ProductListToSelectForOrder";
import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import CustomDropdown from "@/Components/ReusableComponents/CustomDropdown/CustomDropdown";
import CustomPagination from "@/Components/ReusableComponents/PaginationComponent/CustomPagination";
import ReusableFilterInput from "@/Components/ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import { handleDeleteImageFromAws } from "@/Components/utils/deleteImage";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleBrand,
  SingleCategory,
  getAdminBrandsListApi,
  getAdminCategoryListApi,
  getAdminSingleHomeContentApi,
} from "@/services/adminBannerBrandAndXategoryServices";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

import SortableProductList from "@/Components/HomepageContentManage/SortableProductList";
import { FormField } from "@/Components/ReusableComponents/AdminFormModal";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import { Button, PageHeader, Panel } from "@/Components/ui";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";

const MAX_SELECTED_PRODUCTS = 10;

const inputClass = getFieldClass(false, "px-3");
const selectClass = getFieldClass(false, "cursor-pointer px-2.5");
const textareaClass = getFieldClass(false, "h-24 resize-y px-3 py-2");

const AddOrEditHomepageContentPage = ({ type }: { type: "add-new" | "edit" }) => {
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
  const [newImage, setNewImage] = useState<any>();
  const [previousImageUrl, setPreviousImageUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
  const [productName, setProductName] = useState("");
  const [productId, setProductId] = useState("");
  const [filterBrand, setFilterBrand] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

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

  const { data: singleHomepage, isLoading: homepageLoading } = useQuery(
    singleHomepageKey(),
    singleHomepageApi,
    { refetchOnWindowFocus: false, enabled: type === "edit" && !!id },
  );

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

  /* -------------------- PRODUCT LIST -------------------- */

  const { api, getKey } = getAdminProductListApi({
    id: productId,
    name: productName,
    brand: filterBrand,
    productCategory: filterCategory,
    isAvailable: "true",
    size,
    page,
  } as any);

  const { data: products, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  /* -------------------- PRODUCT SELECTION -------------------- */

  const handleSelectProduct = (product: AdminSingleProductType) => {
    const exists = selectedProducts.some((p) => p._id === product._id);
    if (exists) return toast.error("Already added");

    if (selectedProducts.length >= MAX_SELECTED_PRODUCTS)
      return toast.error(
        `You can select maximum ${MAX_SELECTED_PRODUCTS} products`,
      );

    setSelectedProducts((prev) => [...prev, product]);
    toast.success("Added");
  };

  const handleRemoveProduct = (_id: string) => {
    setSelectedProducts((prev) =>
      prev.filter((product) => product._id !== _id),
    );
  };

  /* -------------------- PRODUCT FILTERS -------------------- */

  const handleProductFilterChange = (
    setter: (value: string) => void,
    value: string,
  ) => {
    setter(value);
    setPage(1);
  };

  const handleClearProductFilters = () => {
    setProductId("");
    setProductName("");
    setFilterBrand("");
    setFilterCategory("");
    setPage(1);
  };

  const hasActiveProductFilters = Boolean(
    productId || productName || filterBrand || filterCategory,
  );

  /* -------------------- AWS UPLOAD -------------------- */

  const handleUploadFilesOnAws = async (file: any) => {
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
    } catch (error) {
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
    } catch (error) {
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

  return (
    <div>
      {type === "edit" && homepageLoading ? (
        <SpinnerLoader />
      ) : (
        <>
          <PageHeader
            back={{ to: "/homepage", label: "Homepage content" }}
            title={
              type === "add-new" ? "New homepage section" : "Edit homepage section"
            }
            actions={
              <Button variant="primary" onClick={handleSave} loading={isSaving}>
                {type === "add-new" ? "Save section" : "Update section"}
              </Button>
            }
          />

          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
            <Panel title="Section">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
                <FormField label="Type" required>
                  <select
                    className={selectClass}
                    value={selectedType}
                    onChange={(e) => {
                      setSelectedType(e.target.value);
                      setSelectedOption("");
                    }}
                    required
                  >
                    <option value="" disabled label="Select type" />
                    <option value="category" label="Category" />
                    <option value="brand" label="Brand" />
                  </select>
                </FormField>
                <FormField
                  label={selectedType === "brand" ? "Brand" : "Category"}
                  required
                >
                  <select
                    className={selectClass}
                    value={selectedOption}
                    onChange={(e) => setSelectedOption(e.target.value)}
                    required
                  >
                    <option
                      value=""
                      disabled
                      label={
                        selectedType === "brand"
                          ? "Select brand"
                          : "Select category"
                      }
                    />
                    {options?.map((option: any) => (
                      <option
                        key={option.value}
                        value={option.value}
                        label={option.label}
                      />
                    ))}
                  </select>
                </FormField>
                <div className="max-w-60">
                  <AdminImageSelector
                    label="Section image"
                    newImage={newImage}
                    previousImage={imageUrl}
                    setNewImage={(e) => handleUploadFilesOnAws(e)}
                  />
                </div>
              </div>
            </Panel>

            <Panel
              title="SEO"
              description="Optional. Shapes how this appears in search."
              className="xl:col-span-2"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField label="Meta title">
                  <input
                    type="text"
                    className={inputClass}
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                  />
                  <SeoFieldMeter kind="title" value={metaTitle} showWordCount />
                </FormField>
                <FormField label="Image alt">
                  <input
                    type="text"
                    className={inputClass}
                    placeholder="Describe what is in the image"
                    value={imageAlt}
                    onChange={(e) => setImageAlt(e.target.value)}
                  />
                  <SeoFieldMeter kind="alt" value={imageAlt} />
                </FormField>
                <FormField label="Meta description">
                  <textarea
                    className={textareaClass}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                  />
                  <SeoFieldMeter
                    kind="description"
                    value={metaDescription}
                    showWordCount
                  />
                </FormField>
                <FormField label="Keywords">
                  <textarea
                    className={textareaClass}
                    placeholder="Comma separated"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                  />
                  <SeoFieldMeter kind="keywords" value={keywords} />
                </FormField>
              </div>
            </Panel>
          </div>

          <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
            <Panel
              flush
              title="Add products"
              actions={
                hasActiveProductFilters ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleClearProductFilters}
                  >
                    Clear filters
                  </Button>
                ) : null
              }
            >
              <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
                <ReusableFilterInput
                  previousValue={productId}
                  handleClick={(v: string) =>
                    handleProductFilterChange(setProductId, v)
                  }
                  placeholder="Product SKU"
                />
                <ReusableFilterInput
                  previousValue={productName}
                  handleClick={(v: string) =>
                    handleProductFilterChange(setProductName, v)
                  }
                  placeholder="Product name"
                />
                <CustomDropdown
                  options={
                    brands?.results?.map((single: SingleBrand) => ({
                      label: single.name,
                      value: single.slug,
                    })) ?? []
                  }
                  selectedValue={filterBrand}
                  onSelect={(value: string) =>
                    handleProductFilterChange(setFilterBrand, value)
                  }
                  width="100%"
                  placeholder="All brands"
                />
                <CustomDropdown
                  options={
                    categories?.results?.map((single: SingleCategory) => ({
                      label: single.name,
                      value: single.slug,
                    })) ?? []
                  }
                  selectedValue={filterCategory}
                  onSelect={(value: string) =>
                    handleProductFilterChange(setFilterCategory, value)
                  }
                  width="100%"
                  placeholder="All categories"
                />
              </div>

              {!isLoading ? (
                <>
                  <div className="overflow-x-auto border-t border-line">
                    <ProductListToSelectForOrder
                      products={products?.results}
                      handleSelectProduct={handleSelectProduct}
                      selectedIds={selectedProducts.map((p) => p._id)}
                    />
                  </div>
                  {products?.totalPage ? (
                    <CustomPagination
                      className="justify-end border-t border-line p-3"
                      currentPage={page}
                      currentSize={size}
                      totalPages={products.totalPage}
                      handlePageChange={(newPage: number) => setPage(newPage)}
                      handleLimitChange={(limit: number) => {
                        setSize(limit);
                        setPage(1);
                      }}
                      showSize
                    />
                  ) : null}
                </>
              ) : (
                <SpinnerLoader />
              )}
            </Panel>

            <Panel
              flush
              title="Selected products"
              description={`${selectedProducts.length} of ${MAX_SELECTED_PRODUCTS}. Drag to set the order on the homepage.`}
            >
              <SortableProductList
                products={selectedProducts}
                onReorder={setSelectedProducts}
                onRemove={handleRemoveProduct}
              />
            </Panel>
          </div>
        </>
      )}
    </div>
  );
};

export default AddOrEditHomepageContentPage;
