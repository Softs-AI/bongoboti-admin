"use client";
import CustomDropdown from "@/Components/ReusableComponents/CustomDropdown/CustomDropdown";
import { ROUTES } from "@/Routes";
import {
  adminApproveReviewApi,
  adminDeleteReviewApi,
  getAdminProductReviewsListApi,
} from "@/services/reviewServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { FaCheck } from "react-icons/fa";
import { FiStar } from "react-icons/fi";
import {
  AdminColumn,
  AdminDataTable,
  AdminListEmptyState,
  AdminListHeader,
  DateCell,
  NameCell,
  RowActions,
} from "@/Components/ReusableComponents/AdminListPage";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { confirmationModal, deleteModal } from "../utils/commonModal";
import { BsEye } from "react-icons/bs";
import { CLIENT_SIDE_URL } from "@/environment/environment";

const ProductReviewPageOverview = () => {
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(useLocation().search);
  const status = searchParams.get("status") ?? "";
  const page = searchParams.get("page") ?? 1;
  const { api, getKey } = getAdminProductReviewsListApi({
    page: page ? Number(page) : 1,
    isApproved: status ? status : "",
  });
  const {
    data: products,
    isLoading,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const { api: VerifyReviewApi } = adminApproveReviewApi();

  const { mutateAsync: verifyReviewMutedAsync } = useMutation(VerifyReviewApi, {
    onSuccess: () => {
      refetch();
    },
  });

  // Function to Approve or Reject Review
  const handleApproval = async (reviewId: string) => {
    const data = {
      id: reviewId,
      isApproved: true,
    };
    confirmationModal("Are You Sure you want to approve review", "Verify", () =>
      toast.promise(
        verifyReviewMutedAsync(data),
        {
          success: "Review verified Successful",
          error: "Error verify review",
          loading: "Verifying review",
        },
        {
          id: "update-order-review",
        }
      )
    );
  };

  const { api: DeleteProductApi } = adminDeleteReviewApi();

  const { mutateAsync: removeProductFromListMutateAsync } = useMutation(
    DeleteProductApi,
    {
      onSuccess: () => {
        refetch();
      },
    }
  );

  // Function to Delete Review
  const handleDelete = async (reviewId: string) => {
    deleteModal("Review", () =>
      toast.promise(
        removeProductFromListMutateAsync(reviewId),
        {
          success: "Review removed  Successful",
          error: "Error removing Review ",
          loading: "Removing Review ",
        },
        {
          id: "remove-from-review",
        }
      )
    );
  };

  const handleFilter = (value: string, type: string) => {
    navigate(
      ROUTES.PRODUCTS.REVIEWS({
        status: type === "status" ? value : status,
        page: type === "page" ? Number(value) : 1,
      })
    );
  };

  const reviews = products?.reviews ?? [];

  const columns: AdminColumn<(typeof reviews)[number]>[] = [
    {
      key: "product",
      label: "Product",
      width: "w-52",
      render: (review) => NameCell(review.productId?.name),
    },
    {
      key: "reviewer",
      label: "Reviewer",
      width: "w-36",
      render: (review) => (
        <span className="text-xs text-gray-700">{review.reviewerName}</span>
      ),
    },
    {
      key: "review",
      label: "Review",
      render: (review) => (
        <p className="line-clamp-3 max-w-md text-[11px] leading-relaxed text-gray-600">
          {review.reviewMessage}
        </p>
      ),
    },
    {
      key: "rating",
      label: "Rating",
      width: "w-20",
      align: "center",
      render: (review) => (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
          {review.rating}{" "}
          <FiStar className="size-3 fill-amber-500 stroke-amber-500" />
        </span>
      ),
    },
    {
      key: "image",
      label: "Image",
      width: "w-20",
      render: (review) => <ImageViewer imageUrl={review.reviewImage} />,
    },
    {
      key: "date",
      label: "Date",
      width: "w-28",
      render: (review) => DateCell(review.createdAt),
    },
    {
      key: "status",
      label: "Status",
      width: "w-24",
      align: "center",
      render: (review) => (
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
            review.isApproved
              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
              : "bg-amber-50 text-amber-700 ring-amber-200"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              review.isApproved ? "bg-emerald-500" : "bg-amber-500"
            }`}
          />
          {review.isApproved ? "Approved" : "Pending"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      width: "w-24",
      align: "center",
      render: (review) =>
        review.isApproved ? (
          <Link
            to={`${CLIENT_SIDE_URL}/reviews/${review.slug}`}
            className="flex size-7 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
            target="_blank"
          >
            <BsEye />
          </Link>
        ) : (
          <RowActions
            extra={
              <button
                type="button"
                title="Approve review"
                onClick={() => handleApproval(review._id)}
                className="flex size-7 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600"
              >
                <FaCheck className="size-3" />
              </button>
            }
            onDelete={() => handleDelete(review._id)}
            deleteTitle="Delete review"
          />
        ),
    },
  ];

  return (
    <div className="flex flex-col gap-3 pb-4">
      <AdminListHeader
        title="Product Reviews"
        icon={<FiStar />}
        count={products?.totalCount ?? reviews.length}
        countLabel="reviews"
        extra={
          <CustomDropdown
            options={[
              { label: "pending", value: "pending" },
              { label: "approved", value: "approved" },
            ]}
            selectedValue={status ? status : ""}
            onSelect={(value: string) => handleFilter(value, "status")}
            width="180px"
            placeholder="Status"
          />
        }
      />

      {isLoading ? (
        <SpinnerLoader />
      ) : reviews.length ? (
        <AdminDataTable
          columns={columns}
          rows={reviews}
          rowKey={(review) => review._id}
          minWidth="min-w-[980px]"
          maxHeight="max-h-[66vh]"
        />
      ) : (
        <AdminListEmptyState
          icon={<FiStar />}
          title="No reviews found"
          message={
            status
              ? `There are no ${status} reviews right now.`
              : "Customer reviews will show up here once they are submitted."
          }
        />
      )}

      <div className="grid w-full grid-cols-12 items-center">
        <div className="col-span-2">
          {products?.totalCount ? (
            <span className="text-xs">
              Showing {(Number(page) - 1) * 20 + 1}-
              {Number(page) * 20 < products?.totalCount
                ? Number(page) * 20
                : products?.totalCount}{" "}
              out of {products?.totalCount}
            </span>
          ) : (
            ""
          )}
        </div>
        <div className="col-span-10">
          <CustomPagination
            currentPage={Number(page)}
            totalPages={
              products?.totalCount ? Math.ceil(products?.totalCount / 20) : 1
            }
            handlePageChange={(value: number) =>
              handleFilter(value.toString(), "page")
            }
          />
        </div>
      </div>
    </div>
  );
};

export default ProductReviewPageOverview;
