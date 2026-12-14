import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export type BlogStatus = "draft" | "published";
export type BlogListTab = "all" | "published" | "scheduled" | "draft" | "featured";

export interface BlogPerson {
  _id: string;
  name: string;
  profilePicture?: string;
  authorSlug?: string;
  designation?: string;
}

export interface BlogDescription {
  _id?: string;
  content: string;
  image: string;
  imageAlt?: string;
  imageCaption?: string;
}

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogLinkedProduct {
  _id: string;
  id: string;
  name: string;
  slug: string;
  mainImageUrl?: string;
  price?: number;
  discountPrice?: number;
  brand?: string;
  size?: string;
}

export interface SingleBlog {
  _id: string;
  id: string;
  slug: string;
  previousSlugs?: string[];
  title: string;
  subtitle?: string;
  /** id on the detail endpoint, populated {_id,name,slug} on the list. */
  category: string | { _id: string; name: string; slug: string } | null;
  tags?: string[];
  created_by: string;
  brief: string;
  image: string;
  imageAlt: string;
  descriptions: BlogDescription[];
  faqs?: BlogFaq[];
  keyTakeaways?: string[];
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  canonicalUrl?: string;
  noIndex?: boolean;
  status: BlogStatus;
  publishedAt?: string | null;
  contentUpdatedAt?: string;
  isFeatured?: boolean;
  wordCount?: number;
  readingTime?: number;
  views?: number;
  authorDetails?: BlogPerson | null;
  reviewedBy?: BlogPerson | null;
  relatedProducts?: BlogLinkedProduct[];
  createdAt: string;
  updatedAt: string;
}

export interface BlogCounts {
  all: number;
  draft: number;
  scheduled: number;
  published: number;
  featured: number;
  views: number;
}

export interface GetBlogsResponse {
  message: string;
  results: SingleBlog[];
  status: boolean;
  totalCount: number;
  counts: BlogCounts;
}

export interface BlogListFilters {
  page: number;
  size?: number;
  status?: BlogListTab;
  search?: string;
  category?: string;
  author?: string;
}

