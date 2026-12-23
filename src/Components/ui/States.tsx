import { ReactNode } from "react";
import { FiAlertCircle } from "react-icons/fi";
import { Button } from "./Button";

export const Skeleton = ({ className = "h-4 w-full" }: { className?: string }) => (
  <span
    aria-hidden
    className={`block animate-pulse rounded-sm bg-gray-200/70 ${className}`}
  />
);

/** Placeholder rows while a table or list loads. */
export const TableSkeleton = ({ rows = 8 }: { rows?: number }) => (
  <div role="status" aria-label="Loading" className="divide-y divide-line">
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className="flex h-14 items-center gap-4 px-5">
        <Skeleton className="size-8 shrink-0" />
        <Skeleton className="h-3 w-1/4" />
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="ml-auto h-3 w-16" />
      </div>
    ))}
  </div>
);

/** Says what is missing and what to do about it. One line of advice at most. */
export const EmptyState = ({
  icon,
  title,
  message,
  action,
  className = "px-6 py-10",
}: {
  icon?: ReactNode;
  title: string;
  message?: ReactNode;
  action?: ReactNode;
  className?: string;
}) => (
  <div
    className={`flex flex-col items-center justify-center text-center ${className}`}
  >
    {icon ? (
      <span aria-hidden className="mb-2.5 text-xl text-gray-400">
        {icon}
      </span>
    ) : null}
    <p className="text-sm font-medium text-gray-900">{title}</p>
    {message ? (
      <p className="mt-1 max-w-[44ch] text-ui text-balance text-gray-500">
        {message}
      </p>
    ) : null}
    {action ? (
      <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div>
    ) : null}
  </div>
);

export const ErrorState = ({
  message = "This could not be loaded.",
  onRetry,
  className,
}: {
  message?: string;
  onRetry?: () => void;
  className?: string;
}) => (
  <div role="alert">
    <EmptyState
      icon={<FiAlertCircle className="text-red-600" />}
      title={message}
      message="Check the connection, then try again."
      action={
        onRetry ? (
          <Button size="sm" onClick={onRetry}>
            Try again
          </Button>
        ) : undefined
      }
      className={className}
    />
  </div>
);
