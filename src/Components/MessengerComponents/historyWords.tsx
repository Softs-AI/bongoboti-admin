import { formatDayTime, Tone } from "@/Components/ui";
import { TimelineEvent, TimelineProduct } from "@/Types/messengerTypes";
import { ReactNode } from "react";
import {
  FiAlertTriangle,
  FiCheck,
  FiClock,
  FiCornerUpLeft,
  FiEdit2,
  FiEye,
  FiMessageSquare,
  FiPhoneCall,
  FiPhoneMissed,
  FiShoppingBag,
  FiTag,
  FiTruck,
  FiUser,
  FiX,
} from "react-icons/fi";
import { stageOf } from "../ConfirmationCalls/callState";
import { formatDuration } from "./messengerUtils";

export const OUTCOMES: Record<TimelineProduct["outcome"], { label: string; tone: Tone }> = {
  ordered: { label: "Ordered", tone: "success" },
  cancelled: { label: "Ordered, did not go through", tone: "danger" },
  in_draft: { label: "In the draft now", tone: "info" },
  not_ordered: { label: "Chosen, not ordered", tone: "warning" },
  asked_only: { label: "Only asked about", tone: "neutral" },
};

const CALLS: Record<string, { title: string; tone: Tone }> = {
  CONFIRMED: { title: "Answered the call and confirmed", tone: "success" },
  CANCELLED: { title: "Answered the call and cancelled", tone: "danger" },
  HOLD: { title: "Answered the call and asked for a person", tone: "warning" },
  NO_ANSWER: { title: "Did not answer the call", tone: "warning" },
  REJECTED: { title: "Declined the call", tone: "warning" },
  UNREACHABLE: { title: "Phone could not be reached", tone: "warning" },
  FAILED: { title: "The call could not be made", tone: "danger" },
  LOST: { title: "Called, but no result came back", tone: "neutral" },
};

const callWords = (call: NonNullable<TimelineEvent["call"]>) => {
  if (call.active) return { title: stageOf(call.status) ?? "Calling", tone: "info" as Tone };
  return CALLS[call.status] ?? { title: "Answered the call but chose nothing", tone: "warning" as Tone };
};

/** Which words of a shop or courier status are good or bad news. */
const stepTone = (text: string): Tone =>
  /cancel|fail|return|refund|hold/i.test(text) ? "danger" : /confirmed|\bdelivered/i.test(text) ? "success" : "neutral";

interface Words {
  title: string;
  icon: ReactNode;
  tone: Tone;
  /** One line under the title. */
  detail?: string;
}

/** How an event reads in the history. */
export const wordsFor = (event: TimelineEvent): Words => {
  const { text } = event;
  switch (event.kind) {
    case "started":
      return { title: "Wrote to the Page for the first time", icon: <FiMessageSquare />, tone: "neutral" };
    case "shown":
      return { title: "Was shown products", icon: <FiEye />, tone: "neutral" };
    case "asked":
      return { title: "Replied to a product", icon: <FiCornerUpLeft />, tone: "neutral", detail: text && `“${text}”` };
    case "priced":
      return { title: "Was told the price", icon: <FiTag />, tone: "neutral" };
    case "chose":
      return { title: "Chose to order", icon: <FiShoppingBag />, tone: "brand" };
    case "changed":
      return { title: "Changed the order", icon: <FiEdit2 />, tone: "brand" };
    case "dropped":
      return { title: "Staff removed the draft", icon: <FiX />, tone: "danger", detail: "No order was made from it." };
    case "ordered":
      return {
        title: "Order placed",
        icon: <FiCheck />,
        tone: "success",
        detail:
          event.confirmedBy === "chat"
            ? "The customer confirmed in Messenger."
            : event.confirmedBy === "call"
              ? "The customer confirmed by phone."
              : undefined,
      };
    case "step":
      return { title: text ?? "", icon: <FiTruck />, tone: stepTone(text ?? "") };
    case "call_asked":
      return { title: "Asked for a call", icon: <FiClock />, tone: "info", detail: `Planned for ${formatDayTime(event.callAt)}` };
    case "needs_person":
      return { title: "Needed a person", icon: <FiUser />, tone: "warning", detail: text };
    case "call": {
      const call = event.call!;
      const words = callWords(call);
      const isMissed = ["NO_ANSWER", "REJECTED", "UNREACHABLE"].includes(call.status);
      const detail = [
        call.auto === undefined ? "" : call.auto ? "Automatic call" : "Called by staff",
        call.talkSeconds ? `${formatDuration(call.talkSeconds)} on the phone` : "",
        call.status === "FAILED" ? call.reason : "",
      ];
      return {
        ...words,
        icon: call.status === "FAILED" ? <FiAlertTriangle /> : isMissed ? <FiPhoneMissed /> : <FiPhoneCall />,
        detail: detail.filter(Boolean).join(" · "),
      };
    }
  }
};
