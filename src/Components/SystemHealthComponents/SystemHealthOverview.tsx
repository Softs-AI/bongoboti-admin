import {
  getRealtimeTrafficApi,
  getSystemHealthApi,
} from "@/services/systemHealthServices";
import { EndpointStat, StatusMix } from "@/Types/systemHealthTypes";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  FiActivity,
  FiAlertTriangle,
  FiClock,
  FiCpu,
  FiDatabase,
  FiEye,
  FiGlobe,
  FiLayers,
  FiPause,
  FiPlay,
  FiRefreshCw,
  FiServer,
  FiShoppingCart,
  FiTrendingUp,
  FiWifi,
  FiZap,
} from "react-icons/fi";
import RequestTrafficChart from "./RequestTrafficChart";
import TrafficSparkline from "./TrafficSparkline";
import { useSystemHealthSocket } from "./useSystemHealthSocket";
import {
  STATE_TONES,
  compactNumber,
  formatClock,
  formatUptime,
} from "./systemHealthHelpers";
import {
  Card,
  DetailRow,
  MetricTile,
  StateBadge,
  StateLine,
  UnavailableCard,
} from "./systemHealthUi";

const STATUS_MIX_META: {
  key: keyof StatusMix;
  label: string;
  dot: string;
  bar: string;
}[] = [
  { key: "2xx", label: "2xx Success", dot: "bg-emerald-500", bar: "bg-emerald-500" },
  { key: "3xx", label: "3xx Redirect", dot: "bg-sky-500", bar: "bg-sky-500" },
  { key: "4xx", label: "4xx Client error", dot: "bg-amber-500", bar: "bg-amber-500" },
  { key: "5xx", label: "5xx Server error", dot: "bg-rose-500", bar: "bg-rose-500" },
];

