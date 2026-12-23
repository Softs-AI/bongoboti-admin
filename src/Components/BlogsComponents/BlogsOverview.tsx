import { ROUTES } from "@/Routes";
import { AWS_IMAGE_URL, CLIENT_SIDE_URL } from "@/environment/environment";
import {
  getAdminCategoryListApi,
  SingleCategory,
} from "@/services/adminBannerBrandAndXategoryServices";
import {
  adminDeleteBlogApi,
  blogCategoryName,
  blogPublicState,
  getAdminBlogAuthorsApi,
  getAdminBlogsListApi,
  type BlogListTab,
  type SingleBlog,
} from "@/services/adminBlogServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiEdit2,
  FiExternalLink,
  FiFileText,
  FiPlus,
  FiSearch,
  FiStar,
  FiTrash2,
  FiUsers,
} from "react-icons/fi";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  adminTableClass,
  adminTableWrapClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "../ReusableComponents/AdminTable/AdminTable";
import { SelectField } from "../ReusableComponents/FilterControls/FilterControls";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  StatStrip,
  TableSkeleton,
  Tabs,
  Toolbar,
  buttonClass,
  type Tone,
} from "../ui";
import { deleteModal } from "../utils/commonModal";

const PAGE_SIZE = 15;

const TABS: { key: BlogListTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "published", label: "Published" },
  { key: "scheduled", label: "Scheduled" },
  { key: "draft", label: "Drafts" },
  { key: "featured", label: "Featured" },
];

const STATUS_TONE: Record<string, Tone> = {
  published: "success",
  scheduled: "info",
  draft: "neutral",
};

