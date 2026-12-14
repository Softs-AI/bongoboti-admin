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
  FiClock,
  FiEdit2,
  FiExternalLink,
  FiEye,
  FiFileText,
  FiLoader,
  FiPlus,
  FiSearch,
  FiStar,
  FiTrash2,
  FiUsers,
} from "react-icons/fi";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import { deleteModal } from "../utils/commonModal";

const PAGE_SIZE = 15;

const TABS: { key: BlogListTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "published", label: "Published" },
  { key: "scheduled", label: "Scheduled" },
  { key: "draft", label: "Drafts" },
  { key: "featured", label: "Featured" },
];

const STATUS_STYLE = {
  published: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  scheduled: "bg-violet-50 text-violet-700 ring-violet-200",
  draft: "bg-gray-100 text-gray-600 ring-gray-200",
};

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit" });
const imgSrc = (key?: string) =>
  key ? (/^https?:\/\//.test(key) ? key : `${AWS_IMAGE_URL}/${key}`) : "";
const siteUrl = CLIENT_SIDE_URL ?? "https://bongoboti.com";

function StatusCell({ blog }: { blog: SingleBlog }) {
  const state = blogPublicState(blog);
  return (
    <div>
      <span
        className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ring-1 ${STATUS_STYLE[state]}`}
      >
        {state}
      </span>
      {state !== "draft" && blog.publishedAt ? (
        <p className="mt-1 text-[11px] leading-tight text-gray-500">
          {dateFmt.format(new Date(blog.publishedAt))}
          {state === "scheduled" ? <> · {timeFmt.format(new Date(blog.publishedAt))}</> : null}
        </p>
      ) : (
        <p className="mt-1 text-[11px] leading-tight text-gray-400">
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
  const { data, isLoading, isFetching, refetch } = useQuery(getKey(), api, {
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
  const incompleteAuthors = authors.filter((a) => a.postCount > 0 && !a.profileComplete).length;

  const stats = [
    { label: "Published", value: counts?.published ?? 0, icon: <FiFileText className="h-4 w-4" /> },
    { label: "Scheduled", value: counts?.scheduled ?? 0, icon: <FiClock className="h-4 w-4" /> },
    { label: "Drafts", value: counts?.draft ?? 0, icon: <FiEdit2 className="h-4 w-4" /> },
    { label: "Total views", value: (counts?.views ?? 0).toLocaleString(), icon: <FiEye className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl pb-10">
      {/* header */}
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 md:text-2xl">Blog posts</h1>
          <p className="mt-1 text-sm text-gray-600">Write, schedule and track articles on bongoboti.com/blogs.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={ROUTES.BLOGS.AUTHORS}
            className="relative inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <FiUsers className="h-4 w-4" /> Authors
            {incompleteAuthors ? (
              <span
                title={`${incompleteAuthors} author profile(s) incomplete`}
                className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-amber-500 px-1 text-[11px] font-bold text-white"
              >
                {incompleteAuthors}
              </span>
            ) : null}
          </Link>
          <Link
            to={ROUTES.BLOGS.ADD_NEW}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
          >
            <FiPlus className="h-4 w-4" /> New post
          </Link>
        </div>
      </header>

      {/* stats */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
              {stat.icon}
            </span>
            <div>
              <p className="text-lg font-bold leading-tight text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* tabs + filters */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-3 lg:flex-row lg:items-center lg:justify-between">
          <nav className="flex gap-1 overflow-x-auto" aria-label="Post status">
            {TABS.map((tab) => {
              const active = status === tab.key;
              const count = counts ? counts[tab.key] : undefined;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => update({ status: tab.key === "all" ? "" : tab.key })}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                    active ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {tab.label}
                  {count !== undefined ? (
                    <span
                      className={`rounded-full px-1.5 text-[11px] ${
                        active ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <FiSearch className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                placeholder="Search title, URL, tag, ID"
                className="w-full rounded-lg border border-gray-300 py-1.5 pl-8 pr-3 text-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 sm:w-56"
              />
            </div>
            <select
              value={category}
              onChange={(e) => update({ category: e.target.value })}
              className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All categories</option>
              {categories?.results?.map((c: SingleCategory) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={author}
              onChange={(e) => update({ author: e.target.value })}
              className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All authors</option>
              {authors
                .filter((a) => a.postCount > 0)
                .map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.name}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* list */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-gray-500">
            <FiLoader className="mr-2 h-5 w-5 animate-spin" /> Loading posts…
          </div>
        ) : posts.length ? (
          <div className={`overflow-x-auto transition-opacity ${isFetching ? "opacity-60" : ""}`}>
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-gray-100 bg-gray-50/70 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-2.5">Post</th>
                  <th className="px-3 py-2.5">Author</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Read</th>
                  <th className="px-3 py-2.5 text-right">Views</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {posts.map((blog) => {
                  const state = blogPublicState(blog);
                  const categoryName = blogCategoryName(blog.category);
                  return (
                    <tr key={blog._id} className="group hover:bg-gray-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {blog.image ? (
                            <img
                              src={imgSrc(blog.image)}
                              alt=""
                              className="h-12 w-[4.5rem] shrink-0 rounded-md border border-gray-200 object-cover"
                            />
                          ) : (
                            <span className="h-12 w-[4.5rem] shrink-0 rounded-md bg-gray-100" />
                          )}
                          <div className="min-w-0">
                            <Link
                              to={ROUTES.BLOGS.EDIT(blog.id)}
                              className="line-clamp-2 font-semibold leading-snug text-gray-900 hover:text-blue-700"
                            >
                              {blog.isFeatured ? (
                                <FiStar
                                  className="-mt-0.5 mr-1 inline h-3.5 w-3.5 fill-amber-400 text-amber-400"
                                  aria-label="Featured"
                                />
                              ) : null}
                              {blog.title}
                            </Link>
                            <p className="mt-0.5 truncate text-xs text-gray-500">
                              {categoryName ? (
                                <span className="font-medium text-[#6b1030]">{categoryName}</span>
                              ) : (
                                <span className="text-rose-500">No category</span>
                              )}
                              <span className="text-gray-300"> · </span>/{blog.slug}
                              {blog.noIndex ? (
                                <span className="ml-1.5 rounded bg-gray-100 px-1 text-[10px] font-semibold text-gray-500">
                                  NOINDEX
                                </span>
                              ) : null}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        {blog.authorDetails ? (
                          <div className="flex items-center gap-2">
                            {blog.authorDetails.profilePicture ? (
                              <img
                                src={imgSrc(blog.authorDetails.profilePicture)}
                                alt=""
                                className="h-7 w-7 rounded-full object-cover"
                              />
                            ) : (
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e6c4cc] text-[11px] font-bold text-[#6b1030]">
                                {blog.authorDetails.name?.[0]?.toUpperCase()}
                              </span>
                            )}
                            <span className="max-w-[8rem] truncate text-xs text-gray-700">
                              {blog.authorDetails.name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <StatusCell blog={blog} />
                      </td>
                      <td className="px-3 py-3 text-right text-xs text-gray-600">
                        {blog.readingTime ? `${blog.readingTime} min` : "—"}
                      </td>
                      <td className="px-3 py-3 text-right text-xs font-medium text-gray-700">
                        {(blog.views ?? 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {state === "published" ? (
                            <a
                              href={`${siteUrl}/blogs/${blog.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              title="View on site"
                              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                            >
                              <FiExternalLink className="h-4 w-4" />
                            </a>
                          ) : (
                            <span className="p-2 text-gray-200" title="Not live yet">
                              <FiExternalLink className="h-4 w-4" />
                            </span>
                          )}
                          <Link
                            to={ROUTES.BLOGS.EDIT(blog.id)}
                            title="Edit"
                            className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-700"
                          >
                            <FiEdit2 className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            title="Delete"
                            onClick={() => handleDelete(blog)}
                            className="rounded-lg p-2 text-gray-500 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <FiTrash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-16 text-center">
            <p className="font-semibold text-gray-800">
              {filtered ? "No posts match these filters" : status === "all" ? "No posts yet" : `No ${status} posts`}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {filtered ? (
                <button
                  type="button"
                  className="text-blue-600 hover:underline"
                  onClick={() => {
                    setSearchDraft("");
                    setParams(status === "all" ? {} : { status });
                  }}
                >
                  Clear filters
                </button>
              ) : (
                <Link to={ROUTES.BLOGS.ADD_NEW} className="text-blue-600 hover:underline">
                  Write a new post
                </Link>
              )}
            </p>
          </div>
        )}

        {/* footer */}
        {total > 0 ? (
          <div className="flex flex-col items-center justify-between gap-2 border-t border-gray-100 px-4 py-3 sm:flex-row">
            <p className="text-xs text-gray-500">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
            </p>
            {totalPages > 1 ? (
              <CustomPagination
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
    </div>
  );
};

export default BlogsOverview;
