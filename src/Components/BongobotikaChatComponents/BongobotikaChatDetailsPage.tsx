import { ROUTES } from "@/Routes";
import { getBongobotikaChatDetailsApi } from "@/services/bongobotikaChatServices";
import { BongobotikaChatTurn } from "@/Types/bongobotikaChatTypes";
import { useQuery } from "@tanstack/react-query";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiCalendar,
  FiPackage,
  FiSearch,
} from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { formatChatDateTime } from "./BongobotikaChatsOverview";

const LANGUAGE_LABELS: Record<string, string> = {
  bn: "Bangla",
  en: "English",
  mixed: "Mixed",
};

const STATUS_STYLES: Record<BongobotikaChatTurn["status"], [string, string]> = {
  completed: ["Answered", "bg-emerald-50 text-emerald-700"],
  refused: ["Declined", "bg-amber-50 text-amber-700"],
  error: ["Failed", "bg-rose-50 text-rose-700"],
  aborted: ["Left mid-reply", "bg-gray-100 text-gray-600"],
};

/** Storefront address for a product, for checking what the customer saw. */
const STOREFRONT_URL = "https://bongoboti.com";

const BongobotikaChatDetailsPage = () => {
  const navigate = useNavigate();
  const { sessionId = "" } = useParams<{ sessionId: string }>();

  const { api, getKey } = getBongobotikaChatDetailsApi({ sessionId });
  const { data, isLoading } = useQuery(getKey(), api, {
    enabled: Boolean(sessionId),
    refetchOnWindowFocus: false,
  });

  const session = data?.result?.session;
  const turns = data?.result?.turns ?? [];
  const backToList = () => navigate(ROUTES.BONGOBOTIKA_CHATS({ page: 1 }));

  if (isLoading) return <SpinnerLoader />;

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-20 text-center">
        <FiAlertTriangle className="text-2xl text-gray-400" />
        <p className="text-sm text-gray-500">Conversation not found.</p>
        <button
          type="button"
          onClick={backToList}
          className="mt-2 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 shadow-sm hover:border-[#8a1538]/50"
        >
          Back to Bongobotika Chats
        </button>
      </div>
    );
  }

  const infoRows: [string, string][] = [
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
    ["Language", LANGUAGE_LABELS[session.language] ?? "—"],
    ["Device", session.device || "—"],
    ["Started", formatChatDateTime(session.startedAt)],
    ["Last active", formatChatDateTime(session.lastMessageAt)],
    ["Started on", session.landingPage || "—"],
    ["Session ID", session.sessionId],
    ["Visitor ID", session.visitorId || "—"],
  ];

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* -------------------------------- header -------------------------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <button
            type="button"
            onClick={backToList}
            className="mb-2 flex cursor-pointer items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-[#8a1538]"
          >
            <FiArrowLeft /> Back to Bongobotika Chats
          </button>
          <h1 className="line-clamp-2 text-lg font-semibold text-gray-900">
            {session.firstMessage || "Bongobotika conversation"}
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-[11px] font-medium text-gray-600">
          <FiCalendar /> {formatChatDateTime(session.startedAt)}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* ------------------------------ session info ----------------------------- */}
        <div className="h-fit rounded-xl border border-gray-200 bg-white p-3 shadow-sm lg:sticky lg:top-4">
          <p className="mb-2 text-sm font-semibold text-gray-900">Session</p>
          <dl className="flex flex-col gap-2">
            {infoRows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-[10px] font-semibold tracking-wider text-gray-400 uppercase">
                  {label}
                </dt>
                <dd className="text-xs break-all text-gray-800">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ------------------------------- transcript ------------------------------ */}
        <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-[#fcf7f8] p-3 shadow-sm lg:col-span-2">
          {turns.length ? (
            turns.map((turn) => <Turn key={turn._id} turn={turn} />)
          ) : (
            <p className="py-10 text-center text-sm text-gray-500">
              No messages recorded.
            </p>
          )}
        </div>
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
    <div className="flex flex-col gap-2">
      {/* Customer */}
      <div className="flex flex-col items-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#8a1538] px-3 py-2 text-sm whitespace-pre-line text-white">
          {turn.userMessage}
        </p>
        <span className="mt-0.5 text-[10px] text-gray-400">
          {formatChatDateTime(turn.createdAt)}
        </span>
      </div>

      {/* Bongobotika */}
      <div className="flex max-w-[85%] flex-col gap-2">
        {turn.assistantMessage || turn.errorMessage ? (
          <p className="rounded-2xl rounded-bl-sm border border-[#ecd8dd] bg-white px-3 py-2 text-sm whitespace-pre-line text-gray-800">
            {turn.assistantMessage || turn.errorMessage}
          </p>
        ) : null}

        {turn.products.length ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {turn.products.map((product, index) => (
              <a
                key={`${product.slug}-${index}`}
                href={`${STOREFRONT_URL}/product/${product.slug}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-2 rounded-lg border border-gray-200 bg-white p-2 transition hover:border-[#8a1538]/50"
              >
                <FiPackage className="mt-0.5 shrink-0 text-[#8a1538]" />
                <div className="min-w-0">
                  <p className="line-clamp-2 text-xs font-medium text-gray-900">
                    {product.name}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {[
                      product.code,
                      product.discountPrice != null
                        ? `৳ ${product.discountPrice.toLocaleString()}`
                        : null,
                      product.isAvailable === false ? "Out of stock" : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </a>
            ))}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
          <span className={`rounded-full px-2 py-0.5 font-medium ${statusTone}`}>
            {statusLabel}
          </span>
          {turn.latencyMs ? (
            <span className="text-gray-400">
              {(turn.latencyMs / 1000).toFixed(1)}s
            </span>
          ) : null}
          {searches.map((call, index) => (
            <span
              key={`s-${index}`}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
                call.isError
                  ? "bg-rose-50 text-rose-600"
                  : "bg-sky-50 text-sky-700"
              }`}
              title={call.isError ? "Search failed or found nothing" : "Catalogue search"}
            >
              <FiSearch /> {call.query}
            </span>
          ))}
          {lookups.length ? (
            <span className="text-gray-400">
              looked up {lookups.length} product
              {lookups.length === 1 ? "" : "s"}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default BongobotikaChatDetailsPage;
