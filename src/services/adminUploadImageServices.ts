import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export const adminUploadProductImage = async (data: any) => {
  const res = axios.post(`${BASE_URL_ADMIN}/upload/main-image`, data);
  return res;
};

export const adminUploadProductMultipleImage = async (data: any) => {
  const res = axios.post(`${BASE_URL_ADMIN}/upload/product-images`, data);
  return res;
};
