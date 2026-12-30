interface OrderFilters {
  orderStatus?: string;
  phoneNumber?: string;
  name?: string;
  orderId?: string;
  createdFrom?: string;
  customerSource?: string;
  page?: number;
}

interface ProductsFilters {
  id?: string;
  name?: string;
  brand?: string;
  productType?: string;
  category?: string;
  showInHome?: string;
  stock?: string;
  page?: number;
}

interface SearchQueryFilters {
  search?: string;
  from?: string;
  to?: string;
  hasResults?: string;
  page?: number;
}

interface BongobotikaChatFilters {
  search?: string;
  from?: string;
  to?: string;
  customerType?: string;
  hasProducts?: string;
  hasErrors?: string;
  language?: string;
  page?: number;
}

interface UsersFilters {
  phoneNumber?: string;
  name?: string;
  referralCode?: string;
  segment?: string;
  sort?: string;
  page?: number;
}

const buildQueryParams = (params: Record<string, any>) => {
  const query = Object.entries(params)
    .filter(
      ([_, value]) =>
        value !== undefined &&
        value !== null &&
        value !== "" &&
        value !== "all",
    )
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
    .join("&");

  return query ? `?${query}` : "";
};

export type IntegrationTab = "calls" | "ai" | "courier" | "sms";

export const ROUTES = {
  HOME: "/dashboard",
  LOG_IN: "/login",
  FORGOT_PASSWORD: "/forgot-password",
  SETTINGS: "/settings",
  INTEGRATION: (tab?: IntegrationTab) => `/integration${tab ? `?tab=${tab}` : ""}`,
  REGISTRATION: "/registration",
  PROFILE: "/profile",
  CHANGE_PASSWORD: "/change-password",
  MANAGE_ADMINS: "/manage-admins",
  ADMIN_SESSIONS: "/admin-sessions",
  BANNERS: "/banners",
  PRODUCT_TYPES: "/product-types",
  REELS: "/reels",
  HOMEPAGE: "/homepage",
  COUPON_CODES: "/coupon-codes",
  COUPON_ORDERS: "/coupon-orders",
  COUPON_ORDERS_FILTER: ({ page = 1, ...filters }: OrderFilters) =>
    `/coupon-orders${buildQueryParams({ page, ...filters })}`,

  REPORTS: (param: string) => `/reports?type=${param}`,

  ORDER_COMPARISON: `/order-comparison-report`,

  PRODUCT_WISE_SALES: `/product-wise-report`,
  SINGLE_PRODUCT_WISE_SALES: (productId: string) =>
    `/product-wise-report/${productId}`,

  BRANDS: "/brands",
  CATEGORIES: "/categories",
  SUB_CATEGORIES: "/sub-categories",
  ATTRIBUTES: "/attributes",

  ELIT_BUZZ: (page?: string) => `/sms-panel?page=${page ?? "1"}`,
  SYSTEM_HEALTH: "/system-health",
  DALAL_CHAT: "/dalal-chat",
  MESSENGER: "/messenger",
  CALLS: "/calls",
  AUTOMATION: "/automation",
  MESSENGER_REPORT: "/messenger/report",
  MESSENGER_KNOWLEDGE: (productId?: string) => `/messenger/knowledge${productId ? `?product=${productId}` : ""}`,

  NOTIFICATIONS: {
    HOME: "/notifications",
    VIEW: (id: string) => `/notifications/${id}`,
  },

  SEARCH_QUERIES: ({
    search,
    from,
    to,
    hasResults,
    page = 1,
  }: SearchQueryFilters = {}) =>
    `/search-queries${buildQueryParams({
      page,
      search,
      from,
      to,
      hasResults,
    })}`,

  BONGOBOTIKA_CHATS: ({ page = 1, ...filters }: BongobotikaChatFilters = {}) =>
    `/bongobotika-chats${buildQueryParams({ page, ...filters })}`,

  BONGOBOTIKA_CHAT_DETAILS: (sessionId: string) =>
    `/bongobotika-chats/${encodeURIComponent(sessionId)}`,

  AFFILIATE: {
    USERS: "/affiliate-users",
    USER_DETAILS: (id: string) => `/affiliate-users/${id}`,
    HOME: "/affiliate-dashboard",
    PAYMENTS: "/affiliate-payments",
    PAYMENT_DETAILS: (id: string) => `/affiliate-payments/${id}`,
  },

  BLOGS: {
    CATEGORIES: "/blog-categories",
    HOME: "/blogs",
    ADD_NEW: "/blogs/add-new",
    EDIT: (id: string) => `/blogs/edit/${id}`,
    AUTHORS: "/blogs/authors",
  },

  OFFERS: {
    SPECIAL_OFFER: "/special-offer",
  },

  PRODUCTS: {
    HOME: "/products?page=1",

    LANDING: (page: string) => `/products/landing-page?page=${page}`,

    LANDING_ADD_NEW: (id: string) => `/add-new-landing-page?productId=${id}`,

    LANDING_EDIT: (id: string) => `/edit-landing-page/${id}`,

    ADD_NEW: "/products/add-new",

    SORTING: "/products/sorting",

    REVIEWS: ({ page = 1, status = "" }: { page?: number; status?: string }) =>
      `/products/reviews${buildQueryParams({
        page,
        status,
      })}`,

    VIEW: (slug: string | number) => `/products/${slug}`,

    EDIT: (slug: string | number) => `/products/edit/${slug}`,

    BARCODE: (slug: string) => `/products/barcode?data=${slug}`,

    FILTER: ({
      id,
      name,
      brand,
      productType,
      category,
      showInHome,
      stock,
      page = 1,
    }: ProductsFilters) =>
      `/products${buildQueryParams({
        page,
        id,
        name,
        brand,
        productType,
        category,
        showInHome,
        stock,
      })}`,
  },

  ORDERS: {
    HOME: "/orders?page=1",

    INCOMPLETE: ({
      phoneNumber,
      name,
      page = 1,
      status = "Pending",
      source,
    }: {
      phoneNumber?: string;
      name?: string;
      page?: number;
      status?: string;
      source?: string;
    }) =>
      `/incomplete-orders${buildQueryParams({
        page,
        phoneNumber,
        name,
        status,
        source,
      })}`,

    ADD_NEW: "/orders/add-new",

    VIEW: (slug: string | number) => `/orders/${slug}`,

    FILTER: ({
      phoneNumber,
      name,
      orderId,
      orderStatus,
      createdFrom,
      customerSource,
      page = 1,
    }: OrderFilters) =>
      `/orders${buildQueryParams({
        page,
        phoneNumber,
        name,
        orderId,
        orderStatus,
        createdFrom,
        customerSource,
      })}`,

    PAYMENTS: ({
      phoneNumber,
      orderId,
      page = 1,
      txnId,
      status,
    }: {
      phoneNumber?: string;
      orderId?: string;
      page?: number;
      txnId?: string;
      status?: string;
    }) =>
      `/payments${buildQueryParams({
        page,
        phoneNumber,
        orderId,
        txnId,
        status,
      })}`,

    ADVANCE_PAYMENTS: ({
      page = 1,
      status,
      orderId,
      phoneNumber,
      transactionId,
      paymentMethod,
    }: {
      page?: number;
      status?: string;
      orderId?: string;
      phoneNumber?: string;
      transactionId?: string;
      paymentMethod?: string;
    } = {}) =>
      `/advance-payments${buildQueryParams({
        page,
        status,
        orderId,
        phoneNumber,
        transactionId,
        paymentMethod,
      })}`,
  },

  USERS: {
    HOME: "/customers?page=1",

    VIEW: (slug: string | number) => `/customers/${slug}`,

    FILTER: ({
      phoneNumber,
      name,
      referralCode,
      segment,
      sort,
      page = 1,
    }: UsersFilters) =>
      `/customers${buildQueryParams({
        page,
        phoneNumber,
        name,
        referralCode,
        segment,
        sort: sort === "newest" ? undefined : sort,
      })}`,
  },

  SUPPORT: {
    HOME: "/support",
    VIEW: (slug: string | number) => `/support/${slug}`,
  },

  INVOICE: (slug: string) => `/invoice/${slug}`,

  HISTORY: ({
    page,
    title,
    userId,
    date,
  }: {
    page: string;
    title?: string;
    userId?: string;
    date?: string;
  }) =>
    `/history${buildQueryParams({
      page,
      title,
      userId,
      date,
    })}`,

  UNSUCCESS_WISHLIST: ({ page }: { page: number }) =>
    `/unsuccess-wishlist?page=${page}`,

  UNSUCCESS_CART: ({ page }: { page: number }) =>
    `/unsuccess-cart?page=${page}`,

  UNSUCCESS_CHECKOUT: ({ page }: { page: number }) =>
    `/unsuccess-checkout?page=${page}`,

  LOCATION: () => `/store-locations`,
  ABOUT: () => `/about-us`,
  RETURN: () => `/return`,
  SHIPPING: () => `/shipping`,
  TERMS: () => `/terms`,
  PRIVACY: () => `/privacy`,
  FRAUD_CHECK: `/fraud-check`,
  MEDIA_CENTER: `/media-center`,
  MEDIA_CENTER_FOLDER: (folderName: string) => `/media-center/${folderName}`,
} as const;
