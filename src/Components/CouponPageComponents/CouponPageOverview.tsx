import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import { FiTag } from "react-icons/fi";
import { Badge } from "../ui";
import {
  AdminColumn,
  AdminDataTable,
  AdminListEmptyState,
  AdminListHeader,
  DateCell,
  IndexCell,
  RowActions,
} from "../ReusableComponents/AdminListPage";
import { adminListPageClass } from "../ReusableComponents/AdminTable/AdminTable";
import Modal from "../ReusableComponents/Modal/Modal";
import { deleteModal } from "../utils/commonModal";

import {
  getAdminCouponListApi,
  SingleCouponDetails,
} from "@/services/couponServices";
import { getApiErrorMessage } from "@/utils/apiError";
import AddOrEditCouponModal from "./AddOrEditCouponModal";

const formatDate = (value?: string) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "No expiry";
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const isExpired = (value?: string) =>
  Boolean(value) && new Date(value as string).getTime() < Date.now();

const CouponPageOverview = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [isAddBannerModalOpen, setIsAddBannerModalOpen] =
    useState<boolean>(false);
  const [isEditBannerModalOpen, setIsEditBannerModalOpen] =
    useState<boolean>(false);
  const [editBannerData, setEditBannerData] = useState<SingleCouponDetails>();

  const { api, getKey } = getAdminCouponListApi({
    couponType: userDetails?.role === "super-admin" ? "all" : "only-me",
  });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDeleteCoupon = async (id: string | number) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/coupons/delete/${id}`);
      toast.success("Coupon deleted successfully");
      handleUpdateBrands();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not delete the coupon"));
    }
  };

  const handleUpdateBrands = () => {
    refetch();
    setIsAddBannerModalOpen(false);
  };

  const coupons = data?.results ?? [];

  const columns: AdminColumn<SingleCouponDetails>[] = [
    {
      key: "no",
      label: "No",
      width: "w-12",
      render: (_coupon, index) => IndexCell(index),
    },
    {
      key: "code",
      label: "Coupon code",
      render: (coupon) => (
        <span className="font-medium text-gray-900">{coupon.couponCode}</span>
      ),
    },
    {
      key: "name",
      label: "Name",
      render: (coupon) => (
        <span className="line-clamp-2 min-w-40">
          {coupon.userDetails?.name ?? "—"}
        </span>
      ),
    },
    {
      key: "discount",
      label: "Discount",
      align: "right",
      width: "w-32",
      render: (coupon) => {
        const isPercentage = coupon.discountType === "PERCENTAGE";
        return (
          <>
            <span className="block font-medium text-gray-900">
              {isPercentage
                ? `${coupon.discountAmount}%`
                : `৳${(coupon.discountAmount ?? 0).toLocaleString()}`}
            </span>
            <span className="block text-xs text-gray-500">
              {isPercentage ? "Percentage" : "Fixed"}
            </span>
          </>
        );
      },
    },
    {
      key: "minimum",
      label: "Minimum order",
      align: "right",
      width: "w-32",
      render: (coupon) =>
        `৳${(coupon.minimumOrderAmount ?? 0).toLocaleString()}`,
    },
    {
      key: "expiry",
      label: "Expires",
      width: "w-44",
      render: (coupon) => (
        <span className="flex items-center gap-2 whitespace-nowrap">
          {formatDate(coupon.expiryDate)}
          {isExpired(coupon.expiryDate) ? <Badge>Expired</Badge> : null}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Created",
      width: "w-32",
      render: (coupon) => DateCell(coupon.createdAt),
    },
    {
      key: "updatedAt",
      label: "Updated",
      width: "w-32",
      render: (coupon) => DateCell(coupon.updatedAt),
    },
    {
      key: "actions",
      label: "Actions",
      width: "w-24",
      align: "right",
      render: (coupon) => (
        <RowActions
          editTitle="Edit coupon"
          deleteTitle="Delete coupon"
          onEdit={() => {
            setEditBannerData(coupon);
            setIsEditBannerModalOpen(true);
          }}
          onDelete={() =>
            deleteModal("Coupon", () => handleDeleteCoupon(coupon._id))
          }
        />
      ),
    },
  ];

  return (
    <div className={adminListPageClass}>
      <AdminListHeader
        title="Coupons"
        count={coupons.length}
        countLabel={coupons.length === 1 ? "coupon" : "coupons"}
        actionLabel="Add coupon"
        onAction={() => setIsAddBannerModalOpen(true)}
      />

      <AdminDataTable
        columns={columns}
        rows={coupons}
        rowKey={(coupon) => coupon._id}
        minWidth="min-w-[980px]"
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        empty={
          <AdminListEmptyState
            icon={<FiTag />}
            title="No coupons yet"
            message="Create a code that customers can apply at checkout."
            actionLabel="Add coupon"
            onAction={() => setIsAddBannerModalOpen(true)}
          />
        }
      />

      <Modal
        setShowModal={setIsAddBannerModalOpen}
        showModal={isAddBannerModalOpen}
      >
        <AddOrEditCouponModal
          type="new"
          handleUpdateBanners={handleUpdateBrands}
          handleClose={() => setIsAddBannerModalOpen(false)}
        />
      </Modal>
      <Modal
        setShowModal={setIsEditBannerModalOpen}
        showModal={isEditBannerModalOpen}
      >
        <AddOrEditCouponModal
          type="edit"
          handleUpdateBanners={handleUpdateBrands}
          handleClose={() => setIsEditBannerModalOpen(false)}
          editBrandData={editBannerData}
        />
      </Modal>
    </div>
  );
};

export default CouponPageOverview;
