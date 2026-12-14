import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export const getAllSpecialOffersApi = () => {
  return {
    api() {
      return axios
        .get<GetSpecialOffersListData>(
          `${BASE_URL_ADMIN}/special-offer/get-all`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAllSpecialOffersApi`];
    },
  };
};

export const getSingleSpecialOfferApi = (id: string) => {
  return {
    api() {
      return axios
        .get<GetSpecialOfferData>(
          `${BASE_URL_ADMIN}/special-offer/single/${id}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getSingleSpecialOfferApi`];
    },
  };
};

export const getSpecialOfferApi = () => {
  return {
    api() {
      return axios
        .get<GetSpecialOfferData>(`${BASE_URL_ADMIN}/special-offer/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getSpecialOfferApi`];
    },
  };
};

export const createSpecialOfferApi = () => {
  return {
    api(data: any) {
      return axios
        .post(`${BASE_URL_ADMIN}/special-offer/add-new`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["createSpecialOfferApi"];
    },
  };
};

export const updateSpecialOfferApi = () => {
  return {
    api({ data, id }: { data: any; id: string }) {
      return axios
        .put(`${BASE_URL_ADMIN}/special-offer/update/${id}`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["updateSpecialOfferApi"];
    },
  };
};

export const deleteSpecialOfferApi = () => {
  return {
    api(id: string) {
      return axios
        .delete(`${BASE_URL_ADMIN}/special-offer/delete/${id}`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["deleteSpecialOfferApi"];
    },
  };
};

export const reorderSpecialOfferApi = () => {
  return {
    api(data: any) {
      return axios
        .put(`${BASE_URL_ADMIN}/special-offer/reorder`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["reorderSpecialOfferApi"];
    },
  };
};


export interface GetSpecialOffersListData {
  success: boolean;
  results: Result[];
  message: string;
}
export interface GetSpecialOfferData {
  success: boolean;
  result: Result;
  message: string;
}

export interface Result {
  _id: string;
  __v: number;
  createdAt: string;
  endTime: string;
  /** The full selection; the storefront homepage renders only the first 10. */
  products: Product[];
  specialDiscount: number;
  startTime: string;
  title: string;
  slug: string;
  description: string;
  bannerUrl: string;
  updatedAt: string;
  order?: number;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  showInHomepage?: boolean;
  titleColor?: string;
  titleAnimation?: string;
  contentAlignment?: string;
  showSeeAllButton?: boolean;
  seeAllPosition?: string;
  showInNavbar?: boolean;
  navbarLabel?: string;
  navbarBgColor?: string;
  navbarTextColor?: string;
  navbarBorderColor?: string;
  navbarAnimation?: string;
}

export interface Product {
  _id: string;
  id: string;
  slug: string;
  name: string;
  price: number;
  discountPrice: number;
  mainImageUrl: string;
  brand: string;
  productCategory: string;
  isAvailable: boolean;
  rating: number;
  brandWiseSerial: number;
  categoryWiseSerial: number;
  productWiseSerial: number;
}