const iconLinkClass =
  "inline-flex size-8 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900";

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit" });
const imgSrc = (key?: string) =>
  key ? (/^https?:\/\//.test(key) ? key : `${AWS_IMAGE_URL}/${key}`) : "";
const siteUrl = CLIENT_SIDE_URL ?? "https://bongoboti.com";

function StatusCell({ blog }: { blog: SingleBlog }) {
  const state = blogPublicState(blog);
  return (
    <div>
      <Badge dot tone={STATUS_TONE[state]} className="capitalize">
        {state}
      </Badge>
      {state !== "draft" && blog.publishedAt ? (
        <p className="mt-1 text-xs whitespace-nowrap text-gray-500 tabular-nums">
          {dateFmt.format(new Date(blog.publishedAt))}
          {state === "scheduled" ? <>, {timeFmt.format(new Date(blog.publishedAt))}</> : null}
        </p>
      ) : (
        <p className="mt-1 text-xs whitespace-nowrap text-gray-500 tabular-nums">
          Edited {dateFmt.format(new Date(blog.updatedAt))}
        </p>
      )}
    </div>
  );
}

const BlogsOverview = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const status = (params.get("status") as BlogListTab) || "all";
  const search = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const author = params.get("author") ?? "";

  const [searchDraft, setSearchDraft] = useState(search);
  useEffect(() => setSearchDraft(search), [search]);

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    if (!("page" in patch)) next.delete("page");
    setParams(next);
  };

  // Debounced search into the URL.
  useEffect(() => {
    if (searchDraft === search) return;
    const timer = setTimeout(() => update({ q: searchDraft.trim() }), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchDraft]);

  const { api, getKey } = getAdminBlogsListApi({
    page,
    size: PAGE_SIZE,
    status,
    search,
    category,
    author,
  });
  const { data, isLoading, isError, isFetching, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });

  const { api: categoriesApi, getKey: categoriesKey } = getAdminCategoryListApi({
    categoryType: "blog",
  });
  const { data: categories } = useQuery(categoriesKey(), categoriesApi, {
    refetchOnWindowFocus: false,
  });
  const { api: authorsApi, getKey: authorsKey } = getAdminBlogAuthorsApi();
  const { data: authors = [] } = useQuery(authorsKey(), authorsApi, {
    refetchOnWindowFocus: false,
  });

  const { api: deleteApi } = adminDeleteBlogApi();
  const { mutateAsync: deleteBlog } = useMutation(deleteApi, { onSuccess: () => refetch() });
  const handleDelete = (blog: SingleBlog) =>
    deleteModal("Blogs", () =>
      toast.promise(
        deleteBlog(blog.id),
        { loading: "Deleting post…", success: "Post deleted", error: "Could not delete the post" },
        { id: "delete-blog" },
      ),
    );

  const counts = data?.counts;
  const posts = data?.results ?? [];
  const total = data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(search || category || author);
  const clearFilters = () => {
    setSearchDraft("");
    setParams(status === "all" ? {} : { status });
  };
  const incompleteAuthors = authors.filter((a) => a.postCount > 0 && !a.profileComplete).length;

  return (
    <div>
      <PageHeader
        title="Blog posts"
        description="Write, schedule and track articles on bongoboti.com/blogs."
        actions={
          <>
            <Link to={ROUTES.BLOGS.AUTHORS} className={buttonClass("secondary", "md")}>
              <FiUsers aria-hidden /> Authors
              {incompleteAuthors ? (
                <Badge tone="warning">{incompleteAuthors} incomplete</Badge>
              ) : null}
            </Link>
            <Link to={ROUTES.BLOGS.ADD_NEW} className={buttonClass("primary", "md")}>
              <FiPlus aria-hidden /> New post
            </Link>
          </>
        }
      />

      <div className="mb-4">
        <StatStrip
          items={[
            { key: "Published", label: "Published", value: counts?.published ?? 0 },
            { key: "Scheduled", label: "Scheduled", value: counts?.scheduled ?? 0 },
            { key: "Drafts", label: "Drafts", value: counts?.draft ?? 0 },
            { key: "Total views", label: "Total views", value: (counts?.views ?? 0).toLocaleString() },
          ]}
        />
      </div>

      <Tabs
        label="Post status"
        value={status}
        options={TABS.map((tab) => ({
          value: tab.key,
          label: tab.label,
          count: counts ? counts[tab.key] : undefined,
        }))}
        onChange={(key) => update({ status: key === "all" ? "" : key })}
        className="mb-3"
      />

      <Toolbar>
        <div className="relative w-full sm:w-64">
          <FiSearch
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            aria-label="Search posts"
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            placeholder="Search title, URL, tag, ID"
            className="h-8 w-full rounded-md border border-gray-300 bg-white pr-2 pl-8 text-sm transition-colors outline-none placeholder:text-gray-400 hover:border-gray-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15"
          />
        </div>
        <SelectField
          value={category}
          allLabel="All categories"
          options={(categories?.results ?? []).map((c: SingleCategory) => ({
            value: c._id,
            label: c.name,
          }))}
          onChange={(value) => update({ category: value })}
          className="w-40"
        />
        <SelectField
          value={author}
          allLabel="All authors"
          options={authors
            .filter((a) => a.postCount > 0)
            .map((a) => ({ value: a._id, label: a.name }))}
          onChange={(value) => update({ author: value })}
          className="w-40"
        />
        {filtered ? (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        ) : null}
      </Toolbar>

      {isLoading ? (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          <TableSkeleton rows={8} />
        </div>
      ) : isError ? (
        <ErrorState message="Could not load the posts." onRetry={refetch} />
      ) : posts.length ? (
        <div className={`${adminTableWrapClass} transition-opacity ${isFetching ? "opacity-60" : ""}`}>
          <table className={`${adminTableClass} min-w-[860px]`}>
            <thead>
              <tr>
                <th className={adminTh}>Post</th>
                <th className={adminTh}>Author</th>
                <th className={adminTh}>Status</th>
                <th className={adminThRight}>Read</th>
                <th className={adminThRight}>Views</th>
                <th className={adminThRight}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((blog) => {
                const categoryName = blogCategoryName(blog.category);
                return (
                  <tr key={blog._id} className="transition-colors hover:bg-gray-50">
                    <td className={adminTd}>
                      <div className="flex max-w-xl min-w-72 items-center gap-3">
                        {blog.image ? (
                          <img
                            src={imgSrc(blog.image)}
                            alt=""
                            loading="lazy"
                            className="h-11 w-18 shrink-0 rounded-md border border-line object-cover"
                          />
                        ) : (
                          <span className="h-11 w-18 shrink-0 rounded-md bg-gray-100" />
                        )}
                        <div className="min-w-0">
                          <Link
                            to={ROUTES.BLOGS.EDIT(blog.id)}
                            className="line-clamp-2 leading-snug font-medium text-gray-900 hover:text-brand-600"
                          >
                            {blog.isFeatured ? (
                              <FiStar
                                className="-mt-0.5 mr-1 inline size-3.5 fill-amber-400 text-amber-500"
                                aria-label="Featured"
                              />
                            ) : null}
                            {blog.title}
                          </Link>
                          <p className="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-gray-500">
                            {categoryName ? (
                              <span className="shrink-0 text-gray-700">{categoryName}</span>
                            ) : (
                              <span className="shrink-0 text-red-600">No category</span>
                            )}
                            <span className="truncate" title={`/${blog.slug}`}>
                              /{blog.slug}
                            </span>
                            {blog.noIndex ? <Badge>Noindex</Badge> : null}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={adminTd}>
                      {blog.authorDetails ? (
                        <div className="flex items-center gap-2">
                          {blog.authorDetails.profilePicture ? (
                            <img
                              src={imgSrc(blog.authorDetails.profilePicture)}
                              alt=""
                              className="size-6 rounded-full object-cover"
                            />
                          ) : (
                            <span
                              aria-hidden
                              className="flex size-6 items-center justify-center rounded-full bg-brand-100 text-xs font-medium text-brand-700"
                            >
                              {blog.authorDetails.name?.[0]?.toUpperCase()}
                            </span>
                          )}
                          <span className="max-w-32 truncate" title={blog.authorDetails.name}>
                            {blog.authorDetails.name}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className={adminTd}>
                      <StatusCell blog={blog} />
                    </td>
                    <td className={adminTdRight}>
                      {blog.readingTime ? `${blog.readingTime} min` : "—"}
                    </td>
                    <td className={adminTdRight}>{(blog.views ?? 0).toLocaleString()}</td>
                    <td className={adminTdRight}>
                      <div className="flex items-center justify-end">
                        {blogPublicState(blog) === "published" ? (
                          <a
                            href={`${siteUrl}/blogs/${blog.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            title="View on site"
                            aria-label={`View ${blog.title} on site`}
                            className={iconLinkClass}
                          >
                            <FiExternalLink aria-hidden className="size-3.5" />
                          </a>
                        ) : null}
                        <Link
                          to={ROUTES.BLOGS.EDIT(blog.id)}
                          title="Edit"
                          aria-label={`Edit ${blog.title}`}
                          className={iconLinkClass}
                        >
                          <FiEdit2 aria-hidden className="size-3.5" />
                        </Link>
                        <IconButton label="Delete" tone="danger" onClick={() => handleDelete(blog)}>
                          <FiTrash2 className="size-3.5" />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-lg border border-line bg-surface">
          <EmptyState
            icon={<FiFileText />}
            title={
              filtered
                ? "No posts match these filters"
                : status === "all"
                  ? "No posts yet"
                  : `No ${status} posts`
            }
            action={
              filtered ? (
                <Button onClick={clearFilters}>Clear filters</Button>
              ) : (
                <Link to={ROUTES.BLOGS.ADD_NEW} className={buttonClass("secondary", "md")}>
                  Write a new post
                </Link>
              )
            }
          />
        </div>
      )}

      {total > 0 ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-gray-500 tabular-nums">
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
          </p>
          {totalPages > 1 ? (
            <CustomPagination
              className="justify-end"
              currentPage={page}
              totalPages={totalPages}
              handlePageChange={(value: number) => {
                const next = new URLSearchParams(params);
                next.set("page", String(value));
                navigate(`${ROUTES.BLOGS.HOME}?${next.toString()}`);
              }}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default BlogsOverview;
