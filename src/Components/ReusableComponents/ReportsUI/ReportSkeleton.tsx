import { Skeleton } from "@/Components/ui";

/** Holds the shape of a report (figures, then a chart) while it loads. */
const ReportSkeleton = () => (
  <div role="status" aria-label="Loading report" className="space-y-4">
    <div className="grid grid-cols-2 gap-6 rounded-lg border border-line bg-surface p-4 lg:grid-cols-4">
      {[0, 1, 2, 3].map((index) => (
        <div key={index} className="space-y-2.5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-3 w-24" />
        </div>
      ))}
    </div>
    <div className="rounded-lg border border-line bg-surface p-4">
      <Skeleton className="h-72 w-full" />
    </div>
  </div>
);

export default ReportSkeleton;
