import {
  getRealtimeTrafficApi,
  getSystemHealthApi,
} from "@/services/systemHealthServices";
import { EndpointStat, StatusMix } from "@/Types/systemHealthTypes";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FiPause, FiPlay, FiRefreshCw } from "react-icons/fi";
import { Button, ErrorState, PageHeader, Panel, StatStrip } from "@/Components/ui";
import RequestTrafficChart from "./RequestTrafficChart";
import TrafficSparkline from "./TrafficSparkline";
import { useSystemHealthSocket } from "./useSystemHealthSocket";
import { compactNumber, formatClock, formatUptime } from "./systemHealthHelpers";
import { ServiceRow, StateBadge } from "./systemHealthUi";

const STATUS_MIX_META: { key: keyof StatusMix; label: string; bar: string }[] = [
  { key: "2xx", label: "2xx success", bar: "bg-emerald-500" },
  { key: "3xx", label: "3xx redirect", bar: "bg-blue-500" },
  { key: "4xx", label: "4xx client error", bar: "bg-amber-500" },
  { key: "5xx", label: "5xx server error", bar: "bg-red-500" },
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
      <>
        <PageHeader title="System health" />
        <Panel>
          <ErrorState
            message="System health is unavailable. GET /system/health did not respond; deploy the backend system routes and this page starts streaming over the socket."
            onRetry={handleRefresh}
          />
        </Panel>
      </>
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

  const windowLabel = `Last ${Math.round((traffic?.windowSeconds ?? 120) / 60)} minutes`;
  const { api, mongo, redis, queue, socket } = snapshot ?? {};

  return (
    <div className="flex flex-col gap-4 pb-6">
      <div className="-mb-4">
        <PageHeader
          title={
            <span className="flex flex-wrap items-center gap-2.5">
              System health
              <StateBadge state={snapshot?.status ?? "unknown"} />
            </span>
          }
          description={
            <span className="tabular-nums">
              {!snapshot
                ? "Waiting for the first report."
                : isPaused
                ? "Paused"
                : isConnected
                  ? "Live, streaming over the socket"
                  : "Socket offline, polling every 5 seconds"}
              {snapshot
                ? `. Last update ${formatClock(
                    isConnected && lastMessageAt
                      ? new Date(lastMessageAt).toISOString()
                      : snapshot.checkedAt,
                  )}.`
                : null}
            </span>
          }
          actions={
            <>
              <Button
                aria-pressed={isPaused}
                icon={isPaused ? <FiPlay /> : <FiPause />}
                onClick={() => setIsPaused((previous) => !previous)}
              >
                {isPaused ? "Resume" : "Pause"}
              </Button>
              <Button
                icon={
                  <FiRefreshCw
                    className={isFetching ? "animate-spin" : undefined}
                  />
                }
                onClick={handleRefresh}
              >
                Refresh
              </Button>
            </>
          }
        />
      </div>

      <StatStrip
        className="max-xl:[&>*:last-child]:col-span-2"
        items={[
          {
            key: "throughput",
            label: "Requests per minute",
            value: traffic?.throughputPerMinute ?? "–",
            hint: `${traffic?.throughputPerSecond ?? 0} per second`,
          },
          {
            key: "errors",
            label: "Error rate",
            value: (
              <span
                className={
                  (traffic?.errorRate ?? 0) > 5 ? "text-red-700" : undefined
                }
              >
                {traffic ? `${traffic.errorRate?.toFixed(2) ?? "0.00"}%` : "–"}
              </span>
            ),
            hint: `${traffic?.serverErrorRate ?? 0}% server errors`,
          },
          {
            key: "latency",
            label: "Latency p95",
            value: (
              <span
                className={
                  (traffic?.latency?.p95 ?? 0) > 1000
                    ? "text-amber-800"
                    : undefined
                }
              >
                {traffic ? `${traffic.latency?.p95 ?? 0} ms` : "–"}
              </span>
            ),
            hint: `p50 ${traffic?.latency?.p50 ?? 0} ms, p99 ${traffic?.latency?.p99 ?? 0} ms`,
          },
          {
            key: "inflight",
            label: "In flight",
            value: traffic?.inFlight ?? "–",
            hint: `Peak ${traffic?.peakInFlight ?? 0} since restart`,
          },
          {
            key: "restart",
            label: "Requests since restart",
            value: compactNumber(traffic?.sinceRestart?.requests),
            hint: `${traffic?.sinceRestart?.serverErrors ?? 0} server errors, avg ${
              traffic?.sinceRestart?.averageResponseTime ?? 0
            } ms`,
          },
        ]}
      />

      <Panel title="Services" flush>
        <ul className="m-0 list-none p-0 divide-y divide-line">
          <ServiceRow
            name={api?.name ?? "API process"}
            state={api?.state ?? "unknown"}
            note={api?.note}
            readings={[
              {
                label: "Heap",
                value: api && `${api.heapUsed} / ${api.heapTotal} MB`,
              },
              { label: "RSS", value: api && `${api.rss} MB` },
              { label: "Loop lag", value: api && `${api.eventLoopLag} ms` },
              {
                label: "Load",
                value: api && `${api.load}× of ${api.cores} cores`,
              },
              { label: "Uptime", value: formatUptime(api?.uptime) },
              { label: "Node", value: api?.nodeVersion },
            ]}
          />
          <ServiceRow
            name={mongo?.name ?? "MongoDB"}
            state={mongo?.state ?? "unknown"}
            note={mongo?.note}
            readings={[
              { label: "Response", value: mongo && `${mongo.responseTime} ms` },
              {
                label: "Connections",
                value: mongo?.connectionsInUse
                  ? `${mongo.connectionsInUse} in use, ${mongo.connectionsAvailable} free`
                  : undefined,
              },
              { label: "Database", value: mongo?.database },
              { label: "Version", value: mongo?.version },
              { label: "Host", value: mongo?.host },
            ]}
          />
          <ServiceRow
            name={redis?.name ?? "Redis cache"}
            state={redis?.state ?? "unknown"}
            note={redis?.note}
            readings={[
              { label: "Response", value: redis && `${redis.responseTime} ms` },
              { label: "Memory", value: redis?.memoryUsed },
              { label: "Peak", value: redis?.peakMemory },
            ]}
          />
          <ServiceRow
            name={queue?.name ?? "Order queue"}
            state={queue?.state ?? "unknown"}
            note={queue?.note}
            readings={[
              { label: "Waiting", value: queue?.waiting ?? 0 },
              { label: "Active", value: queue?.active ?? 0 },
              {
                label: "Failed",
                value: queue?.failed ?? 0,
                alert: Boolean(queue?.failed),
              },
              { label: "Delayed", value: queue?.delayed ?? 0 },
              { label: "Completed", value: compactNumber(queue?.completed) },
            ]}
          />
          <ServiceRow
            name={socket?.name ?? "Realtime (Socket.IO)"}
            state={socket?.state ?? "unknown"}
            note={socket?.note}
            readings={[
              { label: "Clients", value: socket?.clients ?? 0 },
              { label: "Environment", value: snapshot?.environment },
              { label: "Checked", value: formatClock(snapshot?.checkedAt) },
            ]}
          />
        </ul>
      </Panel>

      <Panel
        title="Requests per second"
        description={windowLabel}
        actions={
          <div className="flex items-center gap-4 text-xs text-gray-600">
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="h-0.5 w-3 bg-blue-600" /> Requests
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="h-0.5 w-3 bg-red-600" /> Errors
            </span>
          </div>
        }
      >
        <RequestTrafficChart points={traffic?.timeline ?? []} />
      </Panel>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Panel title="Busiest endpoints" description={windowLabel}>
          {traffic?.endpoints?.length ? (
            <ul className="m-0 list-none p-0 flex flex-col gap-3.5">
              {traffic.endpoints.map((endpoint: EndpointStat) => (
                <li key={endpoint.route} className="m-0">
                  <div className="flex items-baseline justify-between gap-3 text-xs tabular-nums">
                    <span
                      title={endpoint.route}
                      className="truncate font-mono text-gray-900"
                    >
                      {endpoint.route}
                    </span>
                    <span className="flex shrink-0 gap-3 text-gray-500">
                      {endpoint.errors ? (
                        <span className="font-medium text-red-700">
                          {endpoint.errors} error
                          {endpoint.errors === 1 ? "" : "s"}
                        </span>
                      ) : null}
                      <span>{endpoint.averageDuration} ms</span>
                      <span className="min-w-8 text-right font-medium text-gray-900">
                        {endpoint.count}
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 flex h-1 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full bg-blue-500"
                      style={{
                        width: `${((endpoint.count - endpoint.errors) / busiestMax) * 100}%`,
                      }}
                    />
                    <div
                      className="h-full bg-red-500"
                      style={{
                        width: `${(endpoint.errors / busiestMax) * 100}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-gray-500">
              No requests recorded in this window.
            </p>
          )}
        </Panel>

        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="Response mix" description={windowLabel}>
            {statusTotal ? (
              <ul className="m-0 list-none p-0 flex flex-col gap-3">
                {STATUS_MIX_META.map((item) => {
                  const count = traffic?.statusMix[item.key] ?? 0;
                  const share = (count / statusTotal) * 100;
                  return (
                    <li key={item.key} className="m-0">
                      <div className="flex items-baseline justify-between gap-2 text-xs tabular-nums">
                        <span className="text-gray-700">{item.label}</span>
                        <span className="text-gray-500">
                          <span className="font-medium text-gray-900">
                            {count}
                          </span>{" "}
                          ({share.toFixed(2)}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className={`h-full rounded-full ${item.bar}`}
                          style={{ width: `${share}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-gray-500">
                No responses recorded in this window.
              </p>
            )}
          </Panel>

          <Panel
            title="Storefront visitors"
            description="Live shoppers on bongoboti.com"
          >
            <dl className="grid grid-cols-3 gap-4 tabular-nums">
              {[
                ["Active now", visitors?.activeVisitors],
                ["Views, last hour", visitors?.pageViewsLastHour],
                ["Carts, last hour", visitors?.addToCartLastHour],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-gray-500">{label}</dt>
                  <dd className="mt-0.5 text-lg font-semibold text-gray-900">
                    {(value ?? 0).toLocaleString()}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-4">
              <TrafficSparkline points={visitors?.timeline ?? []} height={80} />
            </div>

            {visitors?.topPages?.length ? (
              <ul className="m-0 list-none p-0 mt-4 flex flex-col gap-2 border-t border-line pt-3">
                {visitors.topPages.slice(0, 4).map((page) => (
                  <li
                    key={page.path}
                    className="m-0 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="truncate text-gray-700" title={page.path}>
                      {page.title || page.path}
                    </span>
                    <span className="shrink-0 font-medium text-gray-900 tabular-nums">
                      {page.activeUsers}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </Panel>
        </div>
      </div>

      <p className="max-w-3xl text-xs text-gray-500">
        Traffic counters live in the API process and reset when it restarts.
        Behind more than one replica each process reports its own share, so this
        page shows the one that answered.
      </p>
    </div>
  );
};

export default SystemHealthOverview;
