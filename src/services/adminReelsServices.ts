import { BASE_URL_ADMIN } from "@/environment/environment";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import axios from "axios";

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
  thumbnailUrl: string;
  productId: AdminSingleProductType;
  imageAlt: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  createdAt: string;
  updatedAt: string;
  order: number;
  __v: number;
}
