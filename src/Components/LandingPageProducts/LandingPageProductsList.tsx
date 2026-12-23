import RowActionMenu from "@/Components/ReusableComponents/RowActionMenu/RowActionMenu";
import {
  Button,
  CellMain,
  Column,
  DataTable,
  EmptyCell,
  EmptyState,
  FilterBar,
  PageHeader,
} from "@/Components/ui";
import { deleteModal } from "@/Components/utils/commonModal";
import { CLIENT_SIDE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import {
  adminDeleteLandingPageApi,
  getAdminLandingPageProductListApi,
} from "@/services/adminLandingPageProductServices";
import { LandingPageProductDetails } from "@/Types/LandingPageProductsTypes";
import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FiCopy,
  FiEdit2,
  FiExternalLink,
  FiPlus,
  FiTrash2,
} from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";

const NEW_DESIGN = 8;
const PAGE_SIZE = 20;

const publicUrl = (slug: string) => `${CLIENT_SIDE_URL}/landingpage/${slug}`;

const formatDate = (value?: string | Date) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(value))
    : "";

const copyLink = async (slug: string) => {
  try {
    await navigator.clipboard.writeText(publicUrl(slug));
    toast.success("Link copied");
  } catch {
    toast.error("Couldn't copy the link");
  }
};

const LandingPageProductsList = () => {
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(useLocation().search);
  const search = searchParams.get("search") ?? "";
  const page = Number(searchParams.get("page") ?? 1) || 1;

  const goTo = (next: { search?: string; page?: number }) => {
    const params = new URLSearchParams();
    const term = next.search ?? search;
    if (term) params.set("search", term);
    params.set("page", String(next.page ?? 1));
    navigate(`/products/landing-page?${params.toString()}`);
  };

  const { api, getKey } = getAdminLandingPageProductListApi({
    name: search,
    size: PAGE_SIZE,
    page,
  });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const { api: deleteApi } = adminDeleteLandingPageApi();
  const { mutateAsync: deletePage } = useMutation(deleteApi, {
    onSuccess: () => refetch(),
  });

  const handleDelete = (landing: LandingPageProductDetails) =>
    deleteModal("landing page", () =>
      toast.promise(
        deletePage(landing.slug),
        {
          success: "Landing page deleted",
          error: "Couldn't delete the landing page",
          loading: "Deleting…",
        },
        { id: "delete-landing-page" },
      ),
    );

  const addPage = () => navigate("/add-new-landing-page");

  const columns: Column<LandingPageProductDetails>[] = [
    {
      key: "page",
      header: "Page",
      cell: (landing) => (
        <CellMain
          title={landing.title}
          meta={`/landingpage/${landing.slug}`}
          image={landing.imageUrl || landing.productDetails?.mainImageUrl || null}
          to={ROUTES.PRODUCTS.LANDING_EDIT(landing.slug)}
        />
      ),
    },
    {
      key: "product",
      header: "Product",
      cell: ({ productDetails: product }) =>
        product?.name ? (
          <div className="max-w-64">
            <p className="truncate" title={product.name}>
              {product.name}
            </p>
            {product.id ? (
              <p className="text-xs text-gray-500">{product.id}</p>
            ) : null}
          </div>
        ) : (
          <span className="text-red-700">Product missing</span>
        ),
    },
    {
      key: "design",
      header: "Design",
      width: 128,
      cell: (landing) =>
        Number(landing.selectedTheme) === NEW_DESIGN
          ? "New design"
          : `Old design ${landing.selectedTheme ?? 1}`,
    },
    {
      key: "addOns",
      header: "Add-ons",
      width: 96,
      align: "right",
      cell: (landing) => landing.relatedProducts?.length || <EmptyCell />,
    },
    {
      key: "updated",
      header: "Updated",
      width: 128,
      cell: (landing) => (
        <span className="whitespace-nowrap tabular-nums">
          {formatDate(landing.updatedAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      sticky: "right",
      width: 56,
      cell: (landing) => (
        <RowActionMenu
          label={`Actions for ${landing.title}`}
          groups={[
            [
              {
                key: "edit",
                label: "Edit page",
                icon: <FiEdit2 />,
                to: ROUTES.PRODUCTS.LANDING_EDIT(landing.slug),
              },
              {
                key: "view",
                label: "View page",
                icon: <FiExternalLink />,
                to: publicUrl(landing.slug),
                newTab: true,
              },
              {
                key: "copy",
                label: "Copy link",
                icon: <FiCopy />,
                onClick: () => copyLink(landing.slug),
              },
            ],
            [
              {
                key: "delete",
                label: "Delete page",
                icon: <FiTrash2 />,
                danger: true,
                onClick: () => handleDelete(landing),
              },
            ],
          ]}
        />
      ),
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader
        title="Landing pages"
        count={data ? (data.totalCount ?? 0) : undefined}
        description="Ad destinations with a built-in order form."
        actions={
          <Button variant="primary" icon={<FiPlus />} onClick={addPage}>
            New landing page
          </Button>
        }
      />
      <FilterBar
        search={{
          value: search,
          onSubmit: (value) => goTo({ search: value, page: 1 }),
          placeholder: "Search title, link or SKU",
        }}
      />
      <DataTable
        fill
        label="Landing pages"
        rows={data?.results ?? []}
        rowKey={(landing) => landing._id}
        columns={columns}
        minWidth={900}
        loading={isLoading}
        error={isError ? "Landing pages could not be loaded." : undefined}
        onRetry={refetch}
        pagination={
          data?.totalPage && data.totalPage > 1
            ? {
                page,
                pageSize: PAGE_SIZE,
                total: data.totalCount ?? 0,
                totalPages: data.totalPage,
                onPageChange: (value) => goTo({ page: value }),
              }
            : undefined
        }
        empty={
          search ? (
            <EmptyState
              title={`No landing pages match “${search}”`}
              message="Check the spelling or search by SKU."
              action={
                <Button size="sm" onClick={() => goTo({ search: "", page: 1 })}>
                  Clear search
                </Button>
              }
            />
          ) : (
            <EmptyState
              title="No landing pages yet"
              message="Pick a product and let the AI write the whole page in one click."
              action={
                <Button size="sm" onClick={addPage}>
                  New landing page
                </Button>
              }
            />
          )
        }
      />
    </div>
  );
};

export default LandingPageProductsList;
