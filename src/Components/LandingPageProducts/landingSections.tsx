import { ReactNode } from "react";
import {
  FiAlertCircle,
  FiBarChart2,
  FiCheckCircle,
  FiClipboard,
  FiColumns,
  FiDroplet,
  FiHelpCircle,
  FiImage,
  FiLayers,
  FiMessageSquare,
  FiShield,
  FiShoppingBag,
} from "react-icons/fi";

/** Setup first, then the sections in the order customers meet them. */
export const LANDING_SECTIONS = [
  { id: "product", label: "Product", icon: <FiShoppingBag /> },
  { id: "design", label: "Design", icon: <FiDroplet /> },
  { id: "hero", label: "Hero", icon: <FiImage /> },
  { id: "top-bar", label: "Top bar and stats", icon: <FiBarChart2 /> },
  { id: "problems", label: "Problems it solves", icon: <FiAlertCircle /> },
  { id: "benefits", label: "How it works", icon: <FiCheckCircle /> },
  { id: "ingredients", label: "Ingredients", icon: <FiLayers /> },
  { id: "before-after", label: "Before and after", icon: <FiColumns /> },
  { id: "reviews", label: "Customer reviews", icon: <FiMessageSquare /> },
  { id: "offer", label: "Offer and guarantee", icon: <FiShield /> },
  { id: "faq", label: "FAQ", icon: <FiHelpCircle /> },
  { id: "order-form", label: "Order form", icon: <FiClipboard /> },
] as const satisfies readonly { id: string; label: string; icon: ReactNode }[];

export type LandingSectionId = (typeof LANDING_SECTIONS)[number]["id"];

/** Id, icon and title of a section's card, the same as in the nav. */
export const sectionHead = (id: LandingSectionId) => {
  const { icon, label } = LANDING_SECTIONS.find(
    (section) => section.id === id,
  )!;
  return { id, icon, title: label };
};
