import { Motif } from "@/Components/ui";

const SIZES = {
  sm: "size-7 rounded-md text-xs",
  lg: "size-11 rounded-lg text-base",
};

/** Dalal Chat's own sign: the brand weave with its initial. */
const AssistantMark = ({ size = "sm" }: { size?: keyof typeof SIZES }) => (
  <span
    aria-hidden
    className={`relative grid shrink-0 place-items-center overflow-hidden bg-brand-600 font-semibold text-white ${SIZES[size]}`}
  >
    <Motif size={size === "lg" ? 16 : 11} className="text-white/20" />
    <span className="relative">D</span>
  </span>
);

export default AssistantMark;
