import { Tone } from "@/Components/ui";
import { ConductKind, CustomerConduct } from "@/Types/messengerTypes";

export const KINDS: Record<ConductKind, { label: string; tone: Tone }> = {
  rude: { label: "Rude", tone: "warning" },
  insult: { label: "Insult", tone: "danger" },
  sexual: { label: "Sexual", tone: "danger" },
  hate: { label: "Hate", tone: "danger" },
  threat: { label: "Threat or violence", tone: "danger" },
};

/** The same limits as the report's counts in the backend's messenger/reviews.ts. */
export const ratingOf = (rating: number): { label: string; tone: Tone } =>
  rating >= 90
    ? { label: "Polite", tone: "success" }
    : rating >= 60
      ? { label: "Mixed", tone: "warning" }
      : { label: "Difficult", tone: "danger" };

export const kindsText = (kinds: CustomerConduct["kinds"]) =>
  kinds.map(({ kind, count }) => `${KINDS[kind].label} ${count}×`).join(", ");
