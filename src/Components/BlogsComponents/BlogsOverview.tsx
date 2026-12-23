import { ROUTES } from "@/Routes";
import { CLIENT_SIDE_URL } from "@/environment/environment";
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
  FiStar,
  FiTrash2,
  FiUsers,
} from "react-icons/fi";
import { Link, useSearchParams } from "react-router-dom";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import {
  Avatar,
  Badge,
  Button,
  DataTable,
  EmptyState,
  FilterBar,
  FilterSelect,
  PageHeader,
  Tabs,
  Thumb,
  buttonClass,
  type Tone,
  formatNumber,
  formatDay,
  formatTimeOfDay,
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
          {formatDay(blog.publishedAt)}
          {state === "scheduled" ? (
            <>, {formatTimeOfDay(blog.publishedAt)}</>
          ) : null}
        </p>
      ) : (
        <p className="mt-1 text-xs whitespace-nowrap text-gray-500 tabular-nums">
          Edited {formatDay(blog.updatedAt)}
        </p>
      )}
    </div>
  );
}

const PostCell = ({ blog }: { blog: SingleBlog }) => {
  const categoryName = blogCategoryName(blog.category);
  return (
    <div className="flex max-w-xl min-w-72 items-center gap-3">
      <Thumb src={blog.image} className="h-11 w-18" />
      <div className="min-w-0">
        <Link
          to={ROUTES.BLOGS.EDIT(blog.id)}
          title={blog.title}
          className="line-clamp-2 rounded-sm font-medium text-gray-900 underline-offset-2 hover:text-brand-600 hover:underline"
        >
          {blog.isFeatured ? (
            <FiStar
              role="img"
              aria-label="Featured"
              className="-mt-0.5 mr-1 inline size-3.5 fill-amber-400 text-amber-500"
            />
          ) : null}
          {blog.title}
        </Link>
        <p className="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-gray-500">
          <span
            className={`shrink-0 ${categoryName ? "text-gray-700" : "text-red-700"}`}
          >
            {categoryName || "No category"}
          </span>
          <span className="truncate" title={`/${blog.slug}`}>
            /{blog.slug}
          </span>
          {blog.noIndex ? <Badge>Noindex</Badge> : null}
        </p>
      </div>
    </div>
  );
};

