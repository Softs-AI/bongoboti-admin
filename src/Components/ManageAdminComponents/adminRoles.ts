type RoleMeta = {
  label: string;
  description: string;
};

export const ROLE_META: Record<string, RoleMeta> = {
  "super-admin": {
    label: "Super admin",
    description: "Full access, including admins, sessions and settings",
  },
  admin: {
    label: "Admin",
    description: "Orders, catalog, reports and storefront",
  },
  manager: {
    label: "Manager",
    description: "Orders, blogs and customer insights",
  },
  "content-manager": {
    label: "Content manager",
    description: "Products, blogs and media",
  },
  biller: {
    label: "Biller",
    description: "Orders, reports and fraud checks",
  },
  collaborator: {
    label: "Collaborator",
    description: "Affiliate dashboard, payments and coupons",
  },
  user: {
    label: "Normal user",
    description: "Removes all admin panel access",
  },
};

export const roleMeta = (role?: string): RoleMeta =>
  ROLE_META[role ?? ""] ?? { label: role || "Unknown", description: "" };
