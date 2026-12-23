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
import { Badge, Button, type Tone } from "@/Components/ui";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { FiRefreshCw, FiUploadCloud } from "react-icons/fi";

const STATE_LOOK: Record<MetaSyncState, { label: string; tone: Tone }> = {
  idle: { label: "Not synced yet", tone: "neutral" },
  running: { label: "Syncing…", tone: "info" },
  submitted: { label: "Sent to Meta", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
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
    : "–";

/** How long this page keeps checking on a running sync by itself. */
const POLL_FOR_MS = 5 * 60 * 1000;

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
    <div className="space-y-4 border-t border-line pt-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-gray-900">Product sync</h3>
        <Badge tone={info.connected ? look.tone : "neutral"}>
          {info.connected ? look.label : "Not connected"}
        </Badge>
      </div>

      {!info.connected ? (
        <p className="text-xs text-gray-500">
          {!info.catalogId
            ? "Enter your Catalog ID and save the settings to connect."
            : "A catalog access token is needed too (above). Save the settings to connect."}
        </p>
      ) : (
        <>
          {hasUnsaved ? (
            <p className="text-xs font-medium text-amber-700">
              You changed the Catalog ID. Save the settings before syncing.
            </p>
          ) : null}

          <dl className="flex flex-wrap gap-x-10 gap-y-3 text-sm">
            {(
              [
                ["Products", info.productCount],
                ["Items sent", info.lastSyncItemCount ?? "–"],
                ["Last sync", formatDateTime(info.lastSyncAt)],
              ] as const
            ).map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-gray-500">{label}</dt>
                <dd className="mt-0.5 font-medium text-gray-900 tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          {info.lastSyncError ? (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {info.lastSyncError}
            </p>
          ) : null}

          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-xs font-medium text-gray-700">
              How to send all products
            </legend>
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
                  className={`flex cursor-pointer items-start gap-2 rounded-md border p-2.5 transition-colors ${
                    groupBy === value
                      ? "border-brand-600 bg-brand-50"
                      : "border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="metaGroupBy"
                    checked={groupBy === value}
                    onChange={() => setGroupBy(value)}
                    className="mt-0.5 accent-brand-600"
                  />
                  <span>
                    <span className="block text-[13px] font-medium text-gray-900">
                      {label}
                    </span>
                    <span className="block text-xs text-gray-500">
                      {hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>
            {groupBy !== "none" ? (
              <>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-700">
                  <input
                    type="checkbox"
                    checked={createSets}
                    onChange={(e) => setCreateSets(e.target.checked)}
                    className="size-4 accent-brand-600"
                  />
                  Also create a Meta product set for each {groupBy}
                </label>
                <p className="text-xs text-gray-500">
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
              <p className="text-xs text-gray-500">
                Last sync: grouped by {info.lastSyncGroupBy} (
                {info.lastSyncGroupCount} groups).
              </p>
            ) : null}
          </fieldset>

          <p className="text-xs text-gray-500">
            Each product becomes one catalog item keyed by its product ID, the
            same ID the Pixel sends, so catalog ads can match views and
            purchases. Syncing again updates items instead of duplicating them.
            Meta processes the upload in the background.
          </p>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              icon={<FiUploadCloud aria-hidden />}
              disabled={!canRun || state === "running" || isStarting}
              onClick={() =>
                sync({ groupBy, createSets: createSets && groupBy !== "none" })
              }
            >
              {state === "running"
                ? "Syncing…"
                : groupBy === "none"
                  ? "Sync all products"
                  : `Sync all, grouped by ${groupBy}`}
            </Button>
            {state === "running" ? (
              <Button
                icon={<FiRefreshCw aria-hidden />}
                onClick={() => {
                  openedAt.current = Date.now();
                  refetch();
                }}
              >
                Refresh
              </Button>
            ) : null}
            <Button disabled={!canRun || isTesting} onClick={() => test()}>
              {isTesting ? "Testing…" : "Test connection"}
            </Button>
            <Button
              disabled={!canRun || isChecking || !info.batchCount}
              onClick={() => checkResults()}
            >
              {isChecking ? "Checking…" : "Check Meta's result"}
            </Button>
          </div>

          {/* Groups of products inside the Meta catalog */}
          <div className="space-y-3 border-t border-line pt-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  Product sets
                </h3>
                <p className="text-xs text-gray-500">
                  Group the catalog by brand or by category, so shops and ads
                  can use one brand&apos;s or category&apos;s products. Existing
                  sets are kept, only new ones are added. Sync the products
                  first.
                </p>
              </div>
              {info.setsState !== "idle" ? (
                <Badge
                  tone={
                    info.setsState === "running"
                      ? "info"
                      : info.setsState === "done"
                        ? "success"
                        : "danger"
                  }
                >
                  {info.setsState === "running"
                    ? "Creating…"
                    : info.setsState === "done"
                      ? "Done"
                      : "Failed"}
                </Badge>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                disabled={
                  !canRun || info.setsState === "running" || isStartingSets
                }
                onClick={() => makeSets("brand")}
              >
                Create brand sets
              </Button>
              <Button
                size="sm"
                disabled={
                  !canRun || info.setsState === "running" || isStartingSets
                }
                onClick={() => makeSets("category")}
              >
                Create category sets
              </Button>
            </div>
            {info.setsSummary ? (
              <p className="text-xs text-gray-600">
                {info.setsSummary}
                {info.setsAt ? ` (${formatDateTime(info.setsAt)})` : ""}
              </p>
            ) : null}
          </div>

          {batchResult ? (
            <div className="space-y-2 border-t border-line pt-4 text-xs">
              <p className="font-semibold text-gray-800">
                {batchResult.inProgress
                  ? "Meta is still processing. Check again in a minute."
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
                  <p key={`${item.id}-${index}`} className="text-red-700">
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
