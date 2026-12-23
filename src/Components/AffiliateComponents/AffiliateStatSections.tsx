import { ErrorState, Panel, Skeleton, StatStrip } from "@/Components/ui";
import { SingleStatusWiseDataOfAffiliate } from "@/services/affiliateServices";
import { earningStats, orderStats } from "./affiliateFigures";

/** Earnings and order outcomes of one affiliate, or of all of them. */
const AffiliateStatSections = ({
  data,
  isLoading,
  isError,
  onRetry,
}: {
  data?: SingleStatusWiseDataOfAffiliate;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}) => {
  if (isLoading) {
    return (
      <div role="status" aria-label="Loading" className="flex flex-col gap-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }
  if (isError) {
    return (
      <Panel>
        <ErrorState onRetry={onRetry} />
      </Panel>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <section>
        <h2 className="mb-2 text-sm font-semibold text-gray-900">Earnings</h2>
        <StatStrip items={earningStats(data)} />
      </section>
      <section>
        <h2 className="mb-2 text-sm font-semibold text-gray-900">
          Coupon orders
        </h2>
        <StatStrip items={orderStats(data)} />
      </section>
    </div>
  );
};

export default AffiliateStatSections;
