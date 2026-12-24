import { AdminProductList } from "@/Types/adminProductsTypes";
import { PriceComparisonApiResponse } from "@/Types/priceComparisonDataType";
import { SingleProductResponse } from "@/Types/productTypes";
import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

interface filters {
  size?: number;
  page?: number;
  productCategory?: string;
  productType?: string;
  showInHome?: string;
  brand?: string;
  isTopSelling?: string;
  isFeatured?: string;
  isCombo?: string;
  isOnSale?: string;
  isAvailable?: string;
  name?: string;
  id?: string;
  stock: string;
  sortBy?: string;
}
export const getAdminProductListApi = ({
  id,
  name,
  productCategory,
  productType,
  showInHome,
  brand,
  isTopSelling,
  isFeatured,
  isCombo,
  isOnSale,
  isAvailable,
  size,
  page,
  stock,
  sortBy,
}: filters) => {
  const queryParams = new URLSearchParams({
    size: size ? size.toString() : "20",
    page: page ? page.toString() : "1",
    id: id ?? "",
    name: name ?? "",
    productCategory: productCategory ?? "",
    productType: productType ?? "",
    showInHome: showInHome ?? "",
    brand: brand ?? "",
    stock: stock ?? "",
    sortBy: sortBy ?? "",
    isAvailable: isAvailable?.length ? isAvailable : "",
    /* isTopSelling: isTopSelling ? isTopSelling : "",
    isCombo: isCombo ? isCombo : "",
    isOnSale: isOnSale ? isOnSale : "",
    isAvailable: isAvailable ? isAvailable : "", */
  });

  const filter = queryParams.toString();

  return {
    api() {
      return axios
        .get<AdminProductList>(`${BASE_URL_ADMIN}/products/get-all?${filter}`)
        .then(({ data }) => data);
    },
    getKey() {
      return [
        `getAdminProductListApi`,
        productCategory,
        productType,
        showInHome,
        brand,
        isTopSelling,
        isFeatured,
        isCombo,
        isOnSale,
        isAvailable,
        size,
        page,
        name,
        id,
        stock,
        sortBy,
      ];
    },
  };
};

export const getAdminSingleProductDetailsApi = (id: string) => {
  return {
    api() {
      return axios
        .get<SingleProductResponse>(`${BASE_URL_ADMIN}/products/single/${id}`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminSingleProductDetailsApi`, id];
    },
  };
};

export const adminAddNewProductApi = () => {
  return {
    api(data: any) {
      return axios
        .post(`${BASE_URL_ADMIN}/products/add-new`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminAddNewProductApi"];
    },
  };
};

export const adminUpdateProductApi = (id: string) => {
  return {
    api(data: any) {
      return axios
        .patch(`${BASE_URL_ADMIN}/products/update/${id}`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminUpdateProductApi"];
    },
  };
};

export const adminBulkUpdateProductSerialApi = () => {
  return {
    api(data: {
      updateType: "brand" | "category";
      updateName: string;
      products: {
        productId: string;
        brandWiseSerial?: number;
        categoryWiseSerial?: number;
      }[];
    }) {
      return axios
        .patch(`${BASE_URL_ADMIN}/products/bulk-update-serial`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminBulkUpdateProductSerialApi"];
    },
  };
};

export const adminDeleteProductApi = () => {
  return {
    api(id: string) {
      return axios
        .delete(`${BASE_URL_ADMIN}/products/delete/${id}`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminDeleteProductApi"];
    },
  };
};

export const getAdminProductListForExportApi = ({
  id,
  name,
  productCategory,
  productType,
  showInHome,
  brand,
  isTopSelling,
  isFeatured,
  isCombo,
  isOnSale,
  isAvailable,
  size,
  page,
  stock,
}: filters) => {
  const queryParams = new URLSearchParams({
    size: size ? size.toString() : "20",
    page: page ? page.toString() : "1",
    id: id ?? "",
    name: name ?? "",
    productCategory: productCategory ?? "",
    productType: productType ?? "",
    showInHome: showInHome ?? "",
    brand: brand ?? "",
    stock: stock ?? "",
    /* isTopSelling: isTopSelling ? isTopSelling : "",
    isCombo: isCombo ? isCombo : "",
    isOnSale: isOnSale ? isOnSale : "",
    isAvailable: isAvailable ? isAvailable : "", */
  });

  const filter = queryParams.toString();

  return {
    api() {
      return axios
        .get<AdminProductList>(
          `${BASE_URL_ADMIN}/products/get-all-for-export?${filter}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [
        `getAdminProductListForExportApi`,
        productCategory,
        productType,
        showInHome,
        brand,
        isTopSelling,
        isFeatured,
        isCombo,
        isOnSale,
        isAvailable,
        size,
        page,
        name,
        id,
        stock,
      ];
    },
  };
};

export const getAdminProductPriceComparisonApi = () => {
  return {
    api() {
      return axios
        .get<PriceComparisonApiResponse>(
          `${BASE_URL_ADMIN}/products/comparison-report/`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminProductPriceComparisonApi`];
    },
  };
};
export interface AdminProductOverview {
  totalProducts: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
  totalUnits: number;
  stockCostValue: number;
  stockSaleValue: number;
  unavailable: number;
  lowStockThreshold: number;
}

/** Stock overview for the product list's current filters (stock excluded). */
export const getAdminProductOverviewApi = (filters: {
  id?: string;
  name?: string;
  productCategory?: string;
  productType?: string;
  showInHome?: string;
  brand?: string;
}) => {
  const params = new URLSearchParams(
    Object.entries(filters).filter(([, v]) => Boolean(v)) as [string, string][]
  );
  return {
    api() {
      return axios
        .get<{ status: boolean; result: AdminProductOverview }>(
          `${BASE_URL_ADMIN}/products/overview?${params.toString()}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      // Shares the list's key prefix so list refreshes update these numbers.
      return [
        "getAdminProductListApi",
        "overview",
        filters.id,
        filters.name,
        filters.productCategory,
        filters.productType,
        filters.showInHome,
        filters.brand,
      ];
    },
  };
};

export interface GenerateVariantsResult {
  created: { _id: string; id: string; name: string }[];
  skipped: string[];
}

/** Clones a product once per value and links them as one variant group. */
export const adminGenerateVariantsApi = (id: string) => {
  return {
    api(data: {
      attributeId: string;
      baseValueId?: string;
      variants: {
        valueId: string;
        availableQuantity: number;
        imageUrl?: string;
      }[];
    }): Promise<{
      success: boolean;
      message: string;
      result: GenerateVariantsResult;
    }> {
      return axios
        .post(`${BASE_URL_ADMIN}/products/generate-variants/${id}`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminGenerateVariantsApi", id];
    },
  };
};
