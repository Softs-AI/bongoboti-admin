import { FiCheck, FiXCircle } from "react-icons/fi";

/** The road of an order; several statuses can share a stop. */
const STEPS = [
  { label: "Placed", statuses: ["Pending"] },
  { label: "Confirmed", statuses: ["Confirmed", "Payment Received"] },
  { label: "Packaging", statuses: ["Packaging"] },
  { label: "On the way", statuses: ["Tracking Id Added", "Parcel Sent"] },
  { label: "Delivered", statuses: ["Delivered"] },
];

/** How far the order has come, or that it left the road. */
const OrderProgress = ({ status }: { status: string }) => {
  const current = STEPS.findIndex((step) => step.statuses.includes(status));

  if (current < 0)
    return status ? (
      <p className="flex items-center gap-2 text-sm font-medium text-gray-900">
        <FiXCircle aria-hidden className="size-4 shrink-0 text-red-700" />
        Not in delivery: {status}
      </p>
    ) : null;

  const isFinished = current === STEPS.length - 1;

  return (
    <ol aria-label="Order progress" className="m-0 flex list-none">
      {STEPS.map((step, index) => {
        const isDone = index < current || isFinished;
        const isCurrent = index === current;
        return (
          <li
            key={step.label}
            aria-current={isCurrent ? "step" : undefined}
            className="relative m-0 flex min-w-0 flex-1 flex-col items-center gap-2 text-center"
          >
            {index ? (
              <span
                aria-hidden
                className={`absolute top-3.5 right-1/2 h-0.5 w-full ${
                  index <= current ? "bg-brand-600" : "bg-gray-200"
                }`}
              />
            ) : null}
            <span
              aria-hidden
              className={`relative z-1 flex size-7 items-center justify-center rounded-full border-2 text-xs font-semibold tabular-nums ${
                isDone
                  ? "border-brand-600 bg-brand-600 text-white"
                  : isCurrent
                    ? "border-brand-600 bg-surface text-brand-600 outline-3 outline-brand-100"
                    : "border-gray-200 bg-surface text-gray-500"
              }`}
            >
              {isDone ? <FiCheck className="size-3.5" /> : index + 1}
            </span>
            <span
              className={`text-xs max-sm:text-2xs ${
                isCurrent
                  ? "font-semibold text-gray-900"
                  : isDone
                    ? "text-gray-700"
                    : "text-gray-500"
              }`}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export default OrderProgress;
