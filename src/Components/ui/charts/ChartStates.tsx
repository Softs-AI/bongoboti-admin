import { Skeleton } from "../States";

/** One line instead of an empty frame. */
export const ChartEmpty = ({
  message = "No data for this period.",
}: {
  message?: string;
}) => (
  <p className="flex min-h-24 items-center justify-center px-4 text-center text-ui text-gray-500">
    {message}
  </p>
);

/** Takes the height of the chart it stands in for, so nothing jumps. */
export const ChartSkeleton = ({ height = 300 }: { height?: number }) => (
  <div role="status" aria-label="Loading chart" style={{ height }}>
    <Skeleton className="h-full w-full rounded-md" />
  </div>
);
