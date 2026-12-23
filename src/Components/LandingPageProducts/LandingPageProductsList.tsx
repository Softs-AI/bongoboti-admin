import {
  AdminListFooter,
  AdminTable,
  adminRowClass,
  AdminTableWrap,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "@/Components/ReusableComponents/AdminTable/AdminTable";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import {
  Button,
  buttonClass,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  TableSkeleton,
  Toolbar,
} from "@/Components/ui";
import { deleteModal } from "@/Components/utils/commonModal";
import { AWS_IMAGE_URL, CLIENT_SIDE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import {
  adminDeleteLandingPageApi,
  getAdminLandingPageProductListApi,
} from "@/services/adminLandingPageProductServices";
import { LandingPageProductDetails } from "@/Types/LandingPageProductsTypes";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiCopy,
  FiExternalLink,
  FiPlus,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";

const NEW_DESIGN = 8;

const imageSrc = (key?: string) =>
  !key ? "" : key.startsWith("http") ? key : `${AWS_IMAGE_URL}/${key}`;

const formatDate = (value?: string | Date) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(value))
    : "";

const LandingPageProductsList = () => {
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(useLocation().search);
  const search = searchParams.get("search") ?? "";
  const page = Number(searchParams.get("page") ?? 1) || 1;

  const [term, setTerm] = useState(search);
  useEffect(() => setTerm(search), [search]);

  const goTo = (next: { search?: string; page?: number }) => {
    const params = new URLSearchParams();
    const s = next.search ?? search;
    if (s) params.set("search", s);
    params.set("page", String(next.page ?? 1));
    navigate(`/products/landing-page?${params.toString()}`);
  };

  const { api, getKey } = getAdminLandingPageProductListApi({
    name: search,
    size: 20,
    page,
  });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const { api: deleteApi } = adminDeleteLandingPageApi();
  const { mutateAsync: deletePage } = useMutation(deleteApi, {
    onSuccess: () => refetch(),
  });

  const handleDelete = (page: LandingPageProductDetails) =>
    deleteModal("landing page", () =>
      toast.promise(
        deletePage(page.slug),
        {
          success: "Landing page deleted",
          error: "Couldn't delete the landing page",
          loading: "Deleting…",
        },
        { id: "delete-landing-page" },
      ),
    );

  const copyLink = async (slug: string) => {
    try {
      await navigator.clipboard.writeText(
        `${CLIENT_SIDE_URL}/landingpage/${slug}`,
      );
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  const pages = data?.results ?? [];
  const totalCount = data?.totalCount ?? 0;
  const newPageButton = (
    <Button
      variant="primary"
      icon={<FiPlus aria-hidden />}
      onClick={() => navigate("/add-new-landing-page")}
    >
      New landing page
    </Button>
  );

  return (
    <div className="flex flex-col md:h-full md:min-h-0">
      <PageHeader
        title="Landing pages"
        count={data ? `${totalCount.toLocaleString()} pages` : undefined}
        description="Ad destinations with a built-in order form."
        actions={newPageButton}
      />

      <Toolbar>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            goTo({ search: term.trim(), page: 1 });
          }}
          className="relative w-full sm:w-72"
        >
          <FiSearch
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-gray-400"
          />
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search title, link or SKU"
            aria-label="Search title, link or SKU"
            className={getFieldClass(false, "not-[textarea]:h-8 pr-3 pl-8")}
          />
        </form>
        {search ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => goTo({ search: "", page: 1 })}
          >
            Clear search
          </Button>
        ) : null}
      </Toolbar>

      <AdminTableWrap>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState
            message="Landing pages could not be loaded."
            onRetry={() => refetch()}
          />
        ) : pages.length ? (
          <AdminTable minWidth="min-w-[900px]">
            <thead>
              <tr>
                <th className={adminTh}>Page</th>
                <th className={adminTh}>Product</th>
                <th className={adminTh}>Design</th>
                <th className={adminThRight}>Add-ons</th>
                <th className={adminTh}>Updated</th>
                <th className={adminThRight}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pages.map((landing) => {
                const product = landing.productDetails;
                const isNew = Number(landing.selectedTheme) === NEW_DESIGN;
                const cover = landing.imageUrl || product?.mainImageUrl;
                return (
                  <tr key={landing._id} className={adminRowClass()}>
                    <td className={`${adminTd} w-[40%] max-w-0`}>
                      <div className="flex items-center gap-3">
                        <div className="size-10 shrink-0 overflow-hidden rounded-md border border-line bg-gray-50">
                          {cover ? (
                            <img
                              src={imageSrc(cover)}
                              alt=""
                              loading="lazy"
                              className="size-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <Link
                            to={ROUTES.PRODUCTS.LANDING_EDIT(landing.slug)}
                            title={landing.title}
                            className="block truncate font-medium text-gray-900 hover:underline"
                          >
                            {landing.title}
                          </Link>
                          <p className="truncate text-xs text-gray-500">
                            /landingpage/{landing.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={`${adminTd} w-[28%] max-w-0`}>
                      <p className="truncate" title={product?.name}>
                        {product?.name ?? (
                          <span className="text-red-700">Product missing</span>
                        )}
                      </p>
                      {product?.id ? (
                        <p className="text-xs text-gray-500">{product.id}</p>
                      ) : null}
                    </td>
                    <td className={`${adminTd} whitespace-nowrap`}>
                      {isNew ? "New design" : `Old design ${landing.selectedTheme ?? 1}`}
                    </td>
                    <td className={adminTdRight}>
                      {landing.relatedProducts?.length || "–"}
                    </td>
                    <td className={`${adminTd} whitespace-nowrap text-gray-500`}>
                      {formatDate(landing.updatedAt)}
                    </td>
                    <td className={adminTdRight}>
                      <div className="flex items-center justify-end gap-1">
                        <a
                          href={`${CLIENT_SIDE_URL}/landingpage/${landing.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          title="View page"
                          aria-label="View page"
                          className="flex size-8 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
                        >
                          <FiExternalLink aria-hidden className="size-4" />
                        </a>
                        <IconButton
                          label="Copy link"
                          onClick={() => copyLink(landing.slug)}
                        >
                          <FiCopy className="size-4" />
                        </IconButton>
                        <IconButton
                          label="Delete"
                          tone="danger"
                          onClick={() => handleDelete(landing)}
                        >
                          <FiTrash2 className="size-4" />
                        </IconButton>
                        <Link
                          to={ROUTES.PRODUCTS.LANDING_EDIT(landing.slug)}
                          className={buttonClass("secondary", "sm")}
                        >
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </AdminTable>
        ) : (
          <EmptyState
            title={
              search
                ? "No landing pages match your search"
                : "No landing pages yet"
            }
            message="Pick a product and let the AI write the whole page in one click."
            action={newPageButton}
          />
        )}
      </AdminTableWrap>

      {data?.totalPage && data.totalPage > 1 ? (
        <AdminListFooter
          totalCount={totalCount}
          page={page}
          pageSize={20}
          totalPages={data.totalPage}
          onPageChange={(value) => goTo({ page: value })}
        />
      ) : null}
    </div>
  );
};

export default LandingPageProductsList;
