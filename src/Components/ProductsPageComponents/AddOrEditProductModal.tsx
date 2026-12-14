import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import { Option } from "@/Components/utils/filterOptionData";
import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleBrand,
  SingleCategory,
  SingleOrigin,
  SubCategory,
  getAdminBrandsListApi,
  getAdminCategoryListApi,
  getAdminOriginListApi,
  getAdminFabricListApi,
  getAdminOccasionsListApi,
} from "@/services/adminBannerBrandAndXategoryServices";
import {
  adminAddNewProductApi,
  adminUpdateProductApi,
  getAdminSingleProductDetailsApi,
} from "@/services/adminProductsServices";
import { getAdminProductTypesApi } from "@/services/adminProductTypeServices";
import { generateProductContentWithAi } from "@/services/aiProductAutofillServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useFormik } from "formik";
import Multiselect from "multiselect-react-dropdown";
import { ReactNode, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FiAward,
  FiCheckCircle,
  FiPackage,
  FiStar,
  FiCpu,
  FiTrendingUp,
  FiZap,
  FiClock,
  FiLink,
} from "react-icons/fi";
import Swal from "sweetalert2";
import * as Yup from "yup";
import AdminCustomDropdown from "../ReusableComponents/AdminCustomDropdown";
import AdminCustomInput from "../ReusableComponents/AdminCustomInput";
import AdminImageSelector from "../ReusableComponents/AdminImageSelector";
import SeoFieldMeter from "../ReusableComponents/SeoFieldMeter";
import AdminToggleField from "../ReusableComponents/AdminToggleField";
import CustomTextEditorTwo from "../ReusableComponents/CustomTextEditorTwo";
import { getFieldClass } from "../ReusableComponents/formFieldStyles";
import Modal from "../ReusableComponents/Modal/Modal";
import AddImagesComponent from "./AddImagesComponent";
import SelectCombineProductModal from "./SelectCombineProductModal";
import SelectProductsField from "./SelectProductsField";

interface Props {
  type: string;
  productId?: string;
}

interface CombinerProductType {
  slug: string;
  name: string;
  mainImageUrl: string;
  _id: string;
}

const formikInitialValues = {
  name: "",
  sku: "",
  posProductId: "",
  slug: "",
  size: "Free size",
  price: "",
  buyingPrice: "",
  discountPrice: "",
  mainImageUrl: "",
  images: "",
  brand: "",
  brandSlug: "",
  categorySlug: "",
  subCategorySlug: "",
  ingredients: "",
  occasion: "",
  fabric: "",
  // A slug, like every option in the dropdown: a name matches no main-category
  // page and hides the products from it.
  productType: "saree",
  origin: "",
  totalSold: 0,
  isFeatured: "false",
  isTopSelling: "false",
  isCombo: "false",
  isOnSale: "false",
  isAvailable: "true",
  isNewArrival: "false",
  isBestSeller: "false",
  isPreOrder: "false",
  availableQuantity: 0,
  details: "",
  productDescription: "",
  howToUse: "",
  banglaDescription: "bangla",
  video: "",
  showInHome: "false",
  metaTitle: "",
  metaDescription: "",
  keywords: "",
  mainImageAlt: "",
  imageOneAlt: "",
  imageTwoAlt: "",
  imageThreeAlt: "",
  productWiseSerial: 1,
  categoryWiseSerial: 1,
  brandWiseSerial: 1,
  faqs: [] as { question: string; answer: string }[],
};

const STATUS_TOGGLES: {
  name: string;
  label: string;
  description: string;
  icon: ReactNode;
}[] = [
  /* {
    name: "showInHome",
    label: "Show In Home",
    description: "Display this product on the homepage",
    icon: <FiHome />,
  }, */
  {
    name: "isNewArrival",
    label: "New Arrival",
    description: "Tag the product as newly arrived",
    icon: <FiZap />,
  },
  {
    name: "isBestSeller",
    label: "Best Seller",
    description: "Show the best seller badge",
    icon: <FiAward />,
  },
  {
    name: "isFeatured",
    label: "Featured",
    description: "Highlight in featured collections",
    icon: <FiStar />,
  },
  {
    name: "isTopSelling",
    label: "Top Selling",
    description: "List under top selling products",
    icon: <FiTrendingUp />,
  },
  {
    name: "isCombo",
    label: "Combo Package",
    description: "Product is sold as a combo",
    icon: <FiPackage />,
  },
  {
    name: "isAvailable",
    label: "Taking Orders",
    description: "Customers can order this product",
    icon: <FiCheckCircle />,
  },
  {
    name: "isPreOrder",
    label: "Pre-Order",
    description: "Customers pre-order it; turns Taking Orders off",
    icon: <FiClock />,
  },
];

const validation = Yup.object({
  name: Yup.string().required("Product name is required"),
  slug: Yup.string().required("Slug is required"),
  price: Yup.number().required("Price is required"),
  buyingPrice: Yup.number().required("Buying Price is required"),
  discountPrice: Yup.number()
    .min(0, "Discount Price cannot be negative")
    .required("Discount Price required"),
  mainImageUrl: Yup.string().required("Main image is required"),
  // brand: Yup.string().required("brand is required"),
  brandSlug: Yup.string().required("brand is required"),
  categorySlug: Yup.string().required("product category is required"),
  availableQuantity: Yup.number().required("Available Quantity is required"),
  productType: Yup.string().required("product type is required"),
  details: Yup.string().required("details is required"),
  productDescription: Yup.string().required("Description is required"),
  // banglaDescription: Yup.string().required("Bangla Description is required"),
  showInHome: Yup.string().required("Show In Home is required"),
});

