import { Button, Drawer, ErrorState, Skeleton } from "@/Components/ui";
import { getMessengerTimeline, MESSENGER_KEY } from "@/services/messengerServices";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import HistoryEvent from "./HistoryEvent";
import HistorySummary from "./HistorySummary";
import { dayOf } from "./messengerUtils";

/** Older events are fetched this far before they come into view, so scrolling never stops at an edge. */
const AHEAD = "1200px 0px 0px 0px";

const Loading = () => (
  <div role="status" aria-label="Loading" className="space-y-5 p-5">
    {[0, 1, 2, 3].map((row) => (
      <div key={row} className="flex gap-3">
        <Skeleton className="size-8 shrink-0" />
        <Skeleton className="h-10 w-full" />
      </div>
    ))}
  </div>
);

const History = ({ id }: { id: string }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const shown = useRef<{ first?: string; height: number; atEnd: boolean }>({ height: 0, atEnd: true });

  const { data, isError, isFetching, isFetchingNextPage, hasNextPage, fetchNextPage, refetch } = useInfiniteQuery({
    queryKey: [MESSENGER_KEY, "timeline", id],
    queryFn: ({ pageParam }) => getMessengerTimeline(id, pageParam),
    getNextPageParam: (page) => (page.hasOlder ? page.events[0]?.id : undefined),
  });
  const events = [...(data?.pages ?? [])].reverse().flatMap((page) => page.events);
  const first = events[0]?.id;
  const last = events[events.length - 1]?.id;

  // Starts at the newest. What is added above leaves everything in sight where it was.
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || !first) return;
    const before = shown.current;
    if (before.atEnd) box.scrollTop = box.scrollHeight;
    else if (before.first !== first) box.scrollTop += box.scrollHeight - before.height;
    shown.current = { ...before, first, height: box.scrollHeight };
  }, [first, last]);

  useEffect(() => {
    const top = topRef.current;
    if (!top || !hasNextPage || isFetching || isError) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && void fetchNextPage(), {
      root: boxRef.current,
      rootMargin: AHEAD,
    });
    observer.observe(top);
    return () => observer.disconnect();
  }, [hasNextPage, isFetching, isError, fetchNextPage, first]);

  if (!data) return isError ? <ErrorState message="The history could not be loaded." onRetry={() => void refetch()} /> : <Loading />;

  return (
    <div className="flex h-full flex-col">
      <HistorySummary summary={data.pages[0].summary} />
      <div
        ref={boxRef}
        tabIndex={0}
        role="region"
        aria-label="History"
        onScroll={({ currentTarget: box }) => {
          shown.current.atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 [overflow-anchor:none]"
      >
        <div ref={topRef} />
        {isError && hasNextPage ? (
          <div className="pb-5 text-center">
            <Button size="sm" loading={isFetchingNextPage} onClick={() => void fetchNextPage()}>
              Load earlier history
            </Button>
          </div>
        ) : null}
        <ol className="m-0 list-none p-0">
          {events.map((event, index) => {
            const day = dayOf(event.at);
            const isNewDay = !index || dayOf(events[index - 1].at) !== day;
            const isLastOfDay = index === events.length - 1 || dayOf(events[index + 1].at) !== day;
            return (
              <Fragment key={event.id}>
                {isNewDay ? <li className="m-0 pb-4 text-xs font-medium text-gray-500">{day}</li> : null}
                <HistoryEvent event={event} last={isLastOfDay} />
              </Fragment>
            );
          })}
        </ol>
      </div>
    </div>
  );
};

/** Everything a Messenger customer chose, ordered and was called about, in a panel from the side. */
const CustomerHistory = ({ id, name, open, onClose }: { id: string; name: string; open: boolean; onClose: () => void }) => (
  <Drawer open={open} onClose={onClose} title="Customer history" description={name} flush>
    <History id={id} />
  </Drawer>
);

export default CustomerHistory;