const BlogsOverview = () => {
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
    Object.entries(patch).forEach(([key, value]) =>
      value ? next.set(key, value) : next.delete(key),
    );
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
  const { data, isLoading, isError, isFetching, refetch } = useQuery(
    getKey(),
    api,
    {
      refetchOnWindowFocus: false,
      keepPreviousData: true,
    },
  );

  const { api: categoriesApi, getKey: categoriesKey } = getAdminCategoryListApi(
    {
      categoryType: "blog",
    },
  );
  const { data: categories } = useQuery(categoriesKey(), categoriesApi, {
    refetchOnWindowFocus: false,
  });
  const { api: authorsApi, getKey: authorsKey } = getAdminBlogAuthorsApi();
  const { data: authors = [] } = useQuery(authorsKey(), authorsApi, {
    refetchOnWindowFocus: false,
  });

  const { api: deleteApi } = adminDeleteBlogApi();
  const { mutateAsync: deleteBlog } = useMutation(deleteApi, {
    onSuccess: () => refetch(),
  });
  const handleDelete = (blog: SingleBlog) =>
    deleteModal("Blogs", () =>
      toast.promise(
        deleteBlog(blog.id),
        {
          loading: "Deleting post…",
          success: "Post deleted",
          error: "Could not delete the post",
        },
        { id: "delete-blog" },
      ),
    );

  const counts = data?.counts;
  const posts = data?.results ?? [];
  const total = data?.totalCount ?? 0;
  const filtered = Boolean(search || category || author);
  const clearFilters = () => {
    setSearchDraft("");
    setParams(status === "all" ? {} : { status });
  };
  const incompleteAuthors = authors.filter(
    (a) => a.postCount > 0 && !a.profileComplete,
  ).length;

  return (
    <div className="flex flex-col sm:h-full">
      <PageHeader
        title="Blog posts"
        description={`Articles on bongoboti.com/blogs${
          counts?.views === undefined
            ? ""
            : `, ${formatNumber(counts.views)} views in total`
        }.`}
        actions={
          <>
            <Link to={ROUTES.BLOGS.AUTHORS} className={buttonClass("outline")}>
              <FiUsers aria-hidden /> Authors
              {incompleteAuthors ? (
                <Badge tone="warning">{incompleteAuthors} incomplete</Badge>
              ) : null}
            </Link>
            <Link to={ROUTES.BLOGS.ADD_NEW} className={buttonClass("primary")}>
              <FiPlus aria-hidden /> New post
            </Link>
          </>
        }
      />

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

      <FilterBar
        search={{
          value: searchDraft,
          onSubmit: setSearchDraft,
          live: true,
          placeholder: "Search title, URL, tag, ID",
          className: "w-full sm:w-72",
        }}
        onClear={filtered ? clearFilters : undefined}
      >
        <FilterSelect
          value={category}
          allLabel="All categories"
          options={(categories?.results ?? []).map((c: SingleCategory) => ({
            value: c._id,
            label: c.name,
          }))}
          onChange={(value) => update({ category: value })}
        />
        <FilterSelect
          value={author}
          allLabel="All authors"
          options={authors
            .filter((a) => a.postCount > 0)
            .map((a) => ({ value: a._id, label: a.name }))}
          onChange={(value) => update({ author: value })}
        />
      </FilterBar>

      <DataTable
        fill
        label="Blog posts"
        rows={posts}
        rowKey={(blog) => blog._id}
        minWidth={900}
        loading={isLoading}
        fetching={isFetching}
        error={isError ? "Could not load the posts." : undefined}
        onRetry={() => refetch()}
        columns={[
          {
            key: "post",
            header: "Post",
            cell: (blog) => <PostCell blog={blog} />,
          },
          {
            key: "author",
            header: "Author",
            cell: (blog) =>
              blog.authorDetails ? (
                <div className="flex items-center gap-2">
                  <Avatar
                    size="xs"
                    name={blog.authorDetails.name}
                    picture={blog.authorDetails.profilePicture}
                  />
                  <span
                    className="max-w-32 truncate"
                    title={blog.authorDetails.name}
                  >
                    {blog.authorDetails.name}
                  </span>
                </div>
              ) : null,
          },
          {
            key: "status",
            header: "Status",
            cell: (blog) => <StatusCell blog={blog} />,
          },
          {
            key: "read",
            header: "Read",
            align: "right",
            className: "whitespace-nowrap",
            cell: (blog) =>
              blog.readingTime ? `${blog.readingTime} min` : null,
          },
          {
            key: "views",
            header: "Views",
            align: "right",
            cell: (blog) => formatNumber(blog.views),
          },
          {
            key: "actions",
            header: "",
            align: "right",
            sticky: "right",
            width: 48,
            cell: (blog) => (
              <RowActionMenu
                label={`Actions for ${blog.title}`}
                groups={[
                  [
                    {
                      key: "edit",
                      label: "Edit",
                      icon: <FiEdit2 />,
                      to: ROUTES.BLOGS.EDIT(blog.id),
                    },
                    {
                      key: "view",
                      label: "View on site",
                      icon: <FiExternalLink />,
                      to: `${siteUrl}/blogs/${blog.slug}`,
                      newTab: true,
                      hidden: blogPublicState(blog) !== "published",
                    },
                  ],
                  [
                    {
                      key: "delete",
                      label: "Delete",
                      icon: <FiTrash2 />,
                      danger: true,
                      onClick: () => handleDelete(blog),
                    },
                  ],
                ]}
              />
            ),
          },
        ]}
        empty={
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
                <Button onClick={clearFilters}>Clear all</Button>
              ) : undefined
            }
          />
        }
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total,
          onPageChange: (value) => update({ page: String(value) }),
        }}
      />
    </div>
  );
};

export default BlogsOverview;