const AddOrEditProduct = ({ type, productId }: Props) => {
  const [mainImage, setMainImage] = useState<string>();
  const [images, setImages] = useState<string[]>();
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>();
  const [selectedFabric, setSelectedFabric] = useState<string[]>();

  const [preSelectedOccasions, setPreSelectedOccasions] = useState<any>();
  const [preSelectedFabrics, setPreSelectedFabrics] = useState<any>();
  const [showModal, setShowModal] = useState(false);
  const [selectedCombinedProduct, setSelectedCombinedProduct] =
    useState<CombinerProductType>();
  const [targetMargin, setTargetMargin] = useState<string>("");
  const [aiNotes, setAiNotes] = useState<string>("");
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<SingleBrand>();
  const [selectedCategory, setSelectedCategory] = useState<SingleCategory>();
  const [selectedSubCategory, setSelectedSubCategory] = useState<SubCategory>();
  // State to keep track of selected related products
  const [selectedRelatedProducts, setSelectedRelatedProducts] = useState<
    AdminSingleProductType[]
  >([]);
  // State to keep track of selected variants
  const [selectedVariants, setSelectedVariants] = useState<
    AdminSingleProductType[]
  >([]);
  // On: the chosen variants also list this product (and each other) as
  // variants. Off: only this product gets the variant list.
  const [linkVariantsBothWays, setLinkVariantsBothWays] = useState(true);

  const { api: getBrandsApi, getKey: getBrandsKey } = getAdminBrandsListApi();
  const { data: brands } = useQuery(getBrandsKey(), getBrandsApi, {
    refetchOnWindowFocus: false,
  });

  const { api: getCategoriesApi, getKey: getCategoriesKey } =
    getAdminCategoryListApi({
      categoryType: "product",
    });
  const { data: categories } = useQuery(getCategoriesKey(), getCategoriesApi, {
    refetchOnWindowFocus: false,
  });

  // Shared with the related-product and variant pickers so they don't refetch.
  const brandOptions = useMemo(
    () =>
      brands?.results?.map((single: SingleBrand) => ({
        label: single.name,
        value: single.slug,
      })) ?? [],
    [brands?.results],
  );

  const categoryOptions = useMemo(
    () =>
      categories?.results?.map((single: SingleCategory) => ({
        label: single.name,
        value: single.slug,
      })) ?? [],
    [categories?.results],
  );

  const { api: getOriginApi, getKey: getOriginKey } = getAdminOriginListApi();
  const { data: originData } = useQuery(getOriginKey(), getOriginApi, {
    refetchOnWindowFocus: false,
  });

  const { api: getOccasionsApi, getKey: getOccasionKey } =
    getAdminOccasionsListApi();
  const { data: occasionData } = useQuery(getOccasionKey(), getOccasionsApi, {
    refetchOnWindowFocus: false,
  });

  const { api: getFabricApi, getKey: getFabricKey } =
    getAdminFabricListApi();
  const { data: fabricData } = useQuery(
    getFabricKey(),
    getFabricApi,
    {
      refetchOnWindowFocus: false,
    },
  );

  const { api: getProductTypesApi, getKey: getProductTypesKey } =
    getAdminProductTypesApi({
      categoryType: "product",
    });
  const { data: productTypes } = useQuery(
    getProductTypesKey(),
    getProductTypesApi,
    {
      refetchOnWindowFocus: false,
    },
  );

  //get edit product details
  const { api, getKey } = getAdminSingleProductDetailsApi(
    productId ? productId : "",
  );
  const {
    data: productDetails,
    isLoading,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: type === "edit" ? true : false,
    onSuccess(data) {
      const previousTypes = data.result.occasion.map((singleType: string) => {
        return {
          value: singleType,
        };
      });
      const previousConcerns = data.result.fabric.map(
        (singleType: string) => {
          return {
            value: singleType,
          };
        },
      );
      setPreSelectedOccasions(previousTypes);
      setPreSelectedFabrics(previousConcerns);
      setSelectedCombinedProduct(data?.result?.linkedProduct);
      formik.values.name = data.result.name;
      formik.values.slug = data.result.slug;
      formik.values.brandSlug = data.result.brandSlug;
      formik.values.size = data.result.size;
      formik.values.price = data.result.price.toString();
      formik.values.buyingPrice = data.result.buyingPrice?.toString();
      formik.values.discountPrice = data.result.discountPrice.toString();
      formik.values.mainImageUrl = data.result.mainImageUrl;
      // formik.values.occasion = data.result.occasion;
      // formik.values.fabric = data.result.fabric;
      formik.values.productType = data.result.productType;
      formik.values.categorySlug = data.result.categorySlug;
      formik.values.subCategorySlug = data.result.subCategorySlug;
      formik.values.isFeatured = data.result.isFeatured.toString();
      formik.values.isTopSelling = data.result.isTopSelling.toString();
      formik.values.isCombo = data.result.isCombo.toString();
      formik.values.isAvailable = data.result.isAvailable.toString();
      formik.values.details = data.result.details;
      formik.values.ingredients = data.result.ingredients;
      formik.values.video = data.result.video;
      formik.values.productDescription = data.result.productDescription;
      formik.values.howToUse = data.result.howToUse;
      formik.values.banglaDescription = data.result.banglaDescription;
      formik.values.availableQuantity = data.result.availableQuantity;
      formik.values.showInHome = data.result.showInHome.toString();
      formik.values.totalSold = data.result.totalSold;
      formik.values.origin = data.result.origin;
      formik.values.metaTitle = data.result.metaTitle;
      formik.values.metaDescription = data.result.metaDescription;
      formik.values.keywords = data.result.keywords;
      formik.values.mainImageAlt = data.result.mainImageAlt;
      formik.values.imageOneAlt = data.result.imageOneAlt;
      formik.values.imageTwoAlt = data.result.imageTwoAlt;
      formik.values.imageThreeAlt = data.result.imageThreeAlt;
      formik.values.productWiseSerial = data.result.productWiseSerial;
      formik.values.brandWiseSerial = data.result.brandWiseSerial;
      formik.values.categoryWiseSerial = data.result.categoryWiseSerial;
      formik.values.isBestSeller = data.result.isBestSeller.toString();
      formik.values.isNewArrival = data.result.isNewArrival.toString();
      formik.values.isPreOrder = String(Boolean(data.result.isPreOrder));
      formik.values.sku = data.result.sku;
      formik.values.posProductId = data.result.posProductId ?? "";
      formik.values.faqs = data.result.faqs as any;
      setSelectedRelatedProducts(data.result?.relatedProducts ?? []);
      setSelectedVariants(data.result?.variants ?? []);
      setImages(data.result.images);
    },
  });

  //upload product
  const { api: AdminAddNewProduct } = adminAddNewProductApi();
  const { mutateAsync: adminAddNewProductMutedAsync } = useMutation(
    AdminAddNewProduct,
    {
      onSuccess: () => {
        formik.resetForm();
        setMainImage("");
        setImages([]);
        window.location.reload();
      },
    },
  );

  //update product api
  const { api: AdminUpdateProduct } = adminUpdateProductApi(
    productDetails?.result.id ? productDetails?.result.id : "",
  );
  const { mutateAsync: adminUpdateProductMutedAsync } = useMutation(
    AdminUpdateProduct,
    {
      onSuccess: () => {
        formik.resetForm();
        refetch();
        window.location.reload();
      },
    },
  );

  const formik = useFormik({
    initialValues: formikInitialValues,
    validationSchema: validation,

    onSubmit: async (values) => {
      try {
        if (type === "new") {
          toast.promise(
            adminAddNewProductMutedAsync({
              ...values,
              mainImageUrl: mainImage,
              occasion: selectedOccasions,
              fabric: selectedFabric,
              images: images,
              brand: selectedBrand?.name,
              brandId: selectedBrand?.id,
              productCategory: selectedCategory?.name,
              categoryId: selectedCategory?.id,
              subCategoryId: selectedSubCategory?.id,
              subCategory: selectedSubCategory?.name,
              linkedProduct: selectedCombinedProduct?._id ?? null,
              relatedProducts: selectedRelatedProducts?.length
                ? selectedRelatedProducts?.map((sin) => sin._id)
                : null,
              variants: selectedVariants?.length
                ? selectedVariants?.map((sin) => sin._id)
                : null,
              linkVariantsBothWays,
            }),
            {
              success: "Product Added  Successfully",
              error: "Error Adding Product ",
              loading: "Adding New Product ",
            },
            {
              id: "add-new-products",
            },
          );
        } else {
          toast.promise(
            adminUpdateProductMutedAsync({
              ...values,
              mainImageUrl: mainImage,
              images: images,
              occasion: selectedOccasions,
              fabric: selectedFabric,
              brand: selectedBrand?.name,
              brandId: selectedBrand?.id,
              productCategory: selectedCategory?.name,
              categoryId: selectedCategory?.id,
              subCategoryId: selectedSubCategory?.id,
              subCategory: selectedSubCategory?.name,
              linkedProduct: selectedCombinedProduct?._id ?? null,
              relatedProducts: selectedRelatedProducts?.length
                ? selectedRelatedProducts?.map((sin) => sin._id)
                : null,
              variants: selectedVariants?.length
                ? selectedVariants?.map((sin) => sin._id)
                : null,
              linkVariantsBothWays,
            }),
            {
              success: "Product Updated  Successfully",
              error: "Error Updating Product ",
              loading: "Updating Product Product ",
            },
            {
              id: "update-product",
            },
          );
        }
      } catch (error) {
        toast.error("Error on create new product");
      }
    },
  });

  const handleUploadFilesOnAws = async (
    file: any,
    handleSet: any,
    isMainImage: boolean,
  ) => {
    try {
      if (file?.name) {
        const data = {
          filename: file.name,
          extension: "png",
          contentType: file.type,
        };
        const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-one`, data);

        handleSet(res.data?.key);
        if (isMainImage) {
          formik.setFieldValue("mainImageUrl", res?.data?.key);
        }
        await fetch(res.data.signed_url, {
          method: "PUT",
          headers: {
            "Content-Type": file.type,
          },
          body: file,
        });
        toast.success("File Uploaded");
      } else {
        toast.error("Invalid file");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error on file upload");
    }
  };
  const handleSelectOccasion = (values: Option[]) => {
    const filteredValues = values.map((sin: Option) => sin.value);
    setSelectedOccasions(filteredValues);
  };
  const handleSelectFabric = (values: Option[]) => {
    const filteredValues = values.map((sin: Option) => sin.value);
    setSelectedFabric(filteredValues);
  };

  useEffect(() => {
    if (formik.values.name) {
      const slug = formik.values.name
        ?.replace(/ /g, "-")
        ?.replace(/[^a-zA-Z0-9-]/g, "")
        ?.toLowerCase()
        ?.replace("--", "-");

      formik.setFieldValue("slug", slug);
    }
  }, [formik.values.name]);

  useEffect(() => {
    if (formik.values.brandSlug) {
      const selected = brands?.results.find(
        (single: SingleBrand) => single.slug === formik.values.brandSlug,
      );
      setSelectedBrand(selected);
    }
  }, [formik.values.brandSlug]);

  useEffect(() => {
    if (formik.values.categorySlug) {
      const selected = categories?.results?.find(
        (single: SingleCategory) => single.slug === formik.values.categorySlug,
      );
      setSelectedCategory(selected);
    }
  }, [formik.values.categorySlug, categories?.results]);

  useEffect(() => {
    if (formik.values.subCategorySlug) {
      const selected = selectedCategory?.subCategories?.find(
        (single: SubCategory) => single.slug === formik.values.subCategorySlug,
      );
      setSelectedSubCategory(selected);
    }
  }, [formik.values.subCategorySlug]);

  /** Status flags are stored as "true"/"false" strings on this form. */
  const isToggleOn = (name: string) =>
    String(formik.values[name as keyof typeof formik.values]) === "true";

  const activeToggleCount = STATUS_TOGGLES.filter((toggle) =>
    isToggleOn(toggle.name),
  ).length;

  // pricing figures --------------------------------------------------------
  const buyingPriceValue = Number(formik.values.buyingPrice) || 0;
  const priceValue = Number(formik.values.price) || 0;
  const discountPriceValue = Number(formik.values.discountPrice) || 0;

  const sellingPrice = discountPriceValue > 0 ? discountPriceValue : priceValue;
  const hasDiscount = discountPriceValue > 0 && discountPriceValue < priceValue;
  const discountPercentage = hasDiscount
    ? ((priceValue - discountPriceValue) / priceValue) * 100
    : 0;
  const profitAmount = sellingPrice - buyingPriceValue;
  const profitPercentage =
    sellingPrice > 0 && buyingPriceValue > 0
      ? (profitAmount / sellingPrice) * 100
      : null;

  const profitTone =
    profitPercentage === null
      ? { pill: "bg-gray-100 text-gray-500", bar: "bg-gray-300" }
      : profitPercentage >= 20
        ? { pill: "bg-emerald-100 text-emerald-700", bar: "bg-emerald-500" }
        : profitPercentage >= 10
          ? { pill: "bg-amber-100 text-amber-700", bar: "bg-amber-500" }
          : profitPercentage > 0
            ? { pill: "bg-orange-100 text-orange-700", bar: "bg-orange-500" }
            : { pill: "bg-rose-100 text-rose-700", bar: "bg-rose-500" };

  /** Derives the discount price from a target margin: cost / (1 - margin). */
  const applyTargetMargin = (margin: number) => {
    if (!buyingPriceValue) {
      toast.error("Enter the buying price first");
      return;
    }
    if (!Number.isFinite(margin) || margin < 0 || margin >= 100) {
      toast.error("Enter a profit margin between 0 and 99");
      return;
    }
    const nextPrice = Math.round(buyingPriceValue / (1 - margin / 100));
    formik.setFieldValue("discountPrice", nextPrice.toString());
    setTargetMargin(margin.toString());
  };

  /** Generates the product copy with AI and fills every content field. */
  const handleAiAutofill = async () => {
    const name = formik.values.name?.trim();
    if (!name) {
      toast.error("Enter the product name first");
      return;
    }

    const hasContent = Boolean(
      formik.values.details ||
        formik.values.productDescription ||
        formik.values.ingredients ||
        formik.values.howToUse,
    );
    if (hasContent) {
      const { isConfirmed } = await Swal.fire({
        title: "Replace existing content?",
        text: "AI auto fill overwrites the descriptions, ingredients, how to use, FAQs, SEO fields and product details. Pricing, stock and images are kept.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Replace",
      });
      if (!isConfirmed) return;
    }

    const brandLabel = brandOptions.find(
      (brand: Option) => brand.value === formik.values.brandSlug,
    )?.label;
    const notes = [
      brandLabel ? `Brand: ${brandLabel}` : "",
      formik.values.size ? `Variant: ${formik.values.size}` : "",
      aiNotes,
    ]
      .filter(Boolean)
      .join("\n");

    setIsAiFilling(true);
    try {
      const result = await generateProductContentWithAi({
        name,
        notes,
        brands: brandOptions,
        categories: categoryOptions,
        productTypes:
          productTypes?.results?.map((single: SingleBrand) => ({
            label: single.name,
            value: single.slug,
          })) ?? [],
        origins:
          originData?.results?.map((single: SingleOrigin) => ({
            label: single.name,
            value: single.name,
          })) ?? [],
        occasions:
          occasionData?.results?.map((single: SingleBrand) => single.name) ??
          [],
        fabrics:
          fabricData?.results?.map((single: SingleBrand) => single.name) ??
          [],
      });

      // keep the admin's picks when the AI couldn't match a list value
      formik.setValues({
        ...formik.values,
        size: result.size || formik.values.size,
        details: result.details,
        ingredients: result.ingredients,
        productDescription: result.productDescription,
        howToUse: result.howToUse,
        brandSlug: result.brandSlug || formik.values.brandSlug,
        categorySlug: result.categorySlug || formik.values.categorySlug,
        productType: result.productType || formik.values.productType,
        origin: result.origin || formik.values.origin,
        metaTitle: result.metaTitle,
        metaDescription: result.metaDescription,
        keywords: result.keywords,
        mainImageAlt: result.mainImageAlt,
        imageOneAlt: result.imageOneAlt,
        imageTwoAlt: result.imageTwoAlt,
        imageThreeAlt: result.imageThreeAlt,
        faqs: result.faqs,
      });
      if (result.occasions.length) {
        setSelectedOccasions(result.occasions);
        setPreSelectedOccasions(
          result.occasions.map((value: string) => ({ value })),
        );
      }
      if (result.fabrics.length) {
        setSelectedFabric(result.fabrics);
        setPreSelectedFabrics(
          result.fabrics.map((value: string) => ({ value })),
        );
      }
      toast.success("Content generated — review it before saving");
    } catch (error) {
      console.log(error);
      toast.error(
        error instanceof Error ? error.message : "AI auto fill failed",
      );
    } finally {
      setIsAiFilling(false);
    }
  };

  // count current validation errors
  const errorCount = Object.keys(formik.errors).length;

  return (
    <div className="w-full rounded-lg bg-white px-2">
      {/* sticky header */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="flex items-center justify-between gap-4 py-3 px-2">
          <div className="flex items-center gap-3">
            <h2 className="text-left text-xl sm:text-2xl font-semibold">
              {type === "new" ? "Add New" : "Update"} Product
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-red-500">*</span>
              <span className="text-xs text-gray-500">(Required fields)</span>
            </div>
            {formik.submitCount > 0 && errorCount > 0 && (
              <div className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700 border border-red-100">
                <span className="inline-block rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
                  {errorCount}
                </span>
                <span>validation error{errorCount > 1 ? "s" : ""}</span>
              </div>
            )}
          </div>
          <button
            className="inline-flex items-center gap-2 rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-gray-300"
            type="button"
            onClick={() => formik.handleSubmit()}
          >
            {type === "edit" ? "Update" : "Save"}
          </button>
        </div>
      </div>

      {/* scrollable body */}
      <div className="overflow-y-auto max-h-[90%] pt-4">
        <div>
          {(type === "edit" && !isLoading) || type === "new" ? (
            <form onSubmit={formik.handleSubmit} className="w-full space-y-6">
              {/* Product Information Section */}
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2 border-b border-gray-200 pb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Product Information
                  </h3>
                  <span className="text-sm text-red-500">*</span>
                  <span className="text-xs text-gray-500">
                    (Required fields)
                  </span>
                </div>
                <div className="space-y-4">
                  <AdminCustomInput
                    label="Product Name"
                    name="name"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.name}
                    placeHolder="Enter Product Name"
                    isTouched={formik.touched.name}
                    error={formik.errors.name}
                    isRequired={true}
                  />
                  {/* AI auto fill */}
                  <div className="rounded-lg border border-[#8a1538]/30 bg-[#8a1538]/5 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                          <FiCpu className="text-[#8a1538]" />
                          Auto fill by AI
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          Writes the brief, description, ingredients, how to
                          use, FAQs and SEO fields from the product name.
                          Pricing, stock and images stay as they are.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAiAutofill}
                        disabled={isAiFilling || !formik.values.name?.trim()}
                        className="inline-flex shrink-0 items-center gap-2 rounded bg-[#8a1538] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#881733] disabled:cursor-not-allowed disabled:bg-gray-300"
                      >
                        <FiCpu className={isAiFilling ? "animate-spin" : ""} />
                        {isAiFilling ? "Generating..." : "Auto fill by AI"}
                      </button>
                    </div>
                    <textarea
                      className={getFieldClass(
                        false,
                        "mt-3 h-[70px] resize-y px-3 py-2",
                      )}
                      value={aiNotes}
                      onChange={(e) => setAiNotes(e.target.value)}
                      disabled={isAiFilling}
                      placeholder="Optional notes for the AI — e.g. fabric, weave, occasion, colour, what makes it special..."
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    <div className="md:col-span-6">
                      <AdminCustomInput
                        label="Slug"
                        name="slug"
                        type="text"
                        handleChange={formik.handleChange}
                        handleBlur={formik.handleBlur}
                        value={formik.values.slug}
                        placeHolder="Enter Product Slug"
                        isTouched={formik.touched.slug}
                        error={formik.errors.slug}
                        isRequired={true}
                      />
                    </div>
                    <div className="md:col-span-3">
                      <AdminCustomInput
                        label="SKU (Barcode)"
                        name="sku"
                        type="text"
                        handleChange={formik.handleChange}
                        handleBlur={formik.handleBlur}
                        value={formik.values.sku}
                        placeHolder="Enter Product Barcode"
                        isTouched={formik.touched.sku}
                        error={formik.errors.sku}
                      />
                    </div>
                    <div className="md:col-span-3">
                      <AdminCustomInput
                        label="POS Product ID"
                        name="posProductId"
                        type="text"
                        handleChange={formik.handleChange}
                        handleBlur={formik.handleBlur}
                        value={formik.values.posProductId}
                        placeHolder="Enter POS product id"
                        isTouched={formik.touched.posProductId}
                        error={formik.errors.posProductId}
                        helperText="Used when orders are pushed to the POS"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="mb-2 flex items-center gap-1">
                      <label className="block text-xs font-semibold text-gray-700">
                        Product Brief
                      </label>
                      <span className="text-sm text-red-500">*</span>
                    </div>
                    <textarea
                      className={getFieldClass(
                        Boolean(
                          formik.touched.details && formik.errors.details,
                        ),
                        "h-[115px] resize-y px-3 py-2",
                      )}
                      name="details"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.details}
                      aria-multiline
                      placeholder="Enter a brief description of the product (this will be displayed on product cards and listings)..."
                    />
                    {formik.touched.details && formik.errors.details ? (
                      <div className="mt-1 text-xs font-normal text-red-500">
                        {formik.errors.details}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Product Media Section */}
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2 border-b border-gray-200 pb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Product Media
                  </h3>
                  <span className="text-sm text-red-500">*</span>
                  <span className="text-xs text-gray-500">
                    (Required fields)
                  </span>
                </div>
                <div className="space-y-6">
                  <div>
                    <AdminImageSelector
                      label="Main Image"
                      newImage={mainImage}
                      previousImage={productDetails?.result.mainImageUrl!}
                      setNewImage={(e) =>
                        handleUploadFilesOnAws(e, setMainImage, true)
                      }
                    />
                    {formik.errors.mainImageUrl ? (
                      <div className="mt-1 text-xs font-normal text-red-500">
                        {formik.errors.mainImageUrl}
                      </div>
                    ) : null}
                    <p className="mt-2 text-xs text-gray-500">
                      This is the primary image displayed on product listings
                      and product pages
                    </p>
                  </div>
                  <div>
                    <div className="mb-2 flex items-center gap-2">
                      <label className="block text-xs font-semibold text-gray-700">
                        Other Images
                      </label>
                      <span className="text-xs text-gray-500">(Optional)</span>
                    </div>
                    <AddImagesComponent
                      images={images ?? []}
                      updateImages={(e) => setImages(e)}
                      folderName="products"
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      Add additional product images for gallery view
                    </p>
                  </div>
                  {/* Video URL */}
                  <div>
                    <AdminCustomInput
                      label="Youtube Video URL"
                      name="video"
                      type="text"
                      handleChange={formik.handleChange}
                      handleBlur={formik.handleBlur}
                      value={formik.values.video}
                      placeHolder="https://www.youtube.com/embed/..."
                      isTouched={formik.touched.video}
                      error={formik.errors.video}
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Enter the YouTube embed URL for product video
                    </p>
                  </div>
                </div>
              </div>

              {/* Pricing Section */}
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Pricing
                    </h3>
                    <span className="text-sm text-red-500">*</span>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${profitTone.pill}`}
                    title="Profit margin on the selling price"
                  >
                    {profitPercentage === null
                      ? "Margin N/A"
                      : `${profitPercentage.toFixed(1)}% margin`}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <AdminCustomInput
                    label="Buying Price"
                    name="buyingPrice"
                    type="number"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.buyingPrice}
                    placeHolder="Buying Price"
                    isTouched={formik.touched.buyingPrice}
                    error={formik.errors.buyingPrice}
                    isRequired={true}
                  />
                  <AdminCustomInput
                    label="Price"
                    name="price"
                    type="number"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.price}
                    placeHolder="Product Price"
                    isTouched={formik.touched.price}
                    error={formik.errors.price}
                    isRequired={true}
                  />
                  <AdminCustomInput
                    label="Discount Price"
                    name="discountPrice"
                    type="number"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.discountPrice}
                    placeHolder="Discount Price"
                    isTouched={formik.touched.discountPrice}
                    error={formik.errors.discountPrice}
                    isRequired={true}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {/* margin calculator */}
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <label
                      htmlFor="targetMargin"
                      className="block text-xs font-semibold text-gray-700"
                    >
                      Set Discount Price by Profit %
                    </label>
                    <p className="mt-0.5 text-xs text-gray-500">
                      Calculates the discount price as buying price ÷ (1 −
                      margin).
                    </p>

                    <div className="mt-3 flex items-center gap-2">
                      <div className="relative flex-1">
                        <input
                          id="targetMargin"
                          type="number"
                          value={targetMargin}
                          onChange={(e) => setTargetMargin(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              applyTargetMargin(Number(targetMargin));
                            }
                          }}
                          placeholder="e.g. 25"
                          className={getFieldClass(
                            false,
                            "py-2 pr-8 pl-3 font-semibold",
                          )}
                        />
                        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm font-semibold text-gray-400">
                          %
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => applyTargetMargin(Number(targetMargin))}
                        className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                      >
                        Apply
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-gray-400">Quick set</span>
                      {[10, 15, 20, 25, 30, 40].map((margin) => (
                        <button
                          key={margin}
                          type="button"
                          onClick={() => applyTargetMargin(margin)}
                          className="rounded-full border border-gray-300 bg-white px-2.5 py-0.5 text-xs font-semibold text-gray-600 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                        >
                          {margin}%
                        </button>
                      ))}
                    </div>

                    {!buyingPriceValue ? (
                      <p className="mt-3 rounded bg-amber-50 px-2 py-1.5 text-xs font-medium text-amber-700">
                        Enter the buying price to use this calculator.
                      </p>
                    ) : null}
                  </div>

                  {/* live summary */}
                  <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <p className="mb-2 text-xs font-bold tracking-wide text-gray-400 uppercase">
                      Summary
                    </p>

                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-bold text-gray-900">
                          ৳{sellingPrice.toLocaleString()}
                        </span>
                        {hasDiscount ? (
                          <span className="text-sm text-gray-400 line-through">
                            ৳{priceValue.toLocaleString()}
                          </span>
                        ) : null}
                      </div>
                      {hasDiscount ? (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">
                          -{discountPercentage.toFixed(0)}%
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-3 flex items-center justify-between text-sm">
                      <span className="text-gray-500">Cost</span>
                      <span className="font-semibold text-gray-700">
                        ৳{buyingPriceValue.toLocaleString()}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center justify-between text-sm">
                      <span className="text-gray-500">Profit</span>
                      <span
                        className={`font-bold ${
                          profitAmount >= 0
                            ? "text-emerald-700"
                            : "text-rose-700"
                        }`}
                      >
                        {profitAmount >= 0 ? "+" : "-"}৳
                        {Math.abs(profitAmount).toLocaleString()}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className={`h-full rounded-full transition-all ${profitTone.bar}`}
                          style={{
                            width: `${Math.min(Math.max(profitPercentage ?? 0, 0), 100)}%`,
                          }}
                        />
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${profitTone.pill}`}
                      >
                        {profitPercentage === null
                          ? "N/A"
                          : `${profitPercentage.toFixed(1)}%`}
                      </span>
                    </div>

                    {discountPriceValue > priceValue ? (
                      <p className="mt-3 rounded bg-rose-50 px-2 py-1.5 text-xs font-medium text-rose-700">
                        Discount price is higher than the regular price.
                      </p>
                    ) : null}
                    {buyingPriceValue > 0 && sellingPrice < buyingPriceValue ? (
                      <p className="mt-2 rounded bg-rose-50 px-2 py-1.5 text-xs font-medium text-rose-700">
                        Selling price is below the buying price.
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Product Details Section */}
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2 border-b border-gray-200 pb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Product Details
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <AdminCustomDropdown
                    label="Brand"
                    name="brandSlug"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.brandSlug}
                    options={brands?.results.map((single: SingleBrand) => {
                      return {
                        label: single.name,
                        value: single.slug,
                      };
                    })}
                    placeHolder="Select Brand"
                    isTouched={formik.touched.brandSlug}
                    error={formik.errors.brandSlug}
                    isRequired={true}
                  />
                  <AdminCustomDropdown
                    label="Region / Weave"
                    name="origin"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.origin}
                    options={originData?.results.map((single: SingleOrigin) => {
                      return {
                        label: single.name,
                        value: single.name,
                      };
                    })}
                    placeHolder="Select region / weave (e.g. Dhakai)"
                    isTouched={formik.touched.origin}
                    error={formik.errors.origin}
                  />
                  <AdminCustomInput
                    label="Size (optional)"
                    name="size"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.size}
                    placeHolder="Free size"
                    isTouched={formik.touched.size}
                    error={formik.errors.size}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <AdminCustomDropdown
                    label="Main Category"
                    name="productType"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.productType}
                    options={productTypes?.results.map(
                      (single: SingleBrand) => {
                        return {
                          label: single.name,
                          value: single.slug,
                        };
                      },
                    )}
                    placeHolder="Select type"
                    isTouched={formik.touched.productType}
                    error={formik.errors.productType}
                  />
                  <AdminCustomDropdown
                    label="Product Category"
                    name="categorySlug"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.categorySlug}
                    options={categories?.results.map(
                      (single: SingleCategory) => {
                        return {
                          label: single.name,
                          value: single.slug,
                        };
                      },
                    )}
                    placeHolder="Select Category"
                    isTouched={formik.touched.categorySlug}
                    error={formik.errors.categorySlug}
                  />
                  <div className="w-full">
                    <div className="mb-1 flex items-center gap-1">
                      <h2 className="text-xs font-semibold text-gray-700">
                        Occasion
                      </h2>
                    </div>
                    <Multiselect
                      options={occasionData?.results?.map(
                        (single: SingleBrand) => {
                          return {
                            value: single?.name,
                            label: single?.name,
                          };
                        },
                      )}
                      selectedValues={preSelectedOccasions}
                      onSelect={(e) => handleSelectOccasion(e)}
                      onRemove={(e) => handleSelectOccasion(e)}
                      displayValue="value"
                      className="w-full text-xs font-normal"
                      style={{ width: "100%", marginTop: "10px" }}
                      placeholder="Select Occasion"
                      showArrow
                    />
                  </div>
                  <div className="w-full">
                    <div className="mb-1 flex items-center gap-1">
                      <h2 className="text-xs font-semibold text-gray-700">
                        Fabric
                      </h2>
                    </div>
                    <Multiselect
                      options={fabricData?.results?.map(
                        (single: SingleBrand) => {
                          return {
                            value: single?.name,
                            label: single?.name,
                          };
                        },
                      )}
                      selectedValues={preSelectedFabrics}
                      onSelect={(e) => handleSelectFabric(e)}
                      onRemove={(e) => handleSelectFabric(e)}
                      displayValue="value"
                      className="w-full text-xs font-normal"
                      style={{ width: "100%", marginTop: "10px" }}
                      placeholder="Select Fabric"
                      showArrow
                    />
                  </div>
                </div>
              </div>
              {/* Product Status Section */}
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Product Status & Availability
                  </h3>
                  <span className="rounded-full bg-[#8a1538]/10 px-3 py-1 text-xs font-semibold text-[#8a1538]">
                    {activeToggleCount} of {STATUS_TOGGLES.length} enabled
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {STATUS_TOGGLES.map((toggle) => (
                    <AdminToggleField
                      key={toggle.name}
                      label={toggle.label}
                      icon={toggle.icon}
                      checked={isToggleOn(toggle.name)}
                      disabled={
                        toggle.name === "isAvailable" &&
                        isToggleOn("isPreOrder")
                      }
                      description={
                        toggle.name === "isAvailable" &&
                        isToggleOn("isPreOrder")
                          ? "Off while Pre-Order is on"
                          : toggle.description
                      }
                      onChange={(checked) => {
                        formik.setFieldValue(
                          toggle.name,
                          checked ? "true" : "false",
                        );
                        // Pre-order replaces normal ordering.
                        if (toggle.name === "isPreOrder" && checked) {
                          formik.setFieldValue("isAvailable", "false");
                        }
                      }}
                    />
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <AdminCustomInput
                    label="Available (pcs)"
                    name="availableQuantity"
                    type="number"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.availableQuantity}
                    placeHolder="Available Quantity"
                    isTouched={formik.touched.availableQuantity}
                    error={formik.errors.availableQuantity}
                    suffix="pcs"
                    helperText="Stock count shown to customers"
                  />
                </div>
              </div>

              {/* Serials Section */}
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2 border-b border-gray-200 pb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Product Serials
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <AdminCustomInput
                    label="Product Wise Serial"
                    name="productWiseSerial"
                    type="number"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.productWiseSerial}
                    placeHolder="Product Wise Serial"
                    isTouched={formik.touched.productWiseSerial}
                    error={formik.errors.productWiseSerial}
                  />
                  <AdminCustomInput
                    label="Category Wise Serial"
                    name="categoryWiseSerial"
                    type="number"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.categoryWiseSerial}
                    placeHolder="Category Wise Serial"
                    isTouched={formik.touched.categoryWiseSerial}
                    error={formik.errors.categoryWiseSerial}
                  />
                  <AdminCustomInput
                    label="Brand Wise Serial"
                    name="brandWiseSerial"
                    type="number"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.brandWiseSerial}
                    placeHolder="Brand Wise Serial"
                    isTouched={formik.touched.brandWiseSerial}
                    error={formik.errors.brandWiseSerial}
                  />
                </div>
              </div>

              {/* Product Media & Links Section */}
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2 border-b border-gray-200 pb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Related Products & Links
                  </h3>
                  <span className="text-xs text-gray-500">(Optional)</span>
                </div>
                <div className="space-y-6">
                  {/* Combined Product */}
                  <div>
                    <div className="mb-2 flex items-center gap-1">
                      <label className="block text-xs font-semibold text-gray-700">
                        Combined Product
                      </label>
                      <span className="text-xs text-gray-500">(Optional)</span>
                    </div>
                    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                      {selectedCombinedProduct ? (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <img
                              src={`${AWS_IMAGE_URL}/${selectedCombinedProduct?.mainImageUrl}`}
                              alt={selectedCombinedProduct?.name}
                              className="h-16 w-16 rounded-lg object-cover border border-gray-200"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  "https://via.placeholder.com/64?text=No+Image";
                              }}
                            />
                            <div>
                              <h4 className="text-sm font-medium text-gray-900">
                                {selectedCombinedProduct?.name}
                              </h4>
                              <p className="mt-1 text-xs text-gray-500">
                                Linked product
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                setSelectedCombinedProduct(undefined)
                              }
                              type="button"
                              className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                            >
                              Clear
                            </button>
                            <button
                              onClick={() => setShowModal(true)}
                              type="button"
                              className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                            >
                              Change
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex h-16 w-16 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white">
                              <span className="text-xs text-gray-400">
                                No Product
                              </span>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">
                                No combined product selected
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                Link this product with another product
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setShowModal(true)}
                            type="button"
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                          >
                            Select Product
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Related Products */}
                  <div>
                    <SelectProductsField
                      selectedProducts={selectedRelatedProducts}
                      setSelectedProducts={setSelectedRelatedProducts}
                      title="Related Products"
                      description="Add products that are related to this product"
                      buttonLabel="Add Related Products"
                      emptyTitle="No related products selected"
                      emptyDescription="Get started by adding related products to help customers discover similar items."
                      modalTitle="Select Related Products"
                      modalDescription="Search and select products to add as related items"
                      maxItems={10}
                      brandOptions={brandOptions}
                      categoryOptions={categoryOptions}
                      defaultBrandSlug={formik.values.brandSlug}
                      defaultCategorySlug={formik.values.categorySlug}
                      currentProductId={productDetails?.result?._id}
                    />
                  </div>

                  {/* Variants */}
                  <div>
                    <SelectProductsField
                      selectedProducts={selectedVariants}
                      setSelectedProducts={setSelectedVariants}
                      title="Variants"
                      description="Add other products that are variants of this product"
                      buttonLabel="Add Variants"
                      emptyTitle="No variants selected"
                      emptyDescription="Add products that are different variants of this item, such as another size or shade."
                      modalTitle="Select Variants"
                      modalDescription="Search and select products to add as variants"
                      brandOptions={brandOptions}
                      categoryOptions={categoryOptions}
                      defaultBrandSlug={formik.values.brandSlug}
                      defaultCategorySlug={formik.values.categorySlug}
                      currentProductId={productDetails?.result?._id}
                    />
                    <div className="mt-2">
                      <AdminToggleField
                        label="Also add as variants on the selected products"
                        description={
                          linkVariantsBothWays
                            ? "Each selected product will list this product (and the others) as its variants too"
                            : "Only this product gets these variants; the selected products are left unchanged"
                        }
                        icon={<FiLink />}
                        checked={linkVariantsBothWays}
                        onChange={setLinkVariantsBothWays}
                      />
                    </div>
                  </div>
                </div>
              </div>
              {/* Product Details Section */}
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2 border-b border-gray-200 pb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Product Details
                  </h3>
                  <span className="text-sm text-red-500">*</span>
                  <span className="text-xs text-gray-500">
                    (Required fields)
                  </span>
                </div>
                <div className="space-y-6">
                  <div>
                    <CustomTextEditorTwo
                      placeholder="Fabric, weave, border and motif details..."
                      value={formik.values.ingredients || ""}
                      handleChange={(value) =>
                        formik.setFieldValue("ingredients", value)
                      }
                      label="Fabric & weave details"
                    />
                  </div>
                  <div>
                    <CustomTextEditorTwo
                      placeholder="Enter detailed product description..."
                      value={formik.values.productDescription || ""}
                      handleChange={(value) =>
                        formik.setFieldValue("productDescription", value)
                      }
                      label="Product Description"
                      isRequired={true}
                    />
                  </div>
                  <div>
                    <CustomTextEditorTwo
                      placeholder="Wash, dry-clean and storage care instructions..."
                      value={formik.values.howToUse || ""}
                      handleChange={(value) =>
                        formik.setFieldValue("howToUse", value)
                      }
                      label="Care instructions"
                    />
                  </div>
                </div>
              </div>

              {/* FAQs Section */}
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-3">
                  <h3 className="text-lg font-semibold text-gray-900">FAQs</h3>
                  <button
                    type="button"
                    onClick={() =>
                      formik.setFieldValue("faqs", [
                        ...formik.values.faqs,
                        { question: "", answer: "" },
                      ])
                    }
                    className="rounded bg-blue-600 px-3 py-1 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    + Add FAQ
                  </button>
                </div>
                {formik.values.faqs.length === 0 && (
                  <p className="text-sm text-gray-400">No FAQs added yet.</p>
                )}
                {formik.values.faqs.map(
                  (
                    faq: { question: string; answer: string },
                    index: number,
                  ) => (
                    <div
                      key={index}
                      className="mb-4 rounded border border-gray-100 bg-gray-50 p-4"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-600">
                          FAQ #{index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = formik.values.faqs.filter(
                              (_: any, i: number) => i !== index,
                            );
                            formik.setFieldValue("faqs", updated);
                          }}
                          className="text-xs text-red-500 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        type="text"
                        className={`mb-2 ${getFieldClass(false, "px-3 py-2")}`}
                        placeholder="Question"
                        value={faq.question}
                        onChange={(e) => {
                          const updated = [...formik.values.faqs];
                          updated[index] = {
                            ...updated[index],
                            question: e.target.value,
                          };
                          formik.setFieldValue("faqs", updated);
                        }}
                      />
                      <textarea
                        className={getFieldClass(
                          false,
                          "h-[80px] resize-y px-3 py-2",
                        )}
                        placeholder="Answer"
                        value={faq.answer}
                        onChange={(e) => {
                          const updated = [...formik.values.faqs];
                          updated[index] = {
                            ...updated[index],
                            answer: e.target.value,
                          };
                          formik.setFieldValue("faqs", updated);
                        }}
                      />
                    </div>
                  ),
                )}
              </div>

              {/* SEO Section */}
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2 border-b border-gray-200 pb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    SEO Contents
                  </h3>
                  <span className="text-xs text-gray-500">
                    (Optional fields)
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
                  <AdminCustomInput
                    label="Meta Title"
                    name="metaTitle"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.metaTitle}
                    placeHolder="Enter Product metaTitle"
                    isTouched={formik.touched.metaTitle}
                    error={formik.errors.metaTitle}
                    seoKind="title"
                    seoWordCount
                  />
                  <AdminCustomInput
                    label="Main Image Alt"
                    name="mainImageAlt"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.mainImageAlt}
                    placeHolder="Enter Product mainImageAlt"
                    isTouched={formik.touched.mainImageAlt}
                    error={formik.errors.mainImageAlt}
                    seoKind="alt"
                  />
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  <AdminCustomInput
                    label="Image One Alt"
                    name="imageOneAlt"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.imageOneAlt}
                    placeHolder="Enter Product imageOneAlt"
                    isTouched={formik.touched.imageOneAlt}
                    error={formik.errors.imageOneAlt}
                    seoKind="alt"
                  />
                  <AdminCustomInput
                    label="Image Two Alt"
                    name="imageTwoAlt"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.imageTwoAlt}
                    placeHolder="Enter Product imageTwoAlt"
                    isRequired={false}
                    isTouched={formik.touched.imageTwoAlt}
                    error={formik.errors.imageTwoAlt}
                    seoKind="alt"
                  />
                  <AdminCustomInput
                    label="Image Three Alt"
                    name="imageThreeAlt"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.imageThreeAlt}
                    placeHolder="Enter Product imageThreeAlt"
                    isTouched={formik.touched.imageThreeAlt}
                    error={formik.errors.imageThreeAlt}
                    seoKind="alt"
                  />
                </div>
                <div className="mt-2 grid w-full grid-cols-2 gap-2">
                  <div className="mb-4 w-full">
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                      Meta Descriptions
                    </label>
                    <textarea
                      className={getFieldClass(
                        false,
                        "h-[115px] resize-y px-3 py-2",
                      )}
                      // type="text"
                      name="metaDescription"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.metaDescription}
                      aria-multiline
                      placeholder="Enter Product Brief"
                    />
                    <SeoFieldMeter
                      kind="description"
                      value={formik.values.metaDescription}
                      showWordCount
                    />
                  </div>
                  <div className="mb-4 w-full">
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                      Keywords
                    </label>
                    <textarea
                      className={getFieldClass(
                        false,
                        "h-[115px] resize-y px-3 py-2",
                      )}
                      // type="text"
                      name="keywords"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.keywords}
                      aria-multiline
                      placeholder="dhakai jamdani saree, tangail saree, benarasi saree"
                    />
                    <SeoFieldMeter
                      kind="keywords"
                      value={formik.values.keywords}
                    />
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <SpinnerLoader />
          )}
        </div>
      </div>
      <Modal showModal={showModal} setShowModal={setShowModal}>
        <div className="flex w-full items-center justify-center">
          <SelectCombineProductModal
            handleClose={() => setShowModal(false)}
            selectedCombinedProduct={selectedCombinedProduct}
            setSelectedCombinedProduct={setSelectedCombinedProduct}
          />
        </div>
      </Modal>
    </div>
  );
};;

export default AddOrEditProduct;
