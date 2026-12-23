import { Skeleton } from "@/Components/ui";

/** Holds the shape of a report (figures, then a chart) while it loads. */
const ReportSkeleton = ({
  figures = 4,
  chart = true,
}: {
  figures?: 4 | 5;
  /** Off when the page draws its own chart placeholder. */
  chart?: boolean;
}) => (
  <div role="status" aria-label="Loading report" className="space-y-5">
    <div
      className={`grid grid-cols-2 gap-6 rounded-lg border border-line bg-surface px-5 py-4 shadow-panel ${
        figures === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"
      }`}
    >
      {Array.from({ length: figures }, (_, index) => (
        <div key={index} className="space-y-2.5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-6 w-28 max-w-full" />
          <Skeleton className="h-3 w-24 max-w-full" />
        </div>
      ))}
    </div>
    {chart ? (
      <div className="rounded-lg border border-line bg-surface p-5 shadow-panel">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="mt-5 h-72 w-full" />
      </div>
    ) : null}
  </div>
);

export default ReportSkeleton;
