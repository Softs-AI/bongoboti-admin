import {
  getMetaCatalogApi,
  createMetaProductSetsApi,
  getMetaCatalogStatusApi,
  MetaGroupBy,
  MetaBatchStatusResult,
  MetaSyncState,
  syncMetaCatalogApi,
  testMetaCatalogApi,
} from "@/services/metaCatalogServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { FiRefreshCw, FiUploadCloud } from "react-icons/fi";

const STATE_LOOK: Record<MetaSyncState, { label: string; className: string }> =
  {
    idle: {
      label: "Not synced yet",
      className: "bg-slate-100 text-slate-600 ring-slate-200",
    },
    running: {
      label: "Syncing…",
      className: "bg-sky-50 text-sky-700 ring-sky-200",
    },
    submitted: {
      label: "Sent to Meta",
      className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    },
    failed: {
      label: "Failed",
      className: "bg-rose-50 text-rose-700 ring-rose-200",
    },
  };

type ApiError = {
  response?: { data?: { message?: string } };
  message?: string;
};

const errorMessage = (error: unknown) =>
  (error as ApiError)?.response?.data?.message ||
  (error as ApiError)?.message ||
  "Something went wrong";

const formatDateTime = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";

/** How long this page keeps checking on a running sync by itself. */
const POLL_FOR_MS = 5 * 60 * 1000;

const buttonClass =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";

/**
 * Runs and reports the catalog sync, inside the Meta settings page. It works
 * from what is *saved*: the catalog id and token above are part of the page's
 * own form, so `unsavedCatalogId` lets it say "save first" when they differ.
 */
