import { confirmDialog } from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  adminAddNewProductApi,
  adminUpdateProductApi,
  getAdminSingleProductDetailsApi,
} from "@/services/adminProductsServices";
import { generateProductContentWithAi } from "@/services/aiProductAutofillServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useFormik } from "formik";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CombinedProduct } from "../SelectCombineProductModal";
import {
  initialProductValues,
  ProductFormValues,
  productValidation,
  slugify,
  toFormValues,
} from "./productForm";
import { useProductOptions } from "./useProductOptions";

const idsOf = (products: AdminSingleProductType[]) =>
  products.length ? products.map((product) => product._id) : null;

/** State, loading and saving of the product form. */
export const useProductEditor = (type: string, productId?: string) => {
  const isEdit = type === "edit";
  const options = useProductOptions();

  // Undefined while unchanged, so an update leaves the saved image alone.
  const [mainImage, setMainImage] = useState<string>();
  const [images, setImages] = useState<string[]>();
  const [isMainUploading, setIsMainUploading] = useState(false);
  const [isGalleryUploading, setIsGalleryUploading] = useState(false);
  // Undefined until touched, for the same reason; the saved ones only show.
  const [occasions, setOccasions] = useState<string[]>();
  const [fabrics, setFabrics] = useState<string[]>();
  const [combinedProduct, setCombinedProduct] = useState<CombinedProduct>();
  const [relatedProducts, setRelatedProducts] = useState<
    AdminSingleProductType[]
  >([]);
  const [variants, setVariants] = useState<AdminSingleProductType[]>([]);
  // On: the chosen variants also list this product (and each other) as
  // variants. Off: only this product gets the variant list.
  const [linkVariantsBothWays, setLinkVariantsBothWays] = useState(true);
  const [aiNotes, setAiNotes] = useState("");
  const [isAiFilling, setIsAiFilling] = useState(false);

  const { api, getKey } = getAdminSingleProductDetailsApi(productId ?? "");
  const {
    data: productDetails,
    isLoading,
    isError,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: isEdit,
    onSuccess: ({ result }) => {
      formik.setValues(toFormValues(result), false);
      setCombinedProduct(result.linkedProduct ?? undefined);
      setRelatedProducts(result.relatedProducts ?? []);
      setVariants(result.variants ?? []);
      setImages(result.images);
    },
  });
  const product = productDetails?.result;

  const { mutateAsync: addProduct } = useMutation(adminAddNewProductApi().api, {
    onSuccess: () => {
      formik.resetForm();
      setMainImage("");
      setImages([]);
      window.location.reload();
    },
  });
  const { mutateAsync: updateProduct } = useMutation(
    adminUpdateProductApi(product?.id ?? "").api,
    {
      onSuccess: () => {
        formik.resetForm();
        refetch();
        window.location.reload();
      },
    },
  );

  const formik = useFormik<ProductFormValues>({
    initialValues: initialProductValues,
    validationSchema: productValidation,
    onSubmit: async (values) => {
      const brand = options.brands?.find(
        (single) => single.slug === values.brandSlug,
      );
      const category = options.categories?.find(
        (single) => single.slug === values.categorySlug,
      );
      // Not editable here; sent so the saved sub category stays in step.
      const subCategory = category?.subCategories?.find(
        (single) => single.slug === values.subCategorySlug,
      );
      const payload = {
        ...values,
        mainImageUrl: mainImage,
        images,
        occasion: occasions,
        fabric: fabrics,
        brand: brand?.name,
        brandId: brand?.id,
        productCategory: category?.name,
        categoryId: category?.id,
        subCategoryId: subCategory?.id,
        subCategory: subCategory?.name,
        linkedProduct: combinedProduct?._id ?? null,
        relatedProducts: idsOf(relatedProducts),
        variants: idsOf(variants),
        linkVariantsBothWays,
      };
      try {
        await (isEdit
          ? toast.promise(
              updateProduct(payload),
              {
                loading: "Updating product",
                success: "Product updated",
                error: "The product could not be updated",
              },
              { id: "update-product" },
            )
          : toast.promise(
              addProduct(payload),
              {
                loading: "Adding product",
                success: "Product added",
                error: "The product could not be added",
              },
              { id: "add-new-products" },
            ));
      } catch {
        // The toast has shown the error; the form keeps what was entered.
      }
    },
  });

  // The slug follows the name.
  const { name } = formik.values;
  const { setFieldValue } = formik;
  useEffect(() => {
    if (name) setFieldValue("slug", slugify(name));
  }, [name, setFieldValue]);

  /** Uploads the picked file; null means the stored image was deleted. */
  const changeMainImage = async (file: File | null) => {
    if (!file) {
      setMainImage(undefined);
      formik.setFieldValue("mainImageUrl", "");
      return;
    }
    setIsMainUploading(true);
    try {
      const { data } = await axios.post(`${BASE_URL_ADMIN}/aws/upload-one`, {
        filename: file.name,
        extension: "png",
        contentType: file.type,
      });
      await fetch(data.signed_url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      setMainImage(data.key);
      formik.setFieldValue("mainImageUrl", data.key);
      toast.success("Image uploaded");
    } catch {
      toast.error("The image could not be uploaded");
    } finally {
      setIsMainUploading(false);
    }
  };

  /** Writes the product copy with AI and fills every content field. */
  const autofill = async () => {
    const { values } = formik;
    const productName = values.name?.trim();
    if (!productName) {
      toast.error("Enter the product name first");
      return;
    }
    if (
      values.details ||
      values.productDescription ||
      values.ingredients ||
      values.howToUse
    ) {
      const isConfirmed = await confirmDialog({
        title: "Replace existing content?",
        description:
          "AI auto fill overwrites the descriptions, fabric and care details, FAQs, SEO fields and classification. Pricing, stock and images are kept.",
        confirmLabel: "Replace",
      });
      if (!isConfirmed) return;
    }

    const brandLabel = options.brandOptions.find(
      (brand) => brand.value === values.brandSlug,
    )?.label;
    const notes = [
      brandLabel ? `Brand: ${brandLabel}` : "",
      values.size ? `Variant: ${values.size}` : "",
      aiNotes,
    ]
      .filter(Boolean)
      .join("\n");

    setIsAiFilling(true);
    try {
      const result = await generateProductContentWithAi({
        name: productName,
        notes,
        brands: options.brandOptions,
        categories: options.categoryOptions,
        productTypes: options.productTypeOptions,
        origins: options.originOptions,
        occasions: options.occasionOptions.map(({ value }) => value),
        fabrics: options.fabricOptions.map(({ value }) => value),
      });
      // Keep the admin's picks when the AI couldn't match a list value.
      formik.setValues({
        ...values,
        size: result.size || values.size,
        details: result.details,
        ingredients: result.ingredients,
        productDescription: result.productDescription,
        howToUse: result.howToUse,
        brandSlug: result.brandSlug || values.brandSlug,
        categorySlug: result.categorySlug || values.categorySlug,
        productType: result.productType || values.productType,
        origin: result.origin || values.origin,
        metaTitle: result.metaTitle,
        metaDescription: result.metaDescription,
        keywords: result.keywords,
        mainImageAlt: result.mainImageAlt,
        imageOneAlt: result.imageOneAlt,
        imageTwoAlt: result.imageTwoAlt,
        imageThreeAlt: result.imageThreeAlt,
        faqs: result.faqs,
      });
      if (result.occasions.length) setOccasions(result.occasions);
      if (result.fabrics.length) setFabrics(result.fabrics);
      toast.success("Content written. Review it before saving.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "AI auto fill failed",
      );
    } finally {
      setIsAiFilling(false);
    }
  };

  return {
    isEdit,
    formik,
    options,
    product,
    isLoading: isEdit && isLoading,
    isError: isEdit && isError,
    refetch,
    /** Props that bind a text, number or select field to the form. */
    field: <K extends keyof ProductFormValues>(key: K) => ({
      name: key,
      value: formik.values[key] ?? "",
      onChange: formik.handleChange,
      onBlur: formik.handleBlur,
      error: formik.touched[key] ? (formik.errors[key] as string) : undefined,
    }),
    ai: { notes: aiNotes, setNotes: setAiNotes, isFilling: isAiFilling, autofill },
    media: {
      mainImage,
      changeMainImage,
      images: images ?? [],
      setImages,
      setIsGalleryUploading,
      isMainUploading,
      isUploading: isMainUploading || isGalleryUploading,
    },
    picks: {
      occasions: occasions ?? product?.occasion ?? [],
      setOccasions,
      fabrics: fabrics ?? product?.fabric ?? [],
      setFabrics,
      combinedProduct,
      setCombinedProduct,
      relatedProducts,
      setRelatedProducts,
      variants,
      setVariants,
      linkVariantsBothWays,
      setLinkVariantsBothWays,
    },
  };
};

export type ProductEditorState = ReturnType<typeof useProductEditor>;
