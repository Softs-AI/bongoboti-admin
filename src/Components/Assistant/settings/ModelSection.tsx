import { Alert, Badge, Button, EmptyState, ErrorState, formatDayTime, SearchField, Segmented, Skeleton } from "@/Components/ui";
import { ASSISTANT_SETTINGS_KEY, assistantModelsKey, useAssistantModels, useAssistantSettings } from "@/hooks/useAssistantSettings";
import { chooseAssistantModel, getAssistantModels, type AssistantModel } from "@/services/assistantServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiCheck } from "react-icons/fi";
import { errorText } from "./errorText";
import { SectionTitle } from "./shared";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid only" },
];

/** Mirrors AUTO_MODEL in the backend. */
const AUTO = "auto";

const priceText = ({ price }: AssistantModel) =>
  price
    ? `$${price.input.toFixed(2)} in, $${price.output.toFixed(2)} out per 1M tokens${price.free ? " when billed" : ""}`
    : "Price not known";

const isFree = ({ price, noFreeQuota }: AssistantModel) => Boolean(price?.free) && !noFreeQuota;

const PriceBadge = ({ model }: { model: AssistantModel }) => {
  if (!model.price) return null;
  if (isFree(model)) return <Badge tone="success">Free</Badge>;
  return <Badge tone={model.price.free ? "warning" : "neutral"}>{model.price.free ? "No free limit for your key" : "Paid only"}</Badge>;
};

const KEY_TIER = {
  free: "Google says your key is on the free tier, so models marked Free cost you nothing.",
  paid: "Google says your key is billed, so models marked Free are charged too.",
};

const ModelSection = ({ onAddKey }: { onAddKey: () => void }) => {
  const queryClient = useQueryClient();
  const { data: settings } = useAssistantSettings(true);
  const query = useAssistantModels(settings?.keyEnding);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const choose = useMutation({
    mutationFn: chooseAssistantModel,
    onSuccess: (next) => {
      queryClient.setQueryData(ASSISTANT_SETTINGS_KEY, next);
      if (next.notice) toast(next.notice, { duration: 10_000 });
      else toast.success(next.model === AUTO ? "Advance AI now picks the model for each message." : `Advance AI now uses ${next.model}.`);
    },
    // Shown in place; without this the app adds a general error toast.
    onError: () => undefined,
  });

  const sync = useMutation({
    mutationFn: () => getAssistantModels(true),
    onSuccess: (next) => {
      queryClient.setQueryData(assistantModelsKey(settings?.keyEnding), next);
      if (next.prices.failed) toast.error("Google's price page could not be read. The last known prices stay.");
      else toast.success("Synced with Google.");
    },
    onError: (error) => toast.error(errorText(error)),
  });

  const wanted = search.trim().toLowerCase();
  const models = (query.data?.models ?? []).filter(
    (model) =>
      `${model.id} ${model.name}`.toLowerCase().includes(wanted) &&
      (filter === "all" || (model.price !== undefined && isFree(model) === (filter === "free"))),
  );

  return (
    <div>
      <SectionTitle
        title="Model"
        description="The Gemini model Advance AI thinks with. Automatic is the quickest. A model you choose is tried first, then saved. If one is slow, busy or at its limit, another answers by itself."
      />
      {settings?.source === "none" ? (
        <EmptyState
          title="Add an API key first"
          message="Google lists the models a key can use."
          action={<Button onClick={onAddKey}>Add API key</Button>}
        />
      ) : query.isError ? (
        <ErrorState message={errorText(query.error)} onRetry={() => void query.refetch()} />
      ) : (
        <>
          <button
            type="button"
            aria-pressed={settings?.model === AUTO}
            disabled={!settings || choose.isLoading}
            onClick={() => {
              if (settings?.model !== AUTO) choose.mutate(AUTO);
            }}
            className={`mt-4 flex w-full items-center gap-3 rounded-md border px-3.5 py-3 text-left transition-colors duration-150 disabled:cursor-progress ${
              settings?.model === AUTO ? "border-brand-600 bg-brand-50" : "border-line bg-surface hover:border-gray-400"
            }`}
          >
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-sm font-medium text-gray-900">Automatic</span>
                <Badge tone="success">Recommended</Badge>
              </span>
              <span className="mt-0.5 block text-xs text-gray-500">
                A quick model for simple questions, a stronger one for changes, reports and advice.
              </span>
            </span>
            {choose.isLoading && choose.variables === AUTO ? (
              <span className="shrink-0 text-xs text-gray-500">Saving…</span>
            ) : settings?.model === AUTO ? (
              <FiCheck aria-label="In use" className="size-4 shrink-0 text-brand-600" />
            ) : null}
          </button>
          <div className="my-4 flex flex-wrap items-center gap-2">
            <SearchField live className="min-w-40 flex-1" aria-label="Search models" placeholder="Search models" value={search} onSubmit={setSearch} />
            <Segmented label="Price" value={filter} options={FILTERS} onChange={setFilter} />
          </div>
          {choose.isError ? (
            <Alert tone="danger" className="mb-3">
              {errorText(choose.error)}
            </Alert>
          ) : null}
          {query.data ? (
            models.length ? (
              <ul aria-label="Models" className="m-0 grid list-none gap-2 p-0">
                {models.map((model) => {
                  const active = model.id === settings?.model;
                  const trying = choose.isLoading && choose.variables === model.id;
                  return (
                    <li key={model.id} className="m-0">
                      <button
                        type="button"
                        aria-pressed={active}
                        disabled={choose.isLoading}
                        onClick={() => {
                          if (!active) choose.mutate(model.id);
                        }}
                        className={`flex w-full items-center gap-3 rounded-md border px-3.5 py-3 text-left transition-colors duration-150 disabled:cursor-progress ${
                          active ? "border-brand-600 bg-brand-50" : "border-line bg-surface hover:border-gray-400"
                        }`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="text-sm font-medium break-all text-gray-900">{model.id}</span>
                            <PriceBadge model={model} />
                          </span>
                          <span className="mt-0.5 block text-xs text-gray-500 tabular-nums">{priceText(model)}
                            {model.routedTo ? `. Google answers with ${model.routedTo}.` : ""}
                          </span>
                        </span>
                        {trying ? (
                          <span className="shrink-0 text-xs text-gray-500">Trying…</span>
                        ) : active ? (
                          <FiCheck aria-label="In use" className="size-4 shrink-0 text-brand-600" />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState title="No model matches" />
            )
          ) : (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          )}
          {query.data ? (
            <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
              <p className="m-0 max-w-[60ch] flex-1 basis-64 text-xs text-gray-500">
                {query.data.prices.syncedAt
                  ? `Prices and free marks come from Google's price page, last synced ${formatDayTime(query.data.prices.syncedAt)}. `
                  : "Google's price page could not be read yet, so no prices are shown. "}
                {query.data.keyTier
                  ? KEY_TIER[query.data.keyTier]
                  : "Free models have low limits, and are free only while your key's Google project has no billing set up."}{" "}
                Google may use free tier text to improve its products.
              </p>
              <Button size="sm" loading={sync.isLoading} onClick={() => sync.mutate()}>
                Sync now
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};

export default ModelSection;