export default function MetaCatalogSyncPanel({
  unsavedCatalogId,
}: {
  /** The id currently typed in the form, saved or not. */
  unsavedCatalogId: string;
}) {
  const { api, getKey } = getMetaCatalogApi();
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    // While a sync runs in the background, watch it finish — but not for ever:
    // after a few minutes it stops, and the Refresh button picks it up again.
    refetchInterval: (response) =>
      (response?.result?.syncState === "running" ||
        response?.result?.setsState === "running") &&
      Date.now() - openedAt.current < POLL_FOR_MS
        ? 5000
        : false,
  });
  const info = data?.result;
  const openedAt = useRef(Date.now());
  const [batchResult, setBatchResult] = useState<MetaBatchStatusResult | null>(
    null,
  );
  // How the next sync sends the products. Every product is sent either way.
  const [groupBy, setGroupBy] = useState<MetaGroupBy>("none");
  const [createSets, setCreateSets] = useState(true);

  const { mutateAsync: test, isLoading: isTesting } = useMutation(
    testMetaCatalogApi,
    {
      onSuccess: (response) => toast.success(response.message),
      onError: (err: unknown) => toast.error(errorMessage(err)),
    },
  );

  const { mutateAsync: sync, isLoading: isStarting } = useMutation(
    syncMetaCatalogApi,
    {
      onSuccess: (response) => {
        toast.success(response.message);
        setBatchResult(null);
        refetch();
      },
      onError: (err: unknown) => toast.error(errorMessage(err)),
    },
  );

  const { mutateAsync: makeSets, isLoading: isStartingSets } = useMutation(
    createMetaProductSetsApi,
    {
      onSuccess: (response) => {
        toast.success(response.message);
        openedAt.current = Date.now();
        refetch();
      },
      onError: (err: unknown) => toast.error(errorMessage(err)),
    },
  );

  const { mutateAsync: checkResults, isLoading: isChecking } = useMutation(
    getMetaCatalogStatusApi,
    {
      onSuccess: (response) => setBatchResult(response.result),
      onError: (err: unknown) => toast.error(errorMessage(err)),
    },
  );

  if (isLoading || !info) return null;

  const hasUnsaved = unsavedCatalogId.trim() !== (info.catalogId ?? "");
  const state = info.syncState;
  const look = STATE_LOOK[state];
  const canRun = info.connected && !hasUnsaved;

  return (
    <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-800">Product sync</h3>
        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${look.className}`}
        >
          {info.connected ? look.label : "Not connected"}
        </span>
      </div>

      {!info.connected ? (
        <p className="text-xs text-slate-500">
          {!info.catalogId
            ? "Enter your Catalog ID and save the settings to connect."
            : "A catalog access token is needed too (above). Save the settings to connect."}
        </p>
      ) : (
        <>
          {hasUnsaved ? (
            <p className="text-xs font-medium text-amber-600">
              You changed the Catalog ID. Save the settings before syncing.
            </p>
          ) : null}

          <dl className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-lg bg-white px-3 py-2 ring-1 ring-slate-200">
              <dt className="text-slate-500">Products</dt>
              <dd className="text-sm font-bold text-slate-900">
                {info.productCount}
              </dd>
            </div>
            <div className="rounded-lg bg-white px-3 py-2 ring-1 ring-slate-200">
              <dt className="text-slate-500">Items sent</dt>
              <dd className="text-sm font-bold text-slate-900">
                {info.lastSyncItemCount ?? "—"}
              </dd>
            </div>
            <div className="rounded-lg bg-white px-3 py-2 ring-1 ring-slate-200">
              <dt className="text-slate-500">Last sync</dt>
              <dd className="text-xs font-semibold text-slate-900">
                {formatDateTime(info.lastSyncAt)}
              </dd>
            </div>
          </dl>

          {info.lastSyncError ? (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-200">
              {info.lastSyncError}
            </p>
          ) : null}

          <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-xs font-semibold text-slate-800">
              How to send all products
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {(
                [
                  ["none", "Together", "One run, all products"],
                  ["brand", "Grouped by brand", "Brand by brand"],
                  ["category", "Grouped by category", "Category by category"],
                ] as const
              ).map(([value, label, hint]) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 transition ${
                    groupBy === value
                      ? "border-[#8a1538] bg-[#8a1538]/[0.06] ring-1 ring-[#8a1538]/40"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="metaGroupBy"
                    checked={groupBy === value}
                    onChange={() => setGroupBy(value)}
                    className="mt-0.5 accent-[#8a1538]"
                  />
                  <span>
                    <span className="block text-xs font-semibold text-slate-800">
                      {label}
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      {hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>
            {groupBy !== "none" ? (
              <>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={createSets}
                    onChange={(e) => setCreateSets(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#8a1538]"
                  />
                  Also create a Meta product set for each {groupBy}
                </label>
                <p className="text-[11px] text-slate-500">
                  All {info.productCount} products are sent, one {groupBy} at a
                  time, so Meta reports each group separately. Every item also
                  carries its brand and category as labels
                  {createSets
                    ? ", and each group becomes a product set you can pick in ads and shops"
                    : ""}
                  .
                </p>
              </>
            ) : null}
            {info.lastSyncGroupBy !== "none" && info.lastSyncGroupCount ? (
              <p className="text-[11px] text-slate-500">
                Last sync: grouped by {info.lastSyncGroupBy} (
                {info.lastSyncGroupCount} groups).
              </p>
            ) : null}
          </div>

          <p className="text-[11px] text-slate-500">
            Each product becomes one catalog item keyed by its product ID — the
            same ID the Pixel sends — so catalog ads can match views and
            purchases. Syncing again updates items instead of duplicating them.
            Meta processes the upload in the background.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!canRun || state === "running" || isStarting}
              onClick={() =>
                sync({ groupBy, createSets: createSets && groupBy !== "none" })
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#8a1538] px-3.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              <FiUploadCloud />{" "}
              {state === "running"
                ? "Syncing…"
                : groupBy === "none"
                  ? "Sync all products"
                  : `Sync all, grouped by ${groupBy}`}
            </button>
            {state === "running" ? (
              <button
                type="button"
                onClick={() => {
                  openedAt.current = Date.now();
                  refetch();
                }}
                className={buttonClass}
              >
                <FiRefreshCw /> Refresh
              </button>
            ) : null}
            <button
              type="button"
              disabled={!canRun || isTesting}
              onClick={() => test()}
              className={buttonClass}
            >
              <FiRefreshCw /> {isTesting ? "Testing…" : "Test connection"}
            </button>
            <button
              type="button"
              disabled={!canRun || isChecking || !info.batchCount}
              onClick={() => checkResults()}
              className={buttonClass}
            >
              <FiRefreshCw /> {isChecking ? "Checking…" : "Check Meta's result"}
            </button>
          </div>

          {/* Groups of products inside the Meta catalog */}
          <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-slate-800">
                  Product sets
                </p>
                <p className="text-[11px] text-slate-500">
                  Group the catalog by brand or by category, so shops and ads
                  can use one brand&apos;s or category&apos;s products. Existing
                  sets are kept, only new ones are added. Sync the products
                  first.
                </p>
              </div>
              {info.setsState !== "idle" ? (
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                    info.setsState === "running"
                      ? "bg-sky-50 text-sky-700 ring-sky-200"
                      : info.setsState === "done"
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                        : "bg-rose-50 text-rose-700 ring-rose-200"
                  }`}
                >
                  {info.setsState === "running"
                    ? "Creating…"
                    : info.setsState === "done"
                      ? "Done"
                      : "Failed"}
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={
                  !canRun || info.setsState === "running" || isStartingSets
                }
                onClick={() => makeSets("brand")}
                className={buttonClass}
              >
                Create brand sets
              </button>
              <button
                type="button"
                disabled={
                  !canRun || info.setsState === "running" || isStartingSets
                }
                onClick={() => makeSets("category")}
                className={buttonClass}
              >
                Create category sets
              </button>
            </div>
            {info.setsSummary ? (
              <p className="text-xs text-slate-600">
                {info.setsSummary}
                {info.setsAt ? ` (${formatDateTime(info.setsAt)})` : ""}
              </p>
            ) : null}
          </div>

          {batchResult ? (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3 text-xs">
              <p className="font-semibold text-slate-800">
                {batchResult.inProgress
                  ? "Meta is still processing — check again in a minute."
                  : batchResult.errorsTotal === 0
                    ? "Meta accepted everything."
                    : `Meta rejected ${batchResult.errorsTotal} item(s).`}
                {batchResult.warningsTotal
                  ? ` ${batchResult.warningsTotal} warning(s).`
                  : ""}
              </p>
              {batchResult.batches
                .flatMap((batch) => batch.errors)
                .slice(0, 10)
                .map((item, index) => (
                  <p key={`${item.id}-${index}`} className="text-rose-600">
                    {item.id ? `${item.id}: ` : ""}
                    {item.message}
                  </p>
                ))}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
