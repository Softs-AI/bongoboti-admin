import { showBlankImage } from "@/utils/imageFallback";
import { Option } from "@/Components/utils/filterOptionData";
import { ROUTES } from "@/Routes";
import {
  AWS_IMAGE_URL,
  BASE_URL_ADMIN,
  CLIENT_SIDE_URL,
} from "@/environment/environment";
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
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FiExternalLink, FiPlus } from "react-icons/fi";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { dialogOptions } from "../utils/commonModal";
import * as Yup from "yup";
import AdminCustomDropdown from "../ReusableComponents/AdminCustomDropdown";
import AdminCustomInput from "../ReusableComponents/AdminCustomInput";
import AdminImageSelector from "../ReusableComponents/AdminImageSelector";
import SeoFieldMeter from "../ReusableComponents/SeoFieldMeter";
import AdminToggleField from "../ReusableComponents/AdminToggleField";
import CustomTextEditorTwo from "../ReusableComponents/CustomTextEditorTwo";
import {
  fieldErrorClass,
  fieldHelperClass,
  fieldLabelClass,
  getFieldClass,
} from "../ReusableComponents/formFieldStyles";
import Modal from "../ReusableComponents/Modal/Modal";
import AddImagesComponent from "./AddImagesComponent";
import SelectCombineProductModal from "./SelectCombineProductModal";
import SelectProductsField from "./SelectProductsField";
import { SectionNav } from "../SettingsUI/SettingsUI";
import { Button, ErrorState, PageHeader, Panel, Skeleton, buttonClass } from "../ui";

const FORM_SECTIONS = [
  { id: "basics", label: "Basics", icon: null },
  { id: "media", label: "Media", icon: null },
  { id: "pricing", label: "Pricing", icon: null },
  { id: "classification", label: "Classification", icon: null },
  { id: "status", label: "Status and stock", icon: null },
  { id: "serials", label: "Sort order", icon: null },
  { id: "related", label: "Related products", icon: null },
  { id: "descriptions", label: "Descriptions", icon: null },
  { id: "faqs", label: "FAQs", icon: null },
  { id: "seo", label: "SEO", icon: null },
];

