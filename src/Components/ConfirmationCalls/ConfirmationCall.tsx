import { Badge, Button, formatTaka } from "@/Components/ui";
import { callAboutOrder } from "@/services/callServices";
import { MESSENGER_KEY } from "@/services/messengerServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ReactNode } from "react";
import toast from "react-hot-toast";
import { FiPhoneCall } from "react-icons/fi";
import { errorText } from "../Assistant/settings/errorText";
import { timeAgo } from "../IncompleteOrdersComponents/incompleteOrderUtils";
import { CallableOrder, isBeingCalled, stageOf } from "./callState";
import { confirmDialog } from "../ui/overlay/confirm";

type Tone = "success" | "danger" | "warning" | "info" | "neutral";

const RESULTS: Record<string, { label: string; tone: Tone }> = {
  CONFIRMED: { label: "Confirmed by phone", tone: "success" },
  CONFIRMED_CHAT: { label: "Confirmed in Messenger", tone: "success" },
  CANCELLED: { label: "Cancelled by phone", tone: "danger" },
  HOLD: { label: "Wants a person to call", tone: "warning" },
  NO_ANSWER: { label: "No answer", tone: "warning" },
  REJECTED: { label: "Call declined", tone: "warning" },
  UNREACHABLE: { label: "Phone unreachable", tone: "warning" },
  FAILED: { label: "Call failed", tone: "danger" },
};
const RESULT_TEXT: Record<Tone, string> = {
  success: "text-emerald-700",
  danger: "text-red-700",
  warning: "text-amber-700",
  info: "text-blue-700",
  neutral: "text-gray-500",
};

interface Props {
  order: CallableOrder;
  isPending: boolean;
  /** An order on the Orders page, not a Messenger draft. */
  placed?: boolean;
  onPlaced?: () => void;
  className?: string;
  /** Two short lines for a table cell: this with the button, then the result. */
  beside?: ReactNode;
}

/** What the customer said in the automatic call, and a button to call. */
const ConfirmationCall = ({ order, isPending, placed = false, onPlaced, className = "", beside }: Props) => {
  const queryClient = useQueryClient();
  const call = order.confirmationCall?.ref ? order.confirmationCall : undefined;
  const isActive = isBeingCalled(order);
  const stage = stageOf(call?.status);
  const result = stage
    ? { label: isActive ? stage : "Call did not go through", tone: (isActive ? "info" : "danger") as Tone }
    : (RESULTS[call?.status ?? ""] ?? { label: "Answered, chose nothing", tone: "warning" as Tone });

  const place = useMutation({
    mutationFn: () => callAboutOrder(order._id, placed),
    onSuccess: () => {
      toast.success("Calling the customer.");
      void queryClient.invalidateQueries({ queryKey: [MESSENGER_KEY] });
      onPlaced?.();
    },
    onError: (cause) => {
      toast.error(errorText(cause), { duration: 8000 });
      onPlaced?.();
    },
  });

  const ask = async () => {
    const amount = order.totalAmount ? ` of ${formatTaka(order.totalAmount)}` : "";
    const confirmed = await confirmDialog({
      title: `Call ${order.phoneNumber}?`,
      description: `A voice asks ${order.name || "the customer"} to confirm this order${amount}.`,
      confirmLabel: "Call now",
    });
    if (confirmed) place.mutate();
  };

  if (!call && !isPending) return beside ?? null;

  if (beside) {
    const ago = call ? timeAgo(call.at) : "";
    return (
      <div className={className}>
        <div className="flex items-center gap-1">
          {beside}
          {isPending && !isActive ? (
            <Button
              size="sm"
              variant="ghost"
              className="-my-1"
              icon={<FiPhoneCall aria-hidden />}
              loading={place.isLoading}
              onClick={() => void ask()}
            >
              {call ? "Call again" : "Call to confirm"}
            </Button>
          ) : null}
        </div>
        {call ? (
          <p
            className="mt-1 truncate text-xs text-gray-500"
            title={[`${result.label}, ${ago}`, call.status === "FAILED" ? call.reason : ""].filter(Boolean).join(". ")}
          >
            <span className={`font-medium ${RESULT_TEXT[result.tone]}`}>{result.label}</span>
            {/* The largest unit is enough here; the title has the rest. */}
            {ago ? `, ${ago.replace(/^(\d+\s?[a-z]+) \d+\s?[a-z]+(?= ago)/, "$1")}` : ""}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {call ? (
        <>
          <Badge tone={result.tone}>{result.label}</Badge>
          <span className="text-xs text-gray-500">{timeAgo(call.at)}</span>
        </>
      ) : null}
      {isPending && !isActive ? (
        <Button size="sm" variant="ghost" icon={<FiPhoneCall aria-hidden />} loading={place.isLoading} onClick={() => void ask()}>
          {call ? "Call again" : "Call to confirm"}
        </Button>
      ) : null}
      {call?.status === "FAILED" && call.reason ? (
        <span className="text-xs break-words text-gray-500">{call.reason}</span>
      ) : null}
    </div>
  );
};

export default ConfirmationCall;
