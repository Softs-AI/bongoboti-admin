import { ReactNode } from "react";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiCheckCircle,
  FiInfo,
} from "react-icons/fi";

export type AlertTone = "info" | "success" | "warning" | "danger" | "neutral";

const TONES: Record<AlertTone, { box: string; icon: string; Icon: typeof FiInfo }> = {
  info: { box: "border-blue-200 bg-blue-50", icon: "text-blue-600", Icon: FiInfo },
  success: {
    box: "border-emerald-200 bg-emerald-50",
    icon: "text-emerald-600",
    Icon: FiCheckCircle,
  },
  warning: {
    box: "border-amber-200 bg-amber-50",
    icon: "text-amber-600",
    Icon: FiAlertTriangle,
  },
  danger: { box: "border-red-200 bg-red-50", icon: "text-red-600", Icon: FiAlertCircle },
  neutral: { box: "border-line bg-gray-50", icon: "text-gray-500", Icon: FiInfo },
};

/** Message that belongs to a page or form and stays until it is resolved. */
export const Alert = ({
  tone = "info",
  title,
  action,
  className = "",
  children,
}: {
  tone?: AlertTone;
  title?: ReactNode;
  action?: ReactNode;
  className?: string;
  children?: ReactNode;
}) => {
  const { box, icon, Icon } = TONES[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`flex flex-wrap items-start gap-x-3 gap-y-2 rounded-md border px-3.5 py-3 text-ui text-gray-700 ${box} ${className}`}
    >
      <Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${icon}`} />
      <div className="min-w-0 flex-1 basis-48">
        {title ? <p className="font-medium text-gray-900">{title}</p> : null}
        {children ? (
          <div className={title ? "mt-0.5" : ""}>{children}</div>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
};
