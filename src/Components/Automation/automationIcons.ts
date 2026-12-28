import { AutomationAction, AutomationTrigger } from "@/services/automationServices";
import { IconType } from "react-icons";
import { FiBell, FiBox, FiEdit3, FiMessageCircle, FiMessageSquare, FiRefreshCw, FiShoppingCart, FiTruck, FiUser } from "react-icons/fi";

export const TRIGGER_ICONS: Record<AutomationTrigger, IconType> = {
  order_new: FiShoppingCart,
  order_status: FiTruck,
  draft_left: FiEdit3,
  chat_quiet: FiMessageCircle,
  case_waiting: FiUser,
  back_in_stock: FiRefreshCw,
  low_stock: FiBox,
};

export const ACTION_ICONS: Record<AutomationAction, IconType> = {
  notify: FiBell,
  messenger: FiMessageCircle,
  sms: FiMessageSquare,
};
