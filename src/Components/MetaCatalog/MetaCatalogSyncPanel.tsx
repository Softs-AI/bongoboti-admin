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
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  DescriptionList,
  ErrorState,
  RadioGroup,
  Skeleton,
  type Tone,
  formatDayTime,
} from "@/Components/ui";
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

const formatDateTime = (value?: string | null) => formatDayTime(value);

const GROUP_OPTIONS: {
  value: MetaGroupBy;
  label: string;
  description: string;
}[] = [
  { value: "none", label: "Together", description: "One run, all products" },
  { value: "brand", label: "By brand", description: "Brand by brand" },
  {
    value: "category",
    label: "By category",
    description: "Category by category",
  },
];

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
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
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

  if (isLoading)
    return (
      <div
        role="status"
        aria-label="Loading"
        className="space-y-3 border-t border-line pt-5"
      >
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  if (!info)
    return isError ? (
      <ErrorState
        message="The sync status could not be loaded."
        onRetry={() => refetch()}
        className="border-t border-line px-6 pt-6 pb-2"
      />
    ) : null;

  const hasUnsaved = unsavedCatalogId.trim() !== (info.catalogId ?? "");
  const state = info.syncState;
  const look = STATE_LOOK[state];
  const canRun = info.connected && !hasUnsaved;

  return (
    <div className="space-y-5 border-t border-line pt-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-gray-900">Product sync</h3>
        <Badge dot tone={info.connected ? look.tone : "neutral"}>
          {info.connected ? look.label : "Not connected"}
        </Badge>
      </div>

      {!info.connected ? (
        <p className="text-ui text-gray-500">
          {!info.catalogId
            ? "Enter your catalogue ID and save the settings to connect."
            : "An access token is needed too, above. Save the settings to connect."}
        </p>
      ) : (
        <>
          {hasUnsaved ? (
            <Alert tone="warning">
              You changed the catalogue ID. Save the settings before syncing.
            </Alert>
          ) : null}

          <DescriptionList
            cols={3}
            items={[
              { label: "Products", value: info.productCount },
              { label: "Items sent", value: info.lastSyncItemCount },
              { label: "Last sync", value: formatDateTime(info.lastSyncAt) },
            ]}
          />

          {info.lastSyncError ? (
            <Alert tone="warning" title="Last sync reported a problem">
              <span className="break-words">{info.lastSyncError}</span>
            </Alert>
          ) : null}

          <div className="space-y-3">
            <RadioGroup
              label="How to send all products"
              direction="row"
              variant="card"
              name="metaGroupBy"
              value={groupBy}
              options={GROUP_OPTIONS}
              onChange={setGroupBy}
            />
            {groupBy !== "none" ? (
              <>
                <Checkbox
                  label={`Also create a Meta product set for each ${groupBy}`}
                  checked={createSets}
                  onChange={(event) => setCreateSets(event.target.checked)}
                />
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
          </div>

          <p className="text-xs text-gray-500">
            Each product becomes one catalogue item keyed by its product ID, the
            same ID the Pixel sends, so catalogue ads can match views and
            purchases. Syncing again updates items instead of duplicating them.
            Meta processes the upload in the background.
          </p>

          <div className="flex flex-wrap gap-2">
            <Button
              icon={<FiUploadCloud aria-hidden />}
              disabled={!canRun || state === "running"}
              loading={isStarting}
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
            <Button
              variant="ghost"
              disabled={!canRun}
              loading={isTesting}
              onClick={() => test()}
            >
              Test connection
            </Button>
            <Button
              variant="ghost"
              disabled={!canRun || !info.batchCount}
              loading={isChecking}
              onClick={() => checkResults()}
            >
              Check Meta's result
            </Button>
          </div>

          {/* Groups of products inside the Meta catalog */}
          <div className="space-y-3 border-t border-line pt-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  Product sets
                </h3>
                <p className="text-xs text-gray-500">
                  Group the catalogue by brand or by category, so shops and ads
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
            <div className="space-y-2 border-t border-line pt-5 text-xs">
              <p className="font-semibold text-gray-900">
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
                  <p
                    key={`${item.id}-${index}`}
                    className="break-words text-red-700"
                  >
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
