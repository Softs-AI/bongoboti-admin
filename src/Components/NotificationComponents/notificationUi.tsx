import { Badge } from "@/Components/ui";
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
  className = "",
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
      className={`inline-flex shrink-0 ${style.iconWrap} ${className}`}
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
    <Badge tone={style.badge} dot>
      {style.label}
    </Badge>
  );
};
