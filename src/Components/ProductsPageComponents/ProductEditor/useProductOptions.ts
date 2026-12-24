import {
  getAdminBrandsListApi,
  getAdminCategoryListApi,
  SingleBrand,
  SingleCategory,
} from "@/services/adminBannerBrandAndXategoryServices";
import { getAdminProductTypesApi } from "@/services/adminProductTypeServices";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

const once = { refetchOnWindowFocus: false };

const bySlug = (list?: { name: string; slug: string }[]) =>
  list?.map(({ name, slug }) => ({ label: name, value: slug })) ?? [];

/** The lists a product is classified with. */
export const useProductOptions = () => {
  const brandsApi = getAdminBrandsListApi();
  const { data: brandData } = useQuery(
    brandsApi.getKey(),
    brandsApi.api,
    once,
  );
  const categoriesApi = getAdminCategoryListApi({ categoryType: "product" });
  const { data: categoryData } = useQuery(
    categoriesApi.getKey(),
    categoriesApi.api,
    once,
  );
  const typesApi = getAdminProductTypesApi({ categoryType: "product" });
  const { data: typeData } = useQuery(typesApi.getKey(), typesApi.api, once);
  const brands: SingleBrand[] | undefined = brandData?.results;
  const categories: SingleCategory[] | undefined = categoryData?.results;

  return {
    brands,
    categories,
    brandOptions: useMemo(() => bySlug(brands), [brands]),
    categoryOptions: useMemo(() => bySlug(categories), [categories]),
    productTypeOptions: useMemo(
      () => bySlug(typeData?.results),
      [typeData?.results],
    ),
  };
};
