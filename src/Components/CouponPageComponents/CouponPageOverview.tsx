import {
  Badge,
  CellFigure,
  EmptyCell,
  formatTaka,
  formatDay,
} from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminCouponListApi } from "@/services/couponServices";
import { getApiErrorMessage } from "@/utils/apiError";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useContext } from "react";
import toast from "react-hot-toast";
import CatalogueListPage from "../ReusableComponents/CatalogueListPage";
import { dateColumn } from "../ReusableComponents/dateColumn";
import AddOrEditCouponModal from "./AddOrEditCouponModal";

const formatDate = (value?: string) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "No expiry";
  return formatDay(date);
};

const isExpired = (value?: string) =>
  Boolean(value) && new Date(value as string).getTime() < Date.now();

const CouponPageOverview = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const { api, getKey } = getAdminCouponListApi({
    couponType: userDetails?.role === "super-admin" ? "all" : "only-me",
  });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/coupons/delete/${id}`);
      toast.success("Coupon deleted successfully");
      refetch();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not delete the coupon"));
    }
  };

  return (
    <CatalogueListPage
      title="Coupons"
      singular="coupon"
      plural="coupons"
      nameHeader="Coupon code"
      emptyMessage="Create a code that customers can apply at checkout."
      rows={data?.results}
      rowKey={(coupon) => coupon._id}
      loading={isLoading}
      isError={isError}
      refetch={refetch}
      nameOf={(coupon) => coupon.couponCode}
      searchText={(coupon) =>
        `${coupon.couponCode} ${coupon.userDetails?.name ?? ""}`
      }
      minWidth={980}
      columns={[
        {
          key: "discount",
          header: "Discount",
          width: 120,
          align: "right",
          cell: (coupon) =>
            coupon.discountType === "PERCENTAGE" ? (
              <CellFigure value={`${coupon.discountAmount}%`} meta="Percentage" />
            ) : (
              <CellFigure value={formatTaka(coupon.discountAmount ?? 0, 2)} meta="Fixed" />
            ),
        },
        {
          key: "minimum",
          header: "Minimum order",
          width: 136,
          align: "right",
          sortable: true,
          sortValue: (coupon) => coupon.minimumOrderAmount ?? 0,
          cell: (coupon) => formatTaka(coupon.minimumOrderAmount ?? 0, 2),
        },
        {
          key: "expiry",
          header: "Expires",
          width: 184,
          sortable: true,
          sortValue: (coupon) => new Date(coupon.expiryDate).getTime() || 0,
          cell: (coupon) => (
            <span className="flex items-center gap-2 whitespace-nowrap">
              {formatDate(coupon.expiryDate)}
              {isExpired(coupon.expiryDate) ? <Badge>Expired</Badge> : null}
            </span>
          ),
        },
        {
          key: "owner",
          header: "Created by",
          cell: (coupon) =>
            coupon.userDetails?.name ? (
              <span className="line-clamp-2">{coupon.userDetails.name}</span>
            ) : (
              <EmptyCell />
            ),
        },
        dateColumn("createdAt"),
        dateColumn("updatedAt"),
      ]}
      onDelete={(coupon) => handleDelete(coupon._id)}
      form={(props) => <AddOrEditCouponModal {...props} />}
    />
  );
};

export default CouponPageOverview;
