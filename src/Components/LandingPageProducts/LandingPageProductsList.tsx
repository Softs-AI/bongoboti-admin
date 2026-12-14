import ProductsListSkeleton from "@/Components/ReusableComponents/Loaders/ProductListSkeleton";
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
  FiEdit2,
  FiExternalLink,
  FiFileText,
  FiPackage,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiZap,
} from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";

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
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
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

  return (
    <div className="flex flex-col gap-3 pb-8">
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white/95 p-3 shadow-sm backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#8a1538]/10 text-lg text-[#8a1538]">
            <FiFileText />
          </span>
          <div>
            <h1 className="text-base font-bold text-gray-900 md:text-lg">
              Landing pages
            </h1>
            <p className="text-[11px] text-gray-500">
              {data?.totalCount ?? 0} pages · ad destinations with a built-in
              order form
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              goTo({ search: term.trim(), page: 1 });
            }}
            className="relative"
          >
            <FiSearch className="pointer-events-none absolute left-3 top-2.5 size-4 text-gray-400" />
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search title, link or SKU"
              className="w-60 rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20"
            />
          </form>
          <button
            type="button"
            onClick={() => navigate("/add-new-landing-page")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#8a1538] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            <FiPlus /> New landing page
          </button>
        </div>
      </div>

      {isLoading ? (
        <ProductsListSkeleton />
      ) : pages.length ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {pages.map((landing) => {
            const product = landing.productDetails;
            const isNew = Number(landing.selectedTheme) === NEW_DESIGN;
            const cover = landing.imageUrl || product?.mainImageUrl;
            return (
              <article
                key={landing._id}
                className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="flex gap-3 p-3">
                  <div className="size-20 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                    {cover ? (
                      <img
                        src={imageSrc(cover)}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                          isNew
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                            : "bg-gray-100 text-gray-600 ring-gray-200"
                        }`}
                      >
                        {isNew ? <FiZap className="size-2.5" /> : null}
                        {isNew
                          ? "New design"
                          : `Old design ${landing.selectedTheme ?? 1}`}
                      </span>
                      {landing.relatedProducts?.length ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-inset ring-sky-200">
                          <FiPackage className="size-2.5" />+
                          {landing.relatedProducts.length} add-on
                          {landing.relatedProducts.length === 1 ? "" : "s"}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-1 line-clamp-2 text-sm font-bold text-gray-900">
                      {landing.title}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-gray-500">
                      {product?.name ?? "Product missing"}
                      {product?.id ? ` · ${product.id}` : ""}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[10px] text-gray-400">
                      /landingpage/{landing.slug}
                    </p>
                  </div>
                </div>
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-gray-100 bg-gray-50/60 px-3 py-2">
                  <span className="text-[10px] text-gray-400">
                    Updated {formatDate(landing.updatedAt)}
                  </span>
                  <div className="flex items-center gap-1">
                    <a
                      href={`${CLIENT_SIDE_URL}/landingpage/${landing.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      title="View page"
                      className="flex size-7 items-center justify-center rounded-lg text-gray-500 transition hover:bg-white hover:text-[#8a1538]"
                    >
                      <FiExternalLink className="size-3.5" />
                    </a>
                    <button
                      type="button"
                      title="Copy link"
                      onClick={() => copyLink(landing.slug)}
                      className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition hover:bg-white hover:text-[#8a1538]"
                    >
                      <FiCopy className="size-3.5" />
                    </button>
                    <Link
                      to={ROUTES.PRODUCTS.LANDING_EDIT(landing.slug)}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-gray-700 transition hover:border-[#8a1538]/40 hover:text-[#8a1538]"
                    >
                      <FiEdit2 className="size-3" /> Edit
                    </Link>
                    <button
                      type="button"
                      title="Delete"
                      onClick={() => handleDelete(landing)}
                      className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <FiTrash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
            <FiFileText />
          </span>
          <p className="text-sm font-semibold text-gray-700">
            {search ? "No landing pages match your search" : "No landing pages yet"}
          </p>
          <p className="max-w-xs text-xs text-gray-500">
            Pick a product and let the AI write the whole page in one click.
          </p>
          <button
            type="button"
            onClick={() => navigate("/add-new-landing-page")}
            className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#8a1538] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
          >
            <FiPlus /> New landing page
          </button>
        </div>
      )}

      {data?.totalPage && data.totalPage > 1 ? (
        <CustomPagination
          currentPage={page}
          totalPages={data.totalPage}
          handlePageChange={(value: number) => goTo({ page: value })}
        />
      ) : null}
    </div>
  );
};

export default LandingPageProductsList;
