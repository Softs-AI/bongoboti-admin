//banners

import { BASE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

//brands
export interface GetBrandsResponse {
  message: string;
  results: SingleBrand[];
  status: boolean;
}
export interface GetSingleBrandDetailsResponse {
  message: string;
  result: SingleBrand;
  status: boolean;
}

export interface SingleBrand {
  _id: string;
  name: string;
  slug: string;
  id: number;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  brief: string;
  banner: string;
  description: string;
  subCategories: SubCategory[];
  metaTitle: string;
  metaDescription: string;
  imageAlt: string;
  keywords: string;
  __v: number;
}

export const getAdminBrandsListApi = () => {
  return {
    api() {
      return axios
        .get<GetBrandsResponse>(`${BASE_URL_ADMIN}/brands/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminBrandsListApi`];
    },
  };
};

export const getAdminSingleBrandDetailsApi = ({ id }: { id: string }) => {
  return {
    api() {
      return axios
        .get<GetSingleBrandDetailsResponse>(`${BASE_URL}/brands/single/${id}`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminSingleBrandDetailsApi`, id];
    },
  };
};

export const getAdminOccasionsListApi = () => {
  return {
    api() {
      return axios
        .get<GetBrandsResponse>(`${BASE_URL_ADMIN}/occasions/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminOccasionsListApi`];
    },
  };
};

export const getAdminFabricListApi = () => {
  return {
    api() {
      return axios
        .get<GetBrandsResponse>(`${BASE_URL_ADMIN}/fabrics/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminFabricListApi`];
    },
  };
};

export const adminAddNewBrandApi = () => {
  return {
    api(data: any) {
      return axios
        .post(`${BASE_URL_ADMIN}/brands/add-new`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminAddNewBrandApi"];
    },
  };
};

//categories
export interface GetCategoriesResponse {
  message: string;
  results: SingleCategory[];
  status: boolean;
}

export interface GetSingleCategoryDetailsResponse {
  message: string;
  result: SingleCategory;
  status: boolean;
}

export interface SingleCategory {
  _id: string;
  name: string;
  slug: string;
  id: number;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  productType: string;
  productTypeId: string;
  subCategories: SubCategory[];
  brief: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  imageAlt: string;
  keywords: string;
  banner: string;
  __v: number;
}

export interface SubCategory {
  _id: string;
  id: number;
  categoryId: number;
  category: string;
  categorySlug: string;
  name: string;
  slug: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  metaTitle: string;
  metaDescription: string;
  imageAlt: string;
  keywords: string;
  __v: number;
}

export const getAdminCategoryListApi = ({
  categoryType,
}: {
  categoryType: "blog" | "product";
}) => {
  return {
    api() {
      return axios
        .get<GetCategoriesResponse>(
          `${BASE_URL_ADMIN}/categories/get-all?categoryType=${categoryType}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminCategoryListApi`, categoryType];
    },
  };
};

export const getAdminSingleCategoryDetailsApi = ({ id }: { id: string }) => {
  return {
    api() {
      return axios
        .get<GetSingleCategoryDetailsResponse>(
          `${BASE_URL}/categories/single/${id}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminSingleCategoryDetailsApi`, id];
    },
  };
};

export const getAdminHomeContentListApi = () => {
  return {
    api() {
      return axios
        .get<GetAdminHomeContentListResponse>(
          `${BASE_URL_ADMIN}/homepage/get-all`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminHomeContentListApi`];
    },
  };
};

export const getAdminSingleHomeContentApi = (id: string) => {
  return {
    api() {
      return axios
        .get<GetAdminSingleHomeContentResponse>(
          `${BASE_URL_ADMIN}/homepage/single/${id}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminSingleHomeContentApi`, id];
    },
  };
};

export interface GetAdminHomeContentListResponse {
  message: string;
  results: SingleHomeContent[];
  status: boolean;
}

export interface GetAdminSingleHomeContentResponse {
  message: string;
  results: SingleHomeContent;
  status: boolean;
}

export interface SingleHomeContent {
  _id: string;
  selectedType: string;
  selectedOption: string;
  name: string;
  imageUrl: string;
  imageAlt: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  redirectUrl?: string;
  products?: any[];
  createdAt: string;
  updatedAt: string;
  order: number;
  __v: number;
}

export const getAdminOriginListApi = () => {
  return {
    api() {
      return axios
        .get<GetOriginResponse>(`${BASE_URL_ADMIN}/origin/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminOriginListApi`];
    },
  };
};

export const getAdminSubCategoryListApi = () => {
  return {
    api() {
      return axios
        .get<any>(`${BASE_URL_ADMIN}/sub-categories/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminSubCategoryListApi`];
    },
  };
};

export const adminAddNewCategoryApi = () => {
  return {
    api(data: any) {
      return axios
        .post(`${BASE_URL_ADMIN}/categories/add-new`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminAddNewCategoryApi"];
    },
  };
};

export const adminAddNewSubCategoryApi = () => {
  return {
    api(data: any) {
      return axios
        .post(`${BASE_URL_ADMIN}/sub-categories/add-new`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminAddNewSubCategoryApi"];
    },
  };
};

export interface GetOriginResponse {
  message: string;
  results: SingleOrigin[];
  status: boolean;
}

export interface SingleOrigin {
  _id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  slug?: string;
  title?: string;
}