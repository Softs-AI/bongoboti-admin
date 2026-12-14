import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export interface GetReviewsResponse {
  success: boolean;
  reviews: SingleReview[];
  totalCount: number;
}

export interface SingleReview {
  _id: string;
  reviewerName: string;
  reviewerEmail: string;
  reviewMessage: string;
  reviewImage: string;
  isApproved: boolean;
  rating: number;
  productId: {
    mainImageUrl: string;
    name: string;
    _id: string;
  };
  createdAt: string;
  updatedAt: string;
  __v: number;
  slug: string;
}

export const getAdminProductReviewsListApi = ({
  page,
  isApproved,
}: {
  page: number;
  isApproved: string;
}) => {
  const queryParams = new URLSearchParams({
    page: page ? page.toString() : "1",
    isApproved:
      isApproved === "pending"
        ? "false"
        : isApproved === "approved"
        ? "true"
        : "",
  });

  const filter = queryParams.toString();

  return {
    api() {
      return axios
        .get<GetReviewsResponse>(`${BASE_URL_ADMIN}/review/get-all?${filter}`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminProductReviewsListApi`, page, isApproved];
    },
  };
};

export const adminApproveReviewApi = () => {
  return {
    api(data: any) {
      return axios
        .put(`${BASE_URL_ADMIN}/review/approve/${data.id}`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminApproveReviewApi"];
    },
  };
};

export const adminDeleteReviewApi = () => {
  return {
    api(id: string) {
      return axios
        .delete(`${BASE_URL_ADMIN}/review/delete/${id}`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminDeleteReviewApi"];
    },
  };
};
