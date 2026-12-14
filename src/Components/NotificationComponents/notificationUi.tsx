import { NotificationSeverity } from "@/services/notificationServices";
import {
  FiAlertOctagon,
  FiEdit3,
  FiPackage,
  FiShoppingCart,
  FiTrash2,
  FiXCircle,
} from "react-icons/fi";
import { SEVERITY_STYLES } from "./notificationUtils";

export const NotificationIcon = ({
  type,
  severity,
  className = "size-9",
}: {
  type: string;
  severity: NotificationSeverity;
  className?: string;
}) => {
  const style = SEVERITY_STYLES[severity] ?? SEVERITY_STYLES.info;
  const icon =
    type === "order_cancelled" ? (
      <FiXCircle className="size-4" />
    ) : type === "product_deleted" ? (
      <FiTrash2 className="size-4" />
    ) : type === "product_updated" ? (
      <FiPackage className="size-4" />
    ) : type === "order_updated" ? (
      <FiEdit3 className="size-4" />
    ) : type.startsWith("order") ? (
      <FiShoppingCart className="size-4" />
    ) : (
      <FiAlertOctagon className="size-4" />
    );
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${style.iconWrap} ${className}`}
    >
      {icon}
    </span>
  );
};

export const SeverityBadge = ({
  severity,
}: {
  severity: NotificationSeverity;
}) => {
  const style = SEVERITY_STYLES[severity] ?? SEVERITY_STYLES.info;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${style.badge}`}
    >
      <span className={`size-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
};