// The library only takes inline styles, so it reads the theme's variables.
const multiselectStyle = {
  searchBox: {
    minHeight: "36px",
    padding: "3px 28px 3px 8px",
    borderRadius: "6px",
    borderColor: "var(--color-gray-300)",
    background: "var(--color-white)",
    fontSize: "14px",
  },
  inputField: { margin: "2px 0", fontSize: "14px" },
  chips: {
    margin: "2px 4px 2px 0",
    padding: "3px 8px",
    borderRadius: "4px",
    background: "var(--color-gray-100)",
    color: "var(--color-gray-900)",
    fontSize: "12px",
  },
  option: { fontSize: "14px" },
};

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
}[] = [
  /* {
    name: "showInHome",
    label: "Show In Home",
    description: "Display this product on the homepage",
    icon: <FiHome />,
  }, */
  {
    name: "isNewArrival",
    label: "New arrival",
    description: "Tag the product as newly arrived",
  },
  {
    name: "isBestSeller",
    label: "Best seller",
    description: "Show the best seller badge",
  },
  {
    name: "isFeatured",
    label: "Featured",
    description: "Highlight in featured collections",
  },
  {
    name: "isTopSelling",
    label: "Top selling",
    description: "List under top selling products",
  },
  {
    name: "isCombo",
    label: "Combo package",
    description: "Product is sold as a combo",
  },
  {
    name: "isAvailable",
    label: "Taking orders",
    description: "Customers can order this product",
  },
  {
    name: "isPreOrder",
    label: "Pre-order",
    description: "Customers pre-order it; turns taking orders off",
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
    isError,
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
      ? "text-gray-500"
      : profitPercentage >= 20
        ? "text-emerald-700"
        : profitPercentage > 0
          ? "text-amber-700"
          : "text-red-700";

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
        ...dialogOptions(),
        title: "Replace existing content?",
        text: "AI auto fill overwrites the descriptions, ingredients, how to use, FAQs, SEO fields and product details. Pricing, stock and images are kept.",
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
    <div>
      <PageHeader
        title={type === "new" ? "Add product" : "Edit product"}
        description={
          type === "edit" && productDetails?.result
            ? productDetails.result.name
            : "Fields marked * are required."
        }
        back={{ to: ROUTES.PRODUCTS.HOME, label: "Products" }}
        actions={
          type === "edit" && productDetails?.result?.slug && CLIENT_SIDE_URL ? (
            <a
              href={`${CLIENT_SIDE_URL}/product/${productDetails.result.slug}`}
              target="_blank"
              rel="noreferrer"
              className={buttonClass("secondary")}
            >
              <FiExternalLink aria-hidden />
              View on site
            </a>
          ) : undefined
        }
      />

      {type === "edit" && isError ? (
        <ErrorState
          message="This product could not be loaded."
          onRetry={() => refetch()}
        />
      ) : (type === "edit" && !isLoading) || type === "new" ? (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[10rem_minmax(0,1fr)]">
          <SectionNav sections={FORM_SECTIONS} />
          <form
            onSubmit={formik.handleSubmit}
            className="w-full max-w-5xl min-w-0"
          >
            <div className="space-y-4">
              {/* Product Information Section */}
              <Panel id="basics" title="Basics">
                <div className="space-y-4">
                  <AdminCustomInput
                    label="Product name"
                    name="name"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.name}
                    placeHolder="e.g. Mint green katan saree"
                    isTouched={formik.touched.name}
                    error={formik.errors.name}
                    isRequired={true}
                  />
                  {/* AI auto fill */}
                  <div className="border-y border-line py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="max-w-xl">
                        <label htmlFor="aiNotes" className={fieldLabelClass}>
                          Auto fill by AI
                        </label>
                        <p className="text-xs text-gray-500">
                          Writes the brief, description, ingredients, how to
                          use, FAQs and SEO fields from the product name.
                          Pricing, stock and images stay as they are.
                        </p>
                      </div>
                      <Button
                        onClick={handleAiAutofill}
                        loading={isAiFilling}
                        disabled={isAiFilling || !formik.values.name?.trim()}
                      >
                        {isAiFilling ? "Generating..." : "Auto fill by AI"}
                      </Button>
                    </div>
                    <textarea
                      id="aiNotes"
                      className={getFieldClass(
                        false,
                        "mt-3 h-[70px] resize-y px-3 py-2",
                      )}
                      value={aiNotes}
                      onChange={(e) => setAiNotes(e.target.value)}
                      disabled={isAiFilling}
                      placeholder="Optional notes, e.g. fabric, weave, occasion, colour, what makes it special"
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
                        placeHolder="product-slug"
                        isTouched={formik.touched.slug}
                        error={formik.errors.slug}
                        isRequired={true}
                      />
                    </div>
                    <div className="md:col-span-3">
                      <AdminCustomInput
                        label="SKU (barcode)"
                        name="sku"
                        type="text"
                        handleChange={formik.handleChange}
                        handleBlur={formik.handleBlur}
                        value={formik.values.sku}
                        placeHolder="Barcode number"
                        isTouched={formik.touched.sku}
                        error={formik.errors.sku}
                      />
                    </div>
                    <div className="md:col-span-3">
                      <AdminCustomInput
                        label="POS product ID"
                        name="posProductId"
                        type="text"
                        handleChange={formik.handleChange}
                        handleBlur={formik.handleBlur}
                        value={formik.values.posProductId}
                        placeHolder="POS ID"
                        isTouched={formik.touched.posProductId}
                        error={formik.errors.posProductId}
                        helperText="Used when orders are pushed to the POS"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="details" className={fieldLabelClass}>
                      Product brief
                      <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      className={getFieldClass(
                        Boolean(
                          formik.touched.details && formik.errors.details,
                        ),
                        "h-[115px] resize-y px-3 py-2",
                      )}
                      id="details"
                      name="details"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.details}
                      aria-multiline
                      placeholder="Shown on product cards and listings"
                    />
                    {formik.touched.details && formik.errors.details ? (
                      <div className={fieldErrorClass}>
                        {formik.errors.details}
                      </div>
                    ) : null}
                  </div>
                </div>
              </Panel>

              {/* Product Media Section */}
              <Panel id="media" title="Media">
                <div className="space-y-6">
                  <div>
                    <AdminImageSelector
                      label="Main image"
                      newImage={mainImage}
                      previousImage={productDetails?.result.mainImageUrl!}
                      setNewImage={(e) =>
                        handleUploadFilesOnAws(e, setMainImage, true)
                      }
                    />
                    {formik.errors.mainImageUrl ? (
                      <div className={fieldErrorClass}>
                        {formik.errors.mainImageUrl}
                      </div>
                    ) : null}
                    <p className={fieldHelperClass}>
                      Shown on product listings and at the top of the product
                      page
                    </p>
                  </div>
                  <div>
                    <p className={fieldLabelClass}>Other images</p>
                    <AddImagesComponent
                      images={images ?? []}
                      updateImages={(e) => setImages(e)}
                      folderName="products"
                    />
                    <p className={fieldHelperClass}>
                      Shown in the product page gallery
                    </p>
                  </div>
                  {/* Video URL */}
                  <div>
                    <AdminCustomInput
                      label="YouTube video URL"
                      name="video"
                      type="text"
                      handleChange={formik.handleChange}
                      handleBlur={formik.handleBlur}
                      value={formik.values.video}
                      placeHolder="https://www.youtube.com/embed/..."
                      isTouched={formik.touched.video}
                      error={formik.errors.video}
                      helperText="Use the YouTube embed URL"
                    />
                  </div>
                </div>
              </Panel>

              {/* Pricing Section */}
              <Panel id="pricing" title="Pricing">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <AdminCustomInput
                    label="Buying price"
                    name="buyingPrice"
                    type="number"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.buyingPrice}
                    placeHolder="0"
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
                    placeHolder="0"
                    isTouched={formik.touched.price}
                    error={formik.errors.price}
                    isRequired={true}
                  />
                  <AdminCustomInput
                    label="Discount price"
                    name="discountPrice"
                    type="number"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.discountPrice}
                    placeHolder="0"
                    isTouched={formik.touched.discountPrice}
                    error={formik.errors.discountPrice}
                    isRequired={true}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {/* margin calculator */}
                  <div>
                    <label htmlFor="targetMargin" className={fieldLabelClass}>
                      Set discount price by profit %
                    </label>
                    <p className="text-xs text-gray-500">
                      Discount price = buying price ÷ (1 − margin)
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
                            "pr-8 pl-3 tabular-nums",
                          )}
                        />
                        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-gray-500">
                          %
                        </span>
                      </div>
                      <Button
                        onClick={() => applyTargetMargin(Number(targetMargin))}
                      >
                        Apply
                      </Button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-xs text-gray-500">Quick set</span>
                      {[10, 15, 20, 25, 30, 40].map((margin) => (
                        <button
                          key={margin}
                          type="button"
                          onClick={() => applyTargetMargin(margin)}
                          className="h-7 rounded-md border border-gray-300 px-2 text-xs text-gray-700 tabular-nums hover:border-gray-400 hover:bg-gray-50"
                        >
                          {margin}%
                        </button>
                      ))}
                    </div>

                    {!buyingPriceValue ? (
                      <p className="mt-3 text-xs text-amber-700">
                        Enter the buying price to use this calculator.
                      </p>
                    ) : null}
                  </div>

                  {/* live summary */}
                  <dl className="space-y-1.5 text-sm lg:border-l lg:border-line lg:pl-6">
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-gray-500">Customer pays</dt>
                      <dd className="text-right font-semibold text-gray-900 tabular-nums">
                        {hasDiscount ? (
                          <span className="mr-2 text-xs font-normal text-gray-500">
                            <s>৳{priceValue.toLocaleString()}</s> -
                            {discountPercentage.toFixed(0)}%
                          </span>
                        ) : null}
                        ৳{sellingPrice.toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-gray-500">Cost</dt>
                      <dd className="text-gray-900 tabular-nums">
                        ৳{buyingPriceValue.toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-gray-500">Profit</dt>
                      <dd
                        className={`font-medium tabular-nums ${
                          profitAmount >= 0 ? "text-gray-900" : "text-red-700"
                        }`}
                      >
                        {profitAmount >= 0 ? "" : "-"}৳
                        {Math.abs(profitAmount).toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-gray-500">
                        Margin on selling price
                      </dt>
                      <dd className={`font-medium tabular-nums ${profitTone}`}>
                        {profitPercentage === null
                          ? "Not available"
                          : `${profitPercentage.toFixed(1)}%`}
                      </dd>
                    </div>

                    {discountPriceValue > priceValue ? (
                      <div className="pt-1 text-xs text-red-700">
                        Discount price is higher than the regular price.
                      </div>
                    ) : null}
                    {buyingPriceValue > 0 && sellingPrice < buyingPriceValue ? (
                      <div className="pt-1 text-xs text-red-700">
                        Selling price is below the buying price.
                      </div>
                    ) : null}
                  </dl>
                </div>
              </Panel>

              {/* Product Details Section */}
              <Panel id="classification" title="Classification">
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
                    placeHolder="Select brand"
                    isTouched={formik.touched.brandSlug}
                    error={formik.errors.brandSlug}
                    isRequired={true}
                  />
                  <AdminCustomDropdown
                    label="Region / weave"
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
                    label="Main category"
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
                    label="Product category"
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
                    placeHolder="Select category"
                    isTouched={formik.touched.categorySlug}
                    error={formik.errors.categorySlug}
                  />
                  <div className="w-full">
                    <label htmlFor="occasion_input" className={fieldLabelClass}>
                      Occasion
                    </label>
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
                      id="occasion"
                      className="w-full"
                      style={multiselectStyle}
                      placeholder="Select occasion"
                      showArrow
                    />
                  </div>
                  <div className="w-full">
                    <label htmlFor="fabric_input" className={fieldLabelClass}>
                      Fabric
                    </label>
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
                      id="fabric"
                      className="w-full"
                      style={multiselectStyle}
                      placeholder="Select fabric"
                      showArrow
                    />
                  </div>
                </div>
              </Panel>
              {/* Product Status Section */}
              <Panel
                id="status"
                title="Status and stock"
                actions={
                  <span className="text-xs text-gray-500">
                    {activeToggleCount} of {STATUS_TOGGLES.length} enabled
                  </span>
                }
              >
                <div className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
                  {STATUS_TOGGLES.map((toggle) => (
                    <AdminToggleField
                      key={toggle.name}
                      label={toggle.label}
                      checked={isToggleOn(toggle.name)}
                      disabled={
                        toggle.name === "isAvailable" &&
                        isToggleOn("isPreOrder")
                      }
                      description={
                        toggle.name === "isAvailable" &&
                        isToggleOn("isPreOrder")
                          ? "Off while pre-order is on"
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
                    placeHolder="0"
                    isTouched={formik.touched.availableQuantity}
                    error={formik.errors.availableQuantity}
                    suffix="pcs"
                    helperText="Stock count shown to customers"
                  />
                </div>
              </Panel>

              {/* Serials Section */}
              <Panel
                id="serials"
                title="Sort order"
                description="Lower serial numbers appear first in their listing."
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <AdminCustomInput
                    label="Product serial"
                    name="productWiseSerial"
                    type="number"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.productWiseSerial}
                    placeHolder="1"
                    isTouched={formik.touched.productWiseSerial}
                    error={formik.errors.productWiseSerial}
                  />
                  <AdminCustomInput
                    label="Category serial"
                    name="categoryWiseSerial"
                    type="number"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.categoryWiseSerial}
                    placeHolder="1"
                    isTouched={formik.touched.categoryWiseSerial}
                    error={formik.errors.categoryWiseSerial}
                  />
                  <AdminCustomInput
                    label="Brand serial"
                    name="brandWiseSerial"
                    type="number"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.brandWiseSerial}
                    placeHolder="1"
                    isTouched={formik.touched.brandWiseSerial}
                    error={formik.errors.brandWiseSerial}
                  />
                </div>
              </Panel>

              {/* Product Media & Links Section */}
              <Panel id="related" title="Related products">
                <div className="divide-y divide-line [&>*]:py-5 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
                  {/* Combined Product */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">
                          Combined product
                        </h3>
                        <p className="text-xs text-gray-500">
                          Link this product with another product
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {selectedCombinedProduct ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedCombinedProduct(undefined)}
                          >
                            Clear
                          </Button>
                        ) : null}
                        <Button size="sm" onClick={() => setShowModal(true)}>
                          {selectedCombinedProduct ? "Change" : "Select product"}
                        </Button>
                      </div>
                    </div>
                    {selectedCombinedProduct ? (
                      <div className="mt-3 flex items-center gap-3">
                        <img
                          src={`${AWS_IMAGE_URL}/${selectedCombinedProduct?.mainImageUrl}`}
                          alt=""
                          onError={showBlankImage}
                          className="size-12 shrink-0 rounded-md border border-line bg-gray-50 object-cover"
                        />
                        <p className="min-w-0 text-sm text-gray-900">
                          {selectedCombinedProduct?.name}
                        </p>
                      </div>
                    ) : null}
                  </div>

                  {/* Related Products */}
                  <div>
                    <SelectProductsField
                      selectedProducts={selectedRelatedProducts}
                      setSelectedProducts={setSelectedRelatedProducts}
                      title="Related products"
                      description="Add products that are related to this product"
                      buttonLabel="Add related products"
                      emptyTitle="No related products selected"
                      emptyDescription="Get started by adding related products to help customers discover similar items."
                      modalTitle="Select related products"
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
                      buttonLabel="Add variants"
                      emptyTitle="No variants selected"
                      emptyDescription="Add products that are different variants of this item, such as another size or shade."
                      modalTitle="Select variants"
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
                        checked={linkVariantsBothWays}
                        onChange={setLinkVariantsBothWays}
                      />
                    </div>
                  </div>
                </div>
              </Panel>
              {/* Product Details Section */}
              <Panel id="descriptions" title="Descriptions">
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
                      label="Product description"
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
              </Panel>

              {/* FAQs Section */}
              <Panel
                id="faqs"
                title="FAQs"
                actions={
                  <Button
                    size="sm"
                    icon={<FiPlus aria-hidden />}
                    onClick={() =>
                      formik.setFieldValue("faqs", [
                        ...formik.values.faqs,
                        { question: "", answer: "" },
                      ])
                    }
                  >
                    Add FAQ
                  </Button>
                }
              >
                {formik.values.faqs.length === 0 && (
                  <p className="text-sm text-gray-500">No FAQs added yet.</p>
                )}
                {formik.values.faqs.map(
                  (
                    faq: { question: string; answer: string },
                    index: number,
                  ) => (
                    <div
                      key={index}
                      className="border-b border-line py-4 first:pt-0 last:border-b-0 last:pb-0"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-900">
                          Question {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = formik.values.faqs.filter(
                              (_: any, i: number) => i !== index,
                            );
                            formik.setFieldValue("faqs", updated);
                          }}
                          className="rounded px-1.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        type="text"
                        className={`mb-2 ${getFieldClass(false, "px-3")}`}
                        aria-label={`Question ${index + 1}`}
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
                        aria-label={`Answer ${index + 1}`}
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
              </Panel>

              {/* SEO Section */}
              <Panel
                id="seo"
                title="SEO"
                description="Optional. Used by search engines and link previews."
              >
                <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
                  <AdminCustomInput
                    label="Meta title"
                    name="metaTitle"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.metaTitle}
                    placeHolder="Page title in search results"
                    isTouched={formik.touched.metaTitle}
                    error={formik.errors.metaTitle}
                    seoKind="title"
                    seoWordCount
                  />
                  <AdminCustomInput
                    label="Main image alt text"
                    name="mainImageAlt"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.mainImageAlt}
                    placeHolder="Describe the image"
                    isTouched={formik.touched.mainImageAlt}
                    error={formik.errors.mainImageAlt}
                    seoKind="alt"
                  />
                </div>
                <div className="grid grid-cols-1 gap-x-4 md:grid-cols-3">
                  <AdminCustomInput
                    label="Image one alt text"
                    name="imageOneAlt"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.imageOneAlt}
                    placeHolder="Describe the image"
                    isTouched={formik.touched.imageOneAlt}
                    error={formik.errors.imageOneAlt}
                    seoKind="alt"
                  />
                  <AdminCustomInput
                    label="Image two alt text"
                    name="imageTwoAlt"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.imageTwoAlt}
                    placeHolder="Describe the image"
                    isRequired={false}
                    isTouched={formik.touched.imageTwoAlt}
                    error={formik.errors.imageTwoAlt}
                    seoKind="alt"
                  />
                  <AdminCustomInput
                    label="Image three alt text"
                    name="imageThreeAlt"
                    type="text"
                    handleChange={formik.handleChange}
                    handleBlur={formik.handleBlur}
                    value={formik.values.imageThreeAlt}
                    placeHolder="Describe the image"
                    isTouched={formik.touched.imageThreeAlt}
                    error={formik.errors.imageThreeAlt}
                    seoKind="alt"
                  />
                </div>
                <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="w-full">
                    <label htmlFor="metaDescription" className={fieldLabelClass}>
                      Meta description
                    </label>
                    <textarea
                      className={getFieldClass(
                        false,
                        "h-[115px] resize-y px-3 py-2",
                      )}
                      // type="text"
                      id="metaDescription"
                      name="metaDescription"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.metaDescription}
                      aria-multiline
                      placeholder="One or two sentences for search results"
                    />
                    <SeoFieldMeter
                      kind="description"
                      value={formik.values.metaDescription}
                      showWordCount
                    />
                  </div>
                  <div className="w-full">
                    <label htmlFor="keywords" className={fieldLabelClass}>
                      Keywords
                    </label>
                    <textarea
                      className={getFieldClass(
                        false,
                        "h-[115px] resize-y px-3 py-2",
                      )}
                      // type="text"
                      id="keywords"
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
              </Panel>
            </div>

            {/* sticky save bar */}
            <div className="sticky -bottom-4 z-20 -mx-4 mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-line bg-canvas px-4 py-3 lg:-bottom-6 lg:mx-0 lg:px-0">
              {formik.submitCount > 0 && errorCount > 0 ? (
                <p role="alert" className="mr-auto text-sm text-red-700">
                  {errorCount} field{errorCount > 1 ? "s need" : " needs"}{" "}
                  attention:{" "}
                  {Object.values(formik.errors)
                    .filter((message) => typeof message === "string")
                    .join(", ")}
                </p>
              ) : null}
              <Link
                to={ROUTES.PRODUCTS.HOME}
                className={buttonClass("secondary")}
              >
                Cancel
              </Link>
              <Button variant="primary" onClick={() => formik.handleSubmit()}>
                {type === "edit" ? "Update product" : "Save product"}
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-4" aria-busy="true">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      )}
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
};

export default AddOrEditProduct;
