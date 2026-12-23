import { useMediaQuery } from "@/Layouts/useMediaQuery";
import { ROUTES } from "@/Routes";
import {
  adminApproveReviewApi,
  adminDeleteReviewApi,
  SingleReview,
  getAdminProductReviewsListApi,
} from "@/services/reviewServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { FiCheck, FiExternalLink, FiStar, FiTrash2 } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import {
  Badge,
  Button,
  Column,
  DataTable,
  EmptyState,
  PageHeader,
  Tabs,
  formatDay,
} from "../ui";
import { confirmationModal, deleteModal } from "../utils/commonModal";
import { CLIENT_SIDE_URL } from "@/environment/environment";

const PAGE_SIZE = 20;


const ReviewImage = ({ review }: { review: SingleReview }) => (
  <ImageViewer
    imageUrl={review.reviewImage}
    alt={`the review by ${review.reviewerName}`}
  />
);

const ReviewText = ({ review }: { review: SingleReview }) => (
    <div className="max-w-xl">
      <p className="flex items-center gap-2">
        <span className="truncate font-medium text-gray-900">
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
        className="mt-0.5 line-clamp-3 break-words"
        title={review.reviewMessage}
      >
        {review.reviewMessage}
      </p>
    </div>
);

const ReviewStatus = ({ review }: { review: SingleReview }) => (
  <Badge tone={review.isApproved ? "success" : "warning"} dot>
    {review.isApproved ? "Approved" : "Pending"}
  </Badge>
);

const ProductReviewPageOverview = () => {
  const navigate = useNavigate();
  const isCompact = useMediaQuery("(max-width: 63.99rem)");
  const searchParams = new URLSearchParams(useLocation().search);
  const status = searchParams.get("status") ?? "";
  const page = Number(searchParams.get("page")) || 1;
  const { api, getKey } = getAdminProductReviewsListApi({
    page,
    isApproved: status ? status : "",
  });
  const {
    data: products,
    isLoading,
    isError,
    isFetching,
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
    confirmationModal("Approve this review?", "Verify", () =>
      toast.promise(
        verifyReviewMutedAsync(data),
        {
          success: "Review approved",
          error: "The review could not be approved",
          loading: "Approving review",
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
          success: "Review deleted",
          error: "The review could not be deleted",
          loading: "Deleting review",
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

  const actionColumn: Column<SingleReview> = {
      key: "actions",
      header: "",
      align: "right",
      sticky: "right",
      cell: (review) => (
        <div className="flex items-center justify-end gap-1">
          {review.isApproved ? null : (
            <Button
              size="sm"
              className="max-sm:hidden"
              icon={<FiCheck aria-hidden />}
              onClick={() => handleApproval(review._id)}
            >
              Approve
            </Button>
          )}
          <RowActionMenu
            label="Review actions"
            groups={[
              [
                {
                  key: "approve",
                  label: "Approve review",
                  icon: <FiCheck />,
                  hidden: review.isApproved,
                  onClick: () => handleApproval(review._id),
                },
                {
                  key: "view",
                  label: "View on site",
                  icon: <FiExternalLink />,
                  to: `${CLIENT_SIDE_URL}/reviews/${review.slug}`,
                  newTab: true,
                  hidden: !review.isApproved,
                },
                {
                  key: "delete",
                  label: "Delete review",
                  icon: <FiTrash2 />,
                  danger: true,
                  hidden: review.isApproved,
                  onClick: () => handleDelete(review._id),
                },
              ],
            ]}
          />
        </div>
      ),
    };

  const phoneColumns: Column<SingleReview>[] = [
    {
      key: "review",
      header: "Review",
      // Takes the row's width and wraps inside it.
      className: "w-full max-w-0",
      cell: (review) => (
        <div className="flex items-start gap-3 py-1">
          <ReviewImage review={review} />
          <div className="min-w-0 flex-1">
            <ReviewText review={review} />
            <p className="mt-1 truncate text-xs text-gray-500">
              {review.productId?.name ?? "Deleted product"}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-gray-500">
              <ReviewStatus review={review} />
              {formatDay(review.createdAt)}
            </div>
          </div>
        </div>
      ),
    },
    actionColumn,
  ];

  const wideColumns: Column<SingleReview>[] = [
    {
      key: "product",
      header: "Product",
      width: 240,
      cell: (review) => (
        <div className="flex items-center gap-3">
          <ReviewImage review={review} />
          <span
            title={review.productId?.name}
            className="line-clamp-2 font-medium text-gray-900"
          >
            {review.productId?.name ?? "Deleted product"}
          </span>
        </div>
      ),
    },
    {
      key: "review",
      header: "Review",
      cell: (review) => (
        <div className="min-w-56 py-1">
          <ReviewText review={review} />
        </div>
      ),
    },
    {
      key: "date",
      header: "Date",
      cell: (review) => (
        <span className="whitespace-nowrap tabular-nums">
          {formatDay(review.createdAt)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (review) => <ReviewStatus review={review} />,
    },
    actionColumn,
  ];

  return (
    <div className="flex h-full min-h-0 flex-col max-sm:h-auto">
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

      <DataTable
        fill
        label="Reviews"
        rows={products?.reviews ?? []}
        rowKey={(review) => review._id}
        columns={isCompact ? phoneColumns : wideColumns}
        minWidth={isCompact ? undefined : 780}
        loading={isLoading}
        fetching={isFetching}
        error={isError ? "Reviews could not be loaded." : undefined}
        onRetry={() => refetch()}
        empty={
          <EmptyState
            icon={<FiStar />}
            title="No reviews found"
            message={
              status
                ? `There are no ${status} reviews right now.`
                : "Customer reviews appear here once they are submitted."
            }
          />
        }
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: products?.totalCount ?? 0,
          onPageChange: (value) => handleFilter(String(value), "page"),
        }}
      />
    </div>
  );
};

export default ProductReviewPageOverview;
