import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

interface filterOptions {
  page: number;
  size?: number;
}

const buildFilter = ({ page, size }: filterOptions) =>
  new URLSearchParams({
    page: page ? page.toString() : "1",
    size: size ? size.toString() : "20",
  }).toString();

export const getAdminUnsuccessCartListApi = ({ page, size }: filterOptions) => {
  const filter = buildFilter({ page, size });
  return {
    api() {
      return axios
        .get<GetUnsuccessGroupedItemsResponse>(
          `${BASE_URL_ADMIN}/unsuccess/get-all-cart?${filter}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminUnsuccessCartListApi`, page, size];
    },
  };
};

export const getAdminUnsuccessWishlistListApi = ({
  page,
  size,
}: filterOptions) => {
  const filter = buildFilter({ page, size });
  return {
    api() {
      return axios
        .get<GetUnsuccessGroupedItemsResponse>(
          `${BASE_URL_ADMIN}/unsuccess/get-all-wishlist?${filter}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminUnsuccessWishlistListApi`, page, size];
    },
  };
};

export const getAdminUnsuccessCheckoutListApi = ({
  page,
  size,
}: filterOptions) => {
  const filter = buildFilter({ page, size });
  return {
    api() {
      return axios
        .get<GetUnsuccessCheckoutItemsResponse>(
          `${BASE_URL_ADMIN}/unsuccess/get-all-checkout?${filter}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminUnsuccessCheckoutListApi`, page, size];
    },
  };
};

/** Cart/wishlist rows grouped per customer; pages count customers. */
export interface GetUnsuccessGroupedItemsResponse {
  message: string;
  /** Number of customers (groups). */
  totalCount: number;
  /** Number of cart/wishlist rows across all customers. */
  totalItems: number;
  page: number;
  size: number;
  results: UnsuccessItemGroup[];
  status: boolean;
}

export interface UnsuccessItemGroup {
  /** `null` if the customer account was deleted. */
  user: UnsuccessUserDetails | null;
  itemCount: number;
  totalQuantity: number;
  totalValue: number;
  lastAddedAt: string;
  orderSummary: UnsuccessOrderSummary;
  items: UnsuccessGroupedItem[];
}

/** Customer's order history at a glance. */
export interface UnsuccessOrderSummary {
  orderCount: number;
  cancelledCount: number;
  /** Excludes cancelled, refunded and returned orders. */
  totalSpent: number;
  lastOrderId: string | null;
  lastOrderStatus: string | null;
  lastOrderAt: string | null;
}

export interface UnsuccessGroupedItem {
  _id: string;
  quantity: number;
  createdAt: string;
  /** `null` if the product was deleted. */
  product: unsuccessProductDetails | null;
}

export interface GetUnsuccessCheckoutItemsResponse {
  message: string;
  totalCount: number;
  page: number;
  size: number;
  result: UnsuccessCheckoutItemsResponse[];
  status: boolean;
}

export interface UnsuccessCheckoutItemsResponse {
  _id: string;
  /** `null` if the customer account was deleted. */
  userId: UnsuccessUserDetails | null;
  products: UnsuccessCheckoutProducts[];
  orderSummary: UnsuccessOrderSummary;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface UnsuccessCheckoutProducts {
  /** `null` if the product was deleted. */
  productDetails: unsuccessProductDetails | null;
  quantity: number;
  _id: string;
}

export interface unsuccessProductDetails {
  _id: string;
  id: string;
  slug: string;
  name: string;
  variantLabel?: string;
  price: number;
  discountPrice: number;
  mainImageUrl: string;
  brand: string;
  productCategory: string;
  isAvailable: boolean;
  rating: number;
}

export interface UnsuccessUserDetails {
  _id: string;
  name: string;
  email: string;
  profilePicture: string;
  mobileNumber: string;
  deliveryAddress: string;
}
