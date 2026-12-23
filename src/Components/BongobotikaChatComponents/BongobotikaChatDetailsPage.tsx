import { getBongobotikaChatDetailsApi } from "@/services/bongobotikaChatServices";
import { BongobotikaChatTurn } from "@/Types/bongobotikaChatTypes";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import {
  Badge,
  DescriptionList,
  EmptyState,
  PageHeader,
  Panel,
  type Tone,
  formatTaka,
} from "@/Components/ui";
import { RecordPageState } from "../SettingsUI/SettingsUI";
import { formatChatDateTime, LANGUAGE_LABELS } from "./chatFormat";

const STATUS_STYLES: Record<BongobotikaChatTurn["status"], [string, Tone]> = {
  completed: ["Answered", "success"],
  refused: ["Declined", "warning"],
  error: ["Failed", "danger"],
  aborted: ["Left mid-reply", "neutral"],
};

/** Storefront address for a product, for checking what the customer saw. */
const STOREFRONT_URL = "https://bongoboti.com";

const BongobotikaChatDetailsPage = () => {
  const { sessionId = "" } = useParams<{ sessionId: string }>();

  const { api, getKey } = getBongobotikaChatDetailsApi({ sessionId });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    enabled: Boolean(sessionId),
    refetchOnWindowFocus: false,
  });

  const session = data?.result?.session;
  const turns = data?.result?.turns ?? [];

  if (!session)
    return (
      <RecordPageState
        title="Bongobotika conversation"
        error={
          isLoading
            ? undefined
            : isError
              ? "This conversation could not be loaded."
              : "Conversation not found."
        }
        onRetry={isError ? () => refetch() : undefined}
      />
    );

  const infoRows: [string, string | undefined][] = [
    [
      "Customer",
      session.user
        ? [session.user.name, session.user.mobileNumber || session.user.email]
            .filter(Boolean)
            .join(" · ")
        : "Guest",
    ],
    ["Messages", String(session.turnCount)],
    ["Products shown", String(session.productsShownCount)],
    ["Language", LANGUAGE_LABELS[session.language] ?? "–"],
    ["Device", session.device],
    ["Started", formatChatDateTime(session.startedAt)],
    ["Last active", formatChatDateTime(session.lastMessageAt)],
    ["Started on", session.landingPage],
    ["Session ID", session.sessionId],
    ["Visitor ID", session.visitorId],
  ];

  return (
    <div>
      <PageHeader
        title={
          <span className="line-clamp-2">
            {session.firstMessage || "Bongobotika conversation"}
          </span>
        }
        description={`Started ${formatChatDateTime(session.startedAt)}`}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* ------------------------------- transcript ------------------------------ */}
        <section
          aria-label="Conversation"
          className="min-w-0 rounded-lg border border-line bg-surface px-4 py-6 shadow-panel sm:px-6"
        >
          {turns.length ? (
            <div className="mx-auto flex max-w-3xl flex-col gap-8">
              {turns.map((turn) => (
                <Turn key={turn._id} turn={turn} />
              ))}
            </div>
          ) : (
            <EmptyState title="No messages recorded" />
          )}
        </section>

        {/* ------------------------------ session info ----------------------------- */}
        <Panel title="Session" className="xl:sticky xl:top-0">
          <DescriptionList
            className="sm:grid-cols-2 xl:grid-cols-1"
            items={infoRows.map(([label, value]) => ({
              key: label,
              label,
              value,
            }))}
          />
        </Panel>
      </div>
    </div>
  );
};

const Turn = ({ turn }: { turn: BongobotikaChatTurn }) => {
  const [statusLabel, statusTone] = STATUS_STYLES[turn.status];
  const searches = turn.toolCalls.filter(
    (call) => call.name === "search_products" && call.query,
  );
  const lookups = turn.toolCalls.filter(
    (call) => call.name === "get_product_details" && call.slug,
  );

  return (
    <article className="flex flex-col gap-4">
      {/* Customer */}
      <div className="flex flex-col items-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-gray-100 px-3.5 py-2 text-sm break-words whitespace-pre-line text-gray-900">
          {turn.userMessage}
        </p>
        <span className="mt-1 text-xs text-gray-500">
          {formatChatDateTime(turn.createdAt)}
        </span>
      </div>

      {/* Bongobotika */}
      <div className="flex flex-col gap-2.5">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
          <span className="font-semibold text-gray-900">Bongobotika</span>
          {turn.status === "completed" ? (
            <span>{statusLabel}</span>
          ) : (
            <Badge tone={statusTone}>{statusLabel}</Badge>
          )}
          {turn.latencyMs ? (
            <span className="tabular-nums">
              in {(turn.latencyMs / 1000).toFixed(1)}s
            </span>
          ) : null}
        </p>

        {searches.length || lookups.length ? (
          <ul className="m-0 grid list-none grid-cols-1 gap-1 border-l-2 border-line pl-3 text-xs text-gray-500">
            {searches.map((call, index) => (
              <li
                key={`s-${index}`}
                className={`m-0 ${call.isError ? "text-red-700" : ""}`}
              >
                {call.isError
                  ? "Search failed or found nothing: "
                  : "Searched the catalogue: "}
                <span
                  className={
                    call.isError ? "font-medium" : "font-medium text-gray-700"
                  }
                >
                  {call.query}
                </span>
              </li>
            ))}
            {lookups.length ? (
              <li className="m-0">
                Looked up {lookups.length} product
                {lookups.length === 1 ? "" : "s"}
              </li>
            ) : null}
          </ul>
        ) : null}

        {turn.assistantMessage || turn.errorMessage ? (
          <p
            className={`text-sm leading-6 break-words whitespace-pre-line ${
              turn.assistantMessage ? "text-gray-900" : "text-red-700"
            }`}
          >
            {turn.assistantMessage || turn.errorMessage}
          </p>
        ) : null}

        {turn.products.length ? (
          <ul className="m-0 list-none divide-y divide-line rounded-md border border-line">
            {turn.products.map((product, index) => (
              <li key={`${product.slug}-${index}`} className="m-0">
                <a
                  href={`${STOREFRONT_URL}/product/${product.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-4 px-3 py-2 transition-colors hover:bg-gray-50"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-ui font-medium text-gray-900">
                      {product.name}
                    </span>
                    <span className="block text-xs text-gray-500">
                      {[
                        product.code,
                        product.isAvailable === false ? "Out of stock" : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                  {product.discountPrice != null ? (
                    <span className="shrink-0 text-ui text-gray-900 tabular-nums">
                      {formatTaka(product.discountPrice, 2)}
                    </span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
};

export default BongobotikaChatDetailsPage;
