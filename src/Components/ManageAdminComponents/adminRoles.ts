import { IconType } from "react-icons";
import {
  FiDollarSign,
  FiEdit3,
  FiShield,
  FiShare2,
  FiStar,
  FiUser,
  FiUserCheck,
} from "react-icons/fi";

type RoleMeta = {
  label: string;
  description: string;
  icon: IconType;
  /** Badge + icon tile colours (full class strings for Tailwind). */
  badge: string;
  tile: string;
};

export const ROLE_META: Record<string, RoleMeta> = {
  "super-admin": {
    label: "Super Admin",
    description: "Full access, incl. admins, sessions & settings",
    icon: FiStar,
    badge: "bg-[#8a1538]/10 text-[#6b1030] ring-[#8a1538]/30",
    tile: "bg-[#8a1538]/10 text-[#860f2d]",
  },
  admin: {
    label: "Admin",
    description: "Orders, catalog, reports and storefront",
    icon: FiShield,
    badge: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    tile: "bg-indigo-50 text-indigo-600",
  },
  manager: {
    label: "Manager",
    description: "Orders, blogs and customer insights",
    icon: FiUserCheck,
    badge: "bg-sky-50 text-sky-700 ring-sky-200",
    tile: "bg-sky-50 text-sky-600",
  },
  "content-manager": {
    label: "Content Manager",
    description: "Products, blogs and media",
    icon: FiEdit3,
    badge: "bg-violet-50 text-violet-700 ring-violet-200",
    tile: "bg-violet-50 text-violet-600",
  },
  biller: {
    label: "Biller",
    description: "Orders, reports and fraud checks",
    icon: FiDollarSign,
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    tile: "bg-emerald-50 text-emerald-600",
  },
  collaborator: {
    label: "Collaborator",
    description: "Affiliate dashboard, payments & coupons",
    icon: FiShare2,
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    tile: "bg-amber-50 text-amber-600",
  },
  user: {
    label: "Normal User",
    description: "Removes all admin panel access",
    icon: FiUser,
    badge: "bg-gray-100 text-gray-600 ring-gray-200",
    tile: "bg-rose-50 text-rose-600",
  },
};

export const roleMeta = (role?: string): RoleMeta =>
  ROLE_META[role ?? ""] ?? {
    label: role || "Unknown",
    description: "",
    icon: FiUser,
    badge: "bg-gray-100 text-gray-600 ring-gray-200",
    tile: "bg-gray-100 text-gray-600",
  };