export const getAdminBlogsListApi = ({
  page,
  size = 15,
  status = "all",
  search = "",
  category = "",
  author = "",
}: BlogListFilters) => {
  const params = new URLSearchParams({ page: String(page || 1), size: String(size) });
  if (status !== "all") params.set("status", status);
  if (search.trim()) params.set("search", search.trim());
  if (category) params.set("category", category);
  if (author) params.set("author", author);
  return {
    api() {
      return axios
        .get<GetBlogsResponse>(`${BASE_URL_ADMIN}/blogs/get-all?${params.toString()}`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["getAdminBlogsListApi", page, size, status, search, category, author];
    },
  };
};

export interface GetBlogDetailsResponse {
  message: string;
  result: SingleBlog;
  success: boolean;
}

export const getAdminBlogDetailsApi = (id: string) => {
  return {
    api() {
      return axios
        .get<GetBlogDetailsResponse>(`${BASE_URL_ADMIN}/blogs/single/${id}`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["getAdminBlogDetailsApi", id];
    },
  };
};

/** What the editor sends on create / update. */
export interface BlogPayload {
  title: string;
  subtitle: string;
  slug: string;
  brief: string;
  category: string;
  tags: string[];
  image: string;
  imageAlt: string;
  descriptions: BlogDescription[];
  faqs: BlogFaq[];
  keyTakeaways: string[];
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  canonicalUrl: string;
  noIndex: boolean;
  isFeatured: boolean;
  status: BlogStatus;
  publishedAt: string | null;
  authorDetails: string;
  reviewedBy: string;
  relatedProducts: string[];
}

export const adminAddNewBlogApi = () => {
  return {
    api(data: BlogPayload) {
      return axios
        .post<{ result: SingleBlog }>(`${BASE_URL_ADMIN}/blogs/add-new`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminAddNewBlogApi"];
    },
  };
};

export const adminUpdateBlogApi = (id: string) => {
  return {
    api(data: Partial<BlogPayload>) {
      return axios
        .patch<{ result: SingleBlog }>(`${BASE_URL_ADMIN}/blogs/update/${id}`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminUpdateBlogApi", id];
    },
  };
};

export const adminDeleteBlogApi = () => {
  return {
    api(id: string) {
      return axios
        .delete(`${BASE_URL_ADMIN}/blogs/delete/${id}`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminDeleteBlogApi"];
    },
  };
};

export const adminCheckBlogSlug = (slug: string, excludeId?: string) => {
  const params = new URLSearchParams({ slug });
  if (excludeId) params.set("excludeId", excludeId);
  return axios
    .get<{ slug: string; available: boolean }>(
      `${BASE_URL_ADMIN}/blogs/check-slug?${params.toString()}`,
    )
    .then(({ data }) => data);
};

/* ---------------------------------------------------------------- authors */

export interface BlogAuthor {
  _id: string;
  name: string;
  email?: string;
  role: string;
  profilePicture?: string;
  authorSlug?: string;
  designation?: string;
  bio?: string;
  expertise?: string[];
  credentials?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  linkedInUrl?: string;
  twitterUrl?: string;
  youtubeUrl?: string;
  websiteUrl?: string;
  postCount: number;
  profileComplete: boolean;
  missing: string[];
}

export type BlogAuthorPayload = Partial<
  Pick<
    BlogAuthor,
    | "authorSlug"
    | "designation"
    | "bio"
    | "expertise"
    | "credentials"
    | "profilePicture"
    | "facebookUrl"
    | "instagramUrl"
    | "linkedInUrl"
    | "twitterUrl"
    | "youtubeUrl"
    | "websiteUrl"
  >
>;

export const getAdminBlogAuthorsApi = () => {
  return {
    api() {
      return axios
        .get<{ results: BlogAuthor[] }>(`${BASE_URL_ADMIN}/blogs/authors`)
        .then(({ data }) => data.results ?? []);
    },
    getKey() {
      return ["getAdminBlogAuthorsApi"];
    },
  };
};

export const adminUpdateBlogAuthorApi = (userId: string, data: BlogAuthorPayload) =>
  axios
    .patch<{ result: BlogAuthor; message: string }>(
      `${BASE_URL_ADMIN}/blogs/authors/${userId}`,
      data,
    )
    .then(({ data }) => data);

/* ---------------------------------------------------------------- helpers */

/** Same rules as the backend slugify: lowercase, keeps Bangla letters. */
export const slugifyBlog = (value: string) =>
  String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);

export const stripBlogHtml = (html: string) =>
  String(html ?? "")
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&[a-z]+;|&#\d+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Mirrors backend computeBlogStats (200 wpm, +10s per inline image). */
export const estimateBlogStats = (input: {
  brief?: string;
  descriptions?: BlogDescription[];
  faqs?: BlogFaq[];
  keyTakeaways?: string[];
}) => {
  const text = [
    input.brief,
    ...(input.keyTakeaways ?? []),
    ...(input.descriptions ?? []).map((s) => stripBlogHtml(s.content ?? "")),
    ...(input.faqs ?? []).map((f) => `${f.question ?? ""} ${f.answer ?? ""}`),
  ].join(" ");
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const images = (input.descriptions ?? []).filter((s) => s.image).length;
  const minutes = wordCount / 200 + (images * 10) / 60;
  return { wordCount, readingTime: Math.max(1, Math.round(minutes)) };
};

export const blogCategoryName = (category: SingleBlog["category"]) =>
  category && typeof category === "object" ? category.name : "";

export const blogPublicState = (
  blog: Pick<SingleBlog, "status" | "publishedAt">,
): "draft" | "scheduled" | "published" => {
  if (blog.status === "draft") return "draft";
  if (blog.publishedAt && new Date(blog.publishedAt).getTime() > Date.now()) return "scheduled";
  return "published";
};
