import { ErrorState, Panel, SectionHeader, Skeleton, StatStrip } from "@/Components/ui";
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
      <div role="status" aria-label="Loading" className="flex flex-col gap-5">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }
  if (isError) {
    return (
      <Panel flush>
        <ErrorState onRetry={onRetry} />
      </Panel>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <section>
        <SectionHeader title="Earnings" />
        <StatStrip items={earningStats(data)} />
      </section>
      <section>
        <SectionHeader title="Coupon orders" />
        <StatStrip items={orderStats(data)} />
      </section>
    </div>
  );
};

export default AffiliateStatSections;
