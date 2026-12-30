import { Badge, Button, type Tone } from "@/Components/ui";
import type { AssistantActionCard } from "@/services/assistantServices";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiArrowRight } from "react-icons/fi";
import { describeAssistantError } from "./assistantHelpers";

interface ActionConfirmCardProps {
  action: AssistantActionCard;
  onAnswer: (decision: "yes" | "no") => Promise<void>;
  onNavigate: (path: string) => void;
}

const STATUS: Record<AssistantActionCard["status"], { label: string; tone: Tone }> = {
  pending: { label: "আপনার অনুমতি লাগবে", tone: "warning" },
  done: { label: "হয়ে গেছে", tone: "success" },
  declined: { label: "করা হয়নি", tone: "neutral" },
  failed: { label: "করা যায়নি", tone: "danger" },
  expired: { label: "সময় শেষ", tone: "neutral" },
};

/**
 * A change Dalal Chat prepared. Nothing has happened yet: it runs only on হ্যাঁ.
 * The values are the real ones, from the server; the AI never sees this card.
 */
export default function ActionConfirmCard({
  action,
  onAnswer,
  onNavigate,
}: ActionConfirmCardProps) {
  const [busy, setBusy] = useState<"yes" | "no" | null>(null);
  const pending = action.status === "pending";
  const status = STATUS[action.status];
  const items = action.items ?? [];

  const answer = async (decision: "yes" | "no") => {
    if (busy) return;
    setBusy(decision);
    try {
      await onAnswer(decision);
    } catch (error) {
      toast.error(describeAssistantError(error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <section
      aria-label={action.title}
      className="mt-3 overflow-hidden rounded-lg border border-line bg-surface shadow-panel"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <h3
          className={`text-sm font-semibold ${action.danger ? "text-red-700" : "text-gray-900"}`}
        >
          {action.title}
        </h3>
        <Badge dot tone={status.tone}>
          {status.label}
        </Badge>
      </header>

      {action.fields.length > 0 ? (
        <dl className="m-0 grid grid-cols-[minmax(6rem,auto)_1fr] gap-x-4 gap-y-1.5 px-4 py-3 text-sm">
          {action.fields.map((field) => (
            <div key={field.label} className="contents">
              <dt className="font-normal text-gray-500">{field.label}</dt>
              <dd className="m-0 min-w-0 break-words whitespace-pre-wrap text-gray-900">
                {field.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {items.length > 0 ? (
        <ul className="m-0 max-h-72 list-none divide-y divide-line overflow-y-auto border-t border-line p-0">
          {items.map((item, index) => (
            <li
              key={`${item.title}-${index}`}
              className={`mb-0 px-4 py-2 text-sm ${item.skip ? "text-gray-500" : "text-gray-900"}`}
            >
              <span className={item.skip ? "line-through" : "font-medium"}>{item.title}</span>
              {item.detail ? (
                <span className="block text-xs text-gray-500">{item.detail}</span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {pending ? (
        <footer className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
          <Button
            variant={action.danger ? "danger" : "primary"}
            loading={busy === "yes"}
            disabled={busy !== null}
            onClick={() => void answer("yes")}
          >
            হ্যাঁ, করুন
          </Button>
          <Button
            loading={busy === "no"}
            disabled={busy !== null}
            onClick={() => void answer("no")}
          >
            না
          </Button>
          <span className="text-xs text-gray-500">হ্যাঁ চাপার আগে কিছুই বদলাবে না।</span>
        </footer>
      ) : action.adminPath && action.status === "done" ? (
        <footer className="border-t border-line px-4 py-2.5">
          <button
            type="button"
            onClick={() => onNavigate(action.adminPath!)}
            className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            পেজে দেখুন <FiArrowRight aria-hidden className="size-3.5" />
          </button>
        </footer>
      ) : null}
    </section>
  );
}
