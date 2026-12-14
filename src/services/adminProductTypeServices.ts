import axios from "axios";
import { GetCategoriesResponse } from "./adminBannerBrandAndXategoryServices";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";

export const getAdminProductTypesApi = ({
  categoryType,
}: {
  categoryType: "blog" | "product";
}) => {
  return {
    api() {
      return axios
        .get<GetCategoriesResponse>(`${BASE_URL_ADMIN}/product-types/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminProductTypesApi`, categoryType];
    },
  };
};

export const getAdminReelsApi = () => {
  return {
    api() {
      return axios
        .get<GetReelsResponse>(`${BASE_URL_ADMIN}/reels/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminReelsApi`];
    },
  };
};

export interface GetReelsResponse {
  success: boolean;
  message: string;
  results: SingleReelDetails[];
}

export interface SingleReelDetails {
  _id: string;
  videoUrl: string;
  productId: AdminSingleProductType;
  imageAlt: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