const SystemHealthOverview = () => {
  const [isPaused, setIsPaused] = useState(false);
  const { health, visitorTraffic, isConnected, lastMessageAt } =
    useSystemHealthSocket(isPaused);

  // REST is the fallback until the first socket frame lands, and the manual
  // Refresh path. The socket carries the page once it is connected.
  const { api: healthApi, getKey: healthKey } = getSystemHealthApi(120);
  const {
    data: healthData,
    isError: isHealthError,
    isFetching,
    refetch: refetchHealth,
  } = useQuery(healthKey(), healthApi, {
    refetchOnWindowFocus: false,
    retry: false,
    refetchInterval: isConnected || isPaused ? false : 5000,
  });

  const { api: visitorApi, getKey: visitorKey } = getRealtimeTrafficApi(30);
  const { data: visitorData, refetch: refetchVisitors } = useQuery(
    visitorKey(),
    visitorApi,
    {
      refetchOnWindowFocus: false,
      retry: false,
      refetchInterval: isConnected || isPaused ? false : 15000,
    }
  );

  const snapshot = health ?? healthData?.result;
  const visitors = visitorTraffic ?? visitorData?.result;
  const traffic = snapshot?.traffic;

  const handleRefresh = () => {
    refetchHealth();
    refetchVisitors();
  };

  if (isHealthError && !snapshot) {
    return (
      <UnavailableCard
        icon={<FiAlertTriangle />}
        title="System health is unavailable"
        message="GET /system/health did not respond. Deploy the backend system routes, then this page starts streaming over the socket."
      />
    );
  }

  const statusTotal = traffic
    ? STATUS_MIX_META.reduce(
        (sum, item) => sum + (traffic.statusMix[item.key] ?? 0),
        0
      )
    : 0;

  const busiestMax = Math.max(
    ...(traffic?.endpoints.map((endpoint) => endpoint.count) ?? [1]),
    1
  );

  return (
    <div className="flex flex-col gap-3 pb-6">
      {/* -------------------------------- header -------------------------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-[#8a1538] text-lg text-white">
            <FiActivity />
          </span>
          <div>
            <p className="text-[10px] font-semibold tracking-wider text-gray-400 uppercase">
              Platform
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-gray-900">System health</h1>
              <StateBadge
                state={snapshot?.status ?? "unknown"}
                pulse={snapshot?.status !== "operational"}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
              isConnected
                ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                : "bg-gray-100 text-gray-500 ring-gray-200"
            }`}
            title={
              isConnected
                ? `Streaming · last frame ${formatClock(
                    lastMessageAt ? new Date(lastMessageAt).toISOString() : undefined
                  )}`
                : "Socket offline — polling every 5s"
            }
          >
            <span className="relative flex size-2">
              {isConnected && !isPaused ? (
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              ) : null}
              <span
                className={`relative inline-flex size-2 rounded-full ${
                  isConnected ? "bg-emerald-500" : "bg-gray-400"
                }`}
              />
            </span>
            {isConnected ? "Live" : "Polling"}
          </span>

          <button
            type="button"
            onClick={() => setIsPaused((previous) => !previous)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              isPaused
                ? "border-amber-200 bg-amber-50 text-amber-700"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {isPaused ? <FiPlay /> : <FiPause />}
            {isPaused ? "Resume" : "Pause"}
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-gray-800"
          >
            <FiRefreshCw className={isFetching ? "animate-spin" : undefined} />
            Refresh
          </button>
        </div>
      </div>

      {/* ------------------------------ component cards ------------------------------ */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        <Card
          title={snapshot?.api?.name ?? "API process"}
          icon={<FiCpu className="size-4" />}
          action={null}
          bodyClassName="px-4 pt-1 pb-3"
        >
          <StateLine
            state={snapshot?.api?.state ?? "unknown"}
            detail={
              snapshot?.api ? `${snapshot.api.eventLoopLag} ms lag` : undefined
            }
          />
          {snapshot?.api?.note ? (
            <p
              className={`mt-2 rounded-md px-2 py-1.5 text-[11px] font-medium ${
                snapshot.api.state === "operational"
                  ? "bg-gray-50 text-gray-600"
                  : STATE_TONES[snapshot.api.state].badge
              }`}
            >
              {snapshot.api.note}
            </p>
          ) : null}
          <div className="mt-2 divide-y divide-gray-50">
            <DetailRow
              label="Heap"
              value={
                snapshot?.api
                  ? `${snapshot.api.heapUsed} / ${snapshot.api.heapTotal} MB`
                  : undefined
              }
            />
            <DetailRow
              label="RSS"
              value={snapshot?.api ? `${snapshot.api.rss} MB` : undefined}
            />
            <DetailRow
              label="Loop lag"
              value={
                snapshot?.api ? `${snapshot.api.eventLoopLag} ms` : undefined
              }
            />
            <DetailRow
              label="Load"
              value={
                snapshot?.api
                  ? `${snapshot.api.load}× of ${snapshot.api.cores} cores`
                  : undefined
              }
            />
            <DetailRow
              label="Uptime"
              value={formatUptime(snapshot?.api?.uptime)}
            />
            <DetailRow label="Node" value={snapshot?.api?.nodeVersion} />
          </div>
        </Card>

        <Card
          title={snapshot?.mongo?.name ?? "MongoDB"}
          icon={<FiDatabase className="size-4" />}
          bodyClassName="px-4 pt-1 pb-3"
        >
          <StateLine
            state={snapshot?.mongo?.state ?? "unknown"}
            detail={
              snapshot?.mongo ? `${snapshot.mongo.responseTime} ms` : undefined
            }
          />
          <p className="mt-2 rounded-md bg-gray-50 px-2 py-1.5 text-[11px] text-gray-600">
            {snapshot?.mongo?.note ?? "—"}
          </p>
          <div className="mt-2 divide-y divide-gray-50">
            <DetailRow label="Host" value={snapshot?.mongo?.host} />
            <DetailRow label="Database" value={snapshot?.mongo?.database} />
            <DetailRow label="Version" value={snapshot?.mongo?.version} />
            <DetailRow
              label="Connections"
              value={
                snapshot?.mongo?.connectionsInUse
                  ? `${snapshot.mongo.connectionsInUse} in use, ${snapshot.mongo.connectionsAvailable} free`
                  : undefined
              }
            />
          </div>
        </Card>

        <Card
          title={snapshot?.redis?.name ?? "Redis cache"}
          icon={<FiLayers className="size-4" />}
          bodyClassName="px-4 pt-1 pb-3"
        >
          <StateLine
            state={snapshot?.redis?.state ?? "unknown"}
            detail={
              snapshot?.redis ? `${snapshot.redis.responseTime} ms` : undefined
            }
          />
          <p className="mt-2 rounded-md bg-gray-50 px-2 py-1.5 text-[11px] text-gray-600">
            {snapshot?.redis?.note ?? "—"}
          </p>
          <div className="mt-2 divide-y divide-gray-50">
            <DetailRow label="Memory" value={snapshot?.redis?.memoryUsed} />
            <DetailRow label="Peak" value={snapshot?.redis?.peakMemory} />
          </div>
        </Card>

        <Card
          title={snapshot?.queue?.name ?? "Order queue"}
          icon={<FiServer className="size-4" />}
          bodyClassName="px-4 pt-1 pb-3"
        >
          <StateLine state={snapshot?.queue?.state ?? "unknown"} />
          <p className="mt-2 rounded-md bg-gray-50 px-2 py-1.5 text-[11px] text-gray-600">
            {snapshot?.queue?.note ?? "—"}
          </p>
          <div className="mt-2 divide-y divide-gray-50">
            <DetailRow label="Waiting" value={snapshot?.queue?.waiting ?? 0} />
            <DetailRow label="Active" value={snapshot?.queue?.active ?? 0} />
            <DetailRow
              label="Failed"
              value={
                <span
                  className={
                    snapshot?.queue?.failed ? "text-rose-600" : undefined
                  }
                >
                  {snapshot?.queue?.failed ?? 0}
                </span>
              }
            />
            <DetailRow label="Delayed" value={snapshot?.queue?.delayed ?? 0} />
            <DetailRow
              label="Completed"
              value={compactNumber(snapshot?.queue?.completed)}
            />
          </div>
        </Card>

        <Card
          title={snapshot?.socket?.name ?? "Realtime (Socket.IO)"}
          icon={<FiWifi className="size-4" />}
          bodyClassName="px-4 pt-1 pb-3"
        >
          <StateLine state={snapshot?.socket?.state ?? "unknown"} />
          <p className="mt-2 rounded-md bg-gray-50 px-2 py-1.5 text-[11px] text-gray-600">
            {snapshot?.socket?.note ?? "—"}
          </p>
          <div className="mt-2 divide-y divide-gray-50">
            <DetailRow label="Clients" value={snapshot?.socket?.clients ?? 0} />
            <DetailRow
              label="Environment"
              value={snapshot?.environment}
            />
            <DetailRow label="Checked" value={formatClock(snapshot?.checkedAt)} />
          </div>
        </Card>
      </div>

      {/* -------------------------------- live traffic -------------------------------- */}
      <Card
        title="Live traffic"
        subtitle={
          traffic
            ? `Requests per second · up ${formatUptime(snapshot?.api?.uptime)}`
            : "Requests per second"
        }
        icon={<FiTrendingUp className="size-4" />}
        action={
          <div className="flex items-center gap-3 text-[11px] font-medium">
            <span className="flex items-center gap-1.5 text-gray-500">
              <span className="size-2 rounded-full bg-indigo-500" /> Requests
            </span>
            <span className="flex items-center gap-1.5 text-gray-500">
              <span className="size-2 rounded-full bg-rose-500" /> Errors
            </span>
          </div>
        }
      >
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <MetricTile
            label="Throughput"
            value={traffic?.throughputPerMinute ?? 0}
            unit="req/min"
            hint={`${traffic?.throughputPerSecond ?? 0} req/sec`}
            icon={<FiZap className="size-3.5" />}
            tone="brand"
          />
          <MetricTile
            label="In flight"
            value={traffic?.inFlight ?? 0}
            hint={`Peak ${traffic?.peakInFlight ?? 0} since restart`}
            icon={<FiActivity className="size-3.5" />}
            tone="sky"
          />
          <MetricTile
            label="Error rate"
            value={traffic?.errorRate?.toFixed(2) ?? "0.00"}
            unit="%"
            hint={`${traffic?.serverErrorRate ?? 0}% server errors`}
            icon={<FiAlertTriangle className="size-3.5" />}
            tone={(traffic?.errorRate ?? 0) > 5 ? "rose" : "emerald"}
          />
          <MetricTile
            label="Latency p95"
            value={traffic?.latency?.p95 ?? 0}
            unit="ms"
            hint={`p50 ${traffic?.latency?.p50 ?? 0}ms · p99 ${traffic?.latency?.p99 ?? 0}ms`}
            icon={<FiClock className="size-3.5" />}
            tone={(traffic?.latency?.p95 ?? 0) > 1000 ? "amber" : "emerald"}
          />
          <MetricTile
            label="Since restart"
            value={compactNumber(traffic?.sinceRestart?.requests)}
            unit="req"
            hint={`${traffic?.sinceRestart?.serverErrors ?? 0} server errors · avg ${
              traffic?.sinceRestart?.averageResponseTime ?? 0
            }ms`}
            icon={<FiServer className="size-3.5" />}
          />
        </div>

        <div className="mt-4">
          <RequestTrafficChart points={traffic?.timeline ?? []} />
        </div>
      </Card>

      {/* ---------------------------- endpoints + status ---------------------------- */}
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 xl:col-span-7">
          <Card
            title="Busiest endpoints"
            subtitle={`Last ${Math.round((traffic?.windowSeconds ?? 120) / 60)} minutes`}
            icon={<FiLayers className="size-4" />}
          >
            {traffic?.endpoints?.length ? (
              <div className="flex flex-col gap-3">
                {traffic.endpoints.map((endpoint: EndpointStat) => (
                  <div key={endpoint.route}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate font-mono text-[11px] text-gray-700">
                        {endpoint.route}
                      </span>
                      <div className="flex shrink-0 items-center gap-2">
                        {endpoint.errors ? (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                            {endpoint.errors} err
                          </span>
                        ) : null}
                        <span className="text-[11px] text-gray-400">
                          {endpoint.averageDuration}ms
                        </span>
                        <span className="w-8 text-right text-xs font-bold text-gray-800">
                          {endpoint.count}
                        </span>
                      </div>
                    </div>
                    <div className="mt-1 flex h-1 gap-px overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-l-full bg-indigo-500"
                        style={{
                          width: `${((endpoint.count - endpoint.errors) / busiestMax) * 100}%`,
                        }}
                      />
                      <div
                        className="h-full bg-rose-500"
                        style={{
                          width: `${(endpoint.errors / busiestMax) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-xs text-gray-400 italic">
                No requests recorded in this window.
              </p>
            )}
          </Card>
        </div>

        <div className="col-span-12 flex flex-col gap-3 xl:col-span-5">
          <Card
            title="Response mix"
            subtitle={`Last ${Math.round((traffic?.windowSeconds ?? 120) / 60)} minutes`}
            icon={<FiLayers className="size-4" />}
          >
            {statusTotal ? (
              <div className="flex flex-col gap-3">
                {STATUS_MIX_META.map((item) => {
                  const count = traffic?.statusMix[item.key] ?? 0;
                  const share = statusTotal ? (count / statusTotal) * 100 : 0;
                  return (
                    <div key={item.key}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-[11px] font-medium text-gray-700">
                          <span className={`size-2 rounded-full ${item.dot}`} />
                          {item.label}
                        </span>
                        <span className="text-[11px]">
                          <b className="text-gray-800">{count}</b>{" "}
                          <span className="text-gray-400">
                            {share.toFixed(2)}%
                          </span>
                        </span>
                      </div>
                      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-gray-100">
                        <div
                          className={`h-full rounded-full ${item.bar}`}
                          style={{ width: `${share}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-6 text-center text-xs text-gray-400 italic">
                No responses recorded in this window.
              </p>
            )}
          </Card>

          <Card
            title="Storefront visitors"
            subtitle="Live shoppers on bongoboti.com"
            icon={<FiGlobe className="size-4" />}
          >
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] text-gray-500">Active right now</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl leading-none font-bold text-gray-900">
                    {visitors?.activeVisitors ?? 0}
                  </span>
                  <span className="relative flex size-2.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
                  </span>
                </div>
              </div>
              <div className="flex gap-2 text-right">
                <MiniStat
                  icon={<FiEye />}
                  label="Views/hr"
                  value={visitors?.pageViewsLastHour ?? 0}
                />
                <MiniStat
                  icon={<FiShoppingCart />}
                  label="Carts/hr"
                  value={visitors?.addToCartLastHour ?? 0}
                />
              </div>
            </div>

            <div className="mt-3">
              <TrafficSparkline points={visitors?.timeline ?? []} height={80} />
            </div>

            {visitors?.topPages?.length ? (
              <div className="mt-3 flex flex-col gap-1.5 border-t border-gray-100 pt-3">
                {visitors.topPages.slice(0, 4).map((page) => (
                  <div
                    key={page.path}
                    className="flex items-center justify-between gap-2 text-[11px]"
                  >
                    <span className="truncate text-gray-600">
                      {page.title || page.path}
                    </span>
                    <span className="shrink-0 font-bold text-gray-800">
                      {page.activeUsers}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </Card>
        </div>
      </div>

      <p className="px-1 text-[11px] text-gray-400">
        Traffic counters live in the API process and reset when it restarts.
        Behind more than one replica each process reports its own share — this
        page shows the one that answered.
      </p>
    </div>
  );
};

const MiniStat = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) => (
  <div className="rounded-lg border border-gray-200 bg-gray-50/70 px-2.5 py-1.5 text-left">
    <span className="flex items-center gap-1 text-[10px] font-medium text-gray-500">
      {icon}
      {label}
    </span>
    <p className="text-sm font-bold text-gray-800">{value.toLocaleString()}</p>
  </div>
);

export default SystemHealthOverview;
