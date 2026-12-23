"use client";
import { ROUTES } from "@/Routes";
import {
  adminApproveReviewApi,
  adminDeleteReviewApi,
  getAdminProductReviewsListApi,
} from "@/services/reviewServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { FiCheck, FiExternalLink, FiStar } from "react-icons/fi";
import {
  AdminColumn,
  AdminDataTable,
  DateCell,
  RowActions,
} from "@/Components/ReusableComponents/AdminListPage";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import {
  AdminListFooter,
  adminListPageClass,
} from "../ReusableComponents/AdminTable/AdminTable";
import { Badge, EmptyState, IconButton, PageHeader, Tabs } from "../ui";
import { confirmationModal, deleteModal } from "../utils/commonModal";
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
    isError,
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
      width: "w-64",
      render: (review) => (
        <div className="flex items-center gap-3">
          <ImageViewer
            imageUrl={review.reviewImage}
            alt={`the review by ${review.reviewerName}`}
          />
          <span className="font-medium text-gray-900">
            {review.productId?.name}
          </span>
        </div>
      ),
    },
    {
      key: "review",
      label: "Review",
      render: (review) => (
        <div className="max-w-xl">
          <p className="flex items-center gap-2">
            <span className="font-medium text-gray-900">
              {review.reviewerName}
            </span>
            <span
              className="inline-flex items-center gap-1 text-xs text-gray-700 tabular-nums"
              title={`${review.rating} out of 5`}
            >
              <FiStar
                aria-hidden
                className="size-3 fill-amber-500 stroke-amber-500"
              />
              {review.rating}
            </span>
          </p>
          <p
            className="mt-0.5 line-clamp-3 text-gray-700"
            title={review.reviewMessage}
          >
            {review.reviewMessage}
          </p>
        </div>
      ),
    },
    {
      key: "date",
      label: "Date",
      width: "w-32",
      render: (review) => DateCell(review.createdAt),
    },
    {
      key: "status",
      label: "Status",
      width: "w-28",
      render: (review) => (
        <Badge tone={review.isApproved ? "success" : "warning"} dot>
          {review.isApproved ? "Approved" : "Pending"}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      width: "w-24",
      align: "right",
      render: (review) =>
        review.isApproved ? (
          <Link
            to={`${CLIENT_SIDE_URL}/reviews/${review.slug}`}
            title="View on site"
            aria-label="View review on site"
            className="ml-auto flex size-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-900"
            target="_blank"
          >
            <FiExternalLink aria-hidden className="size-4" />
          </Link>
        ) : (
          <RowActions
            extra={
              <IconButton
                label="Approve review"
                onClick={() => handleApproval(review._id)}
              >
                <FiCheck className="size-4" />
              </IconButton>
            }
            onDelete={() => handleDelete(review._id)}
            deleteTitle="Delete review"
          />
        ),
    },
  ];

  return (
    <div className={`${adminListPageClass} max-lg:h-auto`}>
      <PageHeader title="Reviews" count={products?.totalCount} />

      <Tabs
        label="Status"
        className="mb-3"
        value={status}
        options={[
          { value: "", label: "All" },
          { value: "pending", label: "Pending" },
          { value: "approved", label: "Approved" },
        ]}
        onChange={(value: string) => handleFilter(value, "status")}
      />

      <AdminDataTable
        columns={columns}
        rows={reviews}
        rowKey={(review) => review._id}
        minWidth="min-w-[820px]"
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
        empty={
          <div className="rounded-lg border border-line bg-surface">
            <EmptyState
              icon={<FiStar />}
              title="No reviews found"
              message={
                status
                  ? `There are no ${status} reviews right now.`
                  : "Customer reviews appear here once they are submitted."
              }
            />
          </div>
        }
      />

      <AdminListFooter
        totalCount={products?.totalCount ?? 0}
        page={Number(page)}
        pageSize={20}
        totalPages={
          products?.totalCount ? Math.ceil(products?.totalCount / 20) : 1
        }
        onPageChange={(value: number) => handleFilter(value.toString(), "page")}
        emptyLabel="No reviews"
      />
    </div>
  );
};

export default ProductReviewPageOverview;
