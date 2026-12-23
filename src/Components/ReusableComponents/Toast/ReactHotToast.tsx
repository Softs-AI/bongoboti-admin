import { ReactNode } from "react";
import { ToastBar, Toaster } from "react-hot-toast";
import { FiAlertCircle, FiCheckCircle, FiInfo, FiLoader } from "react-icons/fi";

const ICONS: Record<string, ReactNode> = {
  success: <FiCheckCircle className="text-emerald-600" />,
  error: <FiAlertCircle className="text-red-600" />,
  loading: <FiLoader className="animate-spin text-gray-500" />,
  blank: <FiInfo className="text-amber-600" />,
};

const ReactHotToast = () => (
  <Toaster position="top-right">
    {(toast) => (
      <ToastBar
        toast={toast}
        style={{
          padding: 0,
          minWidth: 200,
          maxWidth: 412,
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-popover)",
        }}
      >
        {({ message }) => (
          <div className="flex w-full items-start px-3 py-2.5 text-sm text-gray-900">
            <span aria-hidden className="mt-1.5 shrink-0 text-base">
              {ICONS[toast.type]}
            </span>
            {message}
          </div>
        )}
      </ToastBar>
    )}
  </Toaster>
);

export default ReactHotToast;
