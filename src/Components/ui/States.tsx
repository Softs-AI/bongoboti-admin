import { ReactNode } from "react";
import { FiAlertCircle } from "react-icons/fi";
import { Button } from "./Button";

export const Skeleton = ({ className = "h-4 w-full" }: { className?: string }) => (
  <span
    aria-hidden
    className={`block animate-pulse rounded-md bg-gray-200/70 ${className}`}
  />
);

/** Placeholder rows while a table or list loads. */
export const TableSkeleton = ({ rows = 8 }: { rows?: number }) => (
  <div role="status" aria-label="Loading" className="divide-y divide-line">
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className="flex items-center gap-4 px-4 py-3.5">
        <Skeleton className="size-8" />
        <Skeleton className="h-3.5 w-1/4" />
        <Skeleton className="h-3.5 w-1/3" />
        <Skeleton className="ml-auto h-3.5 w-16" />
      </div>
    ))}
  </div>
);

export const EmptyState = ({
  icon,
  title,
  message,
  action,
}: {
  icon?: ReactNode;
  title: string;
  message?: string;
  action?: ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
    {icon ? (
      <span aria-hidden className="mb-3 text-2xl text-gray-400">
        {icon}
      </span>
    ) : null}
    <p className="text-sm font-semibold text-gray-900">{title}</p>
    {message ? (
      <p className="mt-1 max-w-sm text-sm text-gray-500">{message}</p>
    ) : null}
    {action ? <div className="mt-4">{action}</div> : null}
  </div>
);

export const ErrorState = ({
  message = "This could not be loaded.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) => (
  <div role="alert">
    <EmptyState
      icon={<FiAlertCircle />}
      title={message}
      message="Check the connection, then try again."
      action={onRetry ? <Button onClick={onRetry}>Try again</Button> : undefined}
    />
  </div>
);
