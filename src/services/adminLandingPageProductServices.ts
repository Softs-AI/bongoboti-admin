import {
  LandingPageProductDetailsResponse,
  LandingPageProductsListResponse,
} from "@/Types/LandingPageProductsTypes";
import { BASE_URL, BASE_URL_ADMIN } from "@/environment/environment";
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
}
export const getAdminLandingPageProductListApi = ({
  id,
  name,
  productCategory,
  productType,
  brand,
  size,
  page,
}: filters) => {
  const queryParams = new URLSearchParams({
    size: size ? size.toString() : "20",
    page: page ? page.toString() : "1",
    id: id ?? "",
    name: name ?? "",
    brand: brand ?? "",
  });

  const filter = queryParams.toString();

  return {
    api() {
      return axios
        .get<LandingPageProductsListResponse>(
          `${BASE_URL_ADMIN}/landing-products/get-all?${filter}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [
        `getAdminProductListApi`,
        productCategory,
        productType,
        brand,
        size,
        page,
        name,
        id,
      ];
    },
  };
};

export const adminAddNewLandingPageProductApi = () => {
  return {
    api(data: any) {
      return axios
        .post(`${BASE_URL_ADMIN}/landing-products/add-new`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminAddNewLandingPageProductApi"];
    },
  };
};

export const getLandingPageSingleProductDetailsApi = (id: string) => {
  return {
    api() {
      return axios
        .get<LandingPageProductDetailsResponse>(
          `${BASE_URL}/landing-page-product/single/${id}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getLandingPageSingleProductDetailsApi`, id];
    },
  };
};

export const adminUpdateLandingPageProductApi = (id: string) => {
  return {
    api(data: any) {
      return axios
        .patch(`${BASE_URL_ADMIN}/landing-products/update/${id}`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminUpdateProductApi"];
    },
  };
};

export const adminDeleteLandingPageApi = () => {
  return {
    api(id: string) {
      return axios
        .delete(`${BASE_URL_ADMIN}/landing-products/delete/${id}`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminDeleteLandingPageApi"];
    },
  };
};
