import ProductListToSelectForOrder from "@/Components/Orders/ProductListToSelectForOrder";
import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import CustomDropdown from "@/Components/ReusableComponents/CustomDropdown/CustomDropdown";
import CustomPagination from "@/Components/ReusableComponents/PaginationComponent/CustomPagination";
import ReusableFilterInput from "@/Components/ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import { handleDeleteImageFromAws } from "@/Components/utils/deleteImage";
import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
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

/* Drag & Drop */
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";

const MAX_SELECTED_PRODUCTS = 10;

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

  /* -------------------- DRAG & DROP -------------------- */

  const sensors = useSensors(useSensor(PointerSensor));

  const SortableItem = ({ product }: any) => {
    const { attributes, listeners, setNodeRef, transform, transition } =
      useSortable({ id: product._id });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        className="flex items-center gap-4 bg-white border rounded-xl p-3 mb-3 shadow-sm"
      >
        <div {...listeners} className="cursor-grab text-gray-400">
          ☰
        </div>

        <div className="relative w-16 h-16 rounded-lg overflow-hidden">
          <img
            src={`${AWS_IMAGE_URL}/${product.mainImageUrl}`}
            alt={product.name}
            className="object-cover"
          />
        </div>

        <div className="flex-1">
          <p className="font-semibold text-sm">{product.name}</p>
          <p className="text-xs text-gray-500">৳ {product.price}</p>
        </div>

        <button
          onClick={() => handleRemoveProduct(product._id)}
          className="text-red-500 text-sm hover:underline"
        >
          Remove
        </button>
      </div>
    );
  };

  /* -------------------- UI -------------------- */

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
      {type === "edit" && homepageLoading ? (
        <SpinnerLoader />
      ) : (
        <>
          {/* CONTENT SETTINGS */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-md mb-8">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl md:text-2xl font-bold">
                🏠 Homepage Content Settings
              </h2>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="w-full sm:w-auto bg-black text-white px-8 py-3 rounded-xl hover:opacity-90 transition disabled:bg-slate-300"
              >
                {isSaving
                  ? type === "add-new"
                    ? "Saving..."
                    : "Updating..."
                  : type === "add-new"
                    ? "Save Content"
                    : "Update Content"}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-3 xl:col-span-2">
                <AdminImageSelector
                  label="Content Image"
                  newImage={newImage}
                  previousImage={imageUrl}
                  setNewImage={(e) => handleUploadFilesOnAws(e)}
                />
              </div>

              <div className="md:col-span-9 xl:col-span-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                <div className="flex flex-col">
                  <label className="text-sm font-medium mb-1">
                    Select Type
                  </label>
                  <select
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none transition focus:border-black focus:bg-white focus:ring-2 focus:ring-black/10"
                    value={selectedType}
                    onChange={(e) => {
                      setSelectedType(e.target.value);
                      setSelectedOption("");
                    }}
                    required
                  >
                    <option value="" disabled label="Select Product Type" />
                    <option value="category" label="Category" />
                    <option value="brand" label="Brand" />
                  </select>
                </div>

                <div className="flex flex-col">
                  <label className="text-sm font-medium mb-1">
                    Select {selectedType === "brand" ? "Brand" : "Category"}
                  </label>
                  <select
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none transition focus:border-black focus:bg-white focus:ring-2 focus:ring-black/10"
                    value={selectedOption}
                    onChange={(e) => setSelectedOption(e.target.value)}
                    required
                  >
                    <option value="" disabled label="Select url" />
                    {options?.map((option: any) => (
                      <option
                        key={option.value}
                        value={option.value}
                        label={option.label}
                      />
                    ))}
                  </select>
                </div>

                <div className="flex flex-col">
                  <label className="text-sm font-medium mb-1">Meta Title</label>
                  <input
                    type="text"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none transition focus:border-black focus:bg-white focus:ring-2 focus:ring-black/10"
                    placeholder="Enter Meta Title"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                  />
                  <SeoFieldMeter kind="title" value={metaTitle} showWordCount />
                </div>

                <div className="flex flex-col">
                  <label className="text-sm font-medium mb-1">Image Alt</label>
                  <input
                    type="text"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none transition focus:border-black focus:bg-white focus:ring-2 focus:ring-black/10"
                    placeholder="Enter image alt"
                    value={imageAlt}
                    onChange={(e) => setImageAlt(e.target.value)}
                  />
                  <SeoFieldMeter kind="alt" value={imageAlt} />
                </div>

                <div className="flex flex-col">
                  <label className="text-sm font-medium mb-1">
                    Meta Description
                  </label>
                  <textarea
                    rows={3}
                    className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none transition focus:border-black focus:bg-white focus:ring-2 focus:ring-black/10"
                    placeholder="Enter meta descriptions"
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                  />
                  <SeoFieldMeter kind="description" value={metaDescription} showWordCount />
                </div>

                <div className="flex flex-col">
                  <label className="text-sm font-medium mb-1">Keywords</label>
                  <textarea
                    rows={3}
                    className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none transition focus:border-black focus:bg-white focus:ring-2 focus:ring-black/10"
                    placeholder="Enter keywords"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                  />
                  <SeoFieldMeter kind="keywords" value={keywords} />
                </div>
              </div>
            </div>
          </div>

          {/* PRODUCT SELECTION */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-md">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">Select Products</h3>
                {hasActiveProductFilters && (
                  <button
                    onClick={handleClearProductFilters}
                    className="rounded-lg border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-100"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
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
                  placeholder="Product Name"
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
                  placeholder="Select Brand"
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
                  placeholder="Select Category"
                />
              </div>

              {!isLoading ? (
                <>
                  <ProductListToSelectForOrder
                    products={products?.results}
                    handleSelectProduct={handleSelectProduct}
                  />
                  {products?.totalPage ? (
                    <CustomPagination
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
            </div>

            {/* SELECTED + DRAG */}
            <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-md">
              <h3 className="font-semibold mb-4">
                Selected Products ({selectedProducts.length}/
                {MAX_SELECTED_PRODUCTS})
              </h3>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={(event) => {
                  const { active, over } = event;
                  if (over && active.id !== over.id) {
                    const oldIndex = selectedProducts.findIndex(
                      (i) => i._id === active.id,
                    );
                    const newIndex = selectedProducts.findIndex(
                      (i) => i._id === over.id,
                    );

                    setSelectedProducts((items) =>
                      arrayMove(items, oldIndex, newIndex),
                    );
                  }
                }}
              >
                <SortableContext
                  items={selectedProducts.map((p) => p._id)}
                  strategy={verticalListSortingStrategy}
                >
                  {selectedProducts.map((product) => (
                    <SortableItem key={product._id} product={product} />
                  ))}
                </SortableContext>
              </DndContext>
            </div>
          </div>
        </>
      )}
    </div>
  );
};;

export default AddOrEditHomepageContentPage;
