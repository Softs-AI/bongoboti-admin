import {
  UnsuccessUserDetails,
  unsuccessProductDetails,
} from "@/services/unsuccessItemsServices";
import { SingleIncompleteOrderDetails } from "@/Types/adminOrdersTypes";
import { useLocation, useNavigate } from "react-router-dom";

export const thClasses =
  "sticky top-0 z-10 border border-slate-300 bg-gray-100 px-2 py-1.5 text-xs font-semibold shadow-[inset_0_-1px_0_#cbd5e1]";
export const tdClasses = "border border-slate-300 px-2 py-2 align-top text-xs";

export const formatAmount = (amount: number) =>
  `৳${new Intl.NumberFormat("en-IN").format(Math.round(amount))}`;

export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));

/** `page`/`size` from the URL; changing pages keeps the size. */
export const usePageParams = () => {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(search);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const size = Math.max(1, Number(searchParams.get("size")) || 20);

  const setPage = (newPage: number) => {
    searchParams.set("page", String(newPage));
    navigate(`${pathname}?${searchParams.toString()}`);
  };
  const setSize = (newSize: number) => {
    searchParams.set("size", String(newSize));
    searchParams.set("page", "1");
    navigate(`${pathname}?${searchParams.toString()}`);
  };

  return { page, size, setPage, setSize };
};

/**
 * Shapes a customer's leftover products like an incomplete order so the
 * existing order form can be prefilled with them.
 */
export const toOrderDraft = (
  user: UnsuccessUserDetails,
  date: string,
  items: { quantity: number; product: unsuccessProductDetails | null }[],
): SingleIncompleteOrderDetails => ({
  _id: user._id,
  sessionId: "",
  __v: 0,
  createdAt: date,
  updatedAt: date,
  name: user.name ?? "",
  phoneNumber: user.mobileNumber ?? "",
  deliveryAddress: user.deliveryAddress ?? "",
  notes: [],
  status: "",
  userIpAddress: "not-found",
  products: items
    .filter((item) => item.product)
    .map(({ product, quantity }) => ({
      quantity: quantity || 1,
      productDetails: {
        _id: product!._id,
        productId: product!.id,
        name: product!.name,
        size: product!.size,
        image: product!.mainImageUrl,
        mainImageUrl: product!.mainImageUrl,
        price: product!.price,
        discountPrice: product!.discountPrice,
        buyingPrice: 0,
        quantity: quantity || 1,
        brand: product!.brand,
      },
    })),
});
