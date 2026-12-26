import { ReactNode } from "react";

/** One slim line above the messages, with its action on the right at any width. */
const ConversationNotice = ({
  tone = "neutral",
  icon,
  title,
  action,
  children,
}: {
  tone?: "neutral" | "warning";
  icon: ReactNode;
  title: string;
  action?: ReactNode;
  children?: ReactNode;
}) => (
  <div
    role="status"
    className={`flex shrink-0 items-center gap-3 border-b px-3 py-2.5 @3xl:px-5 ${
      tone === "warning" ? "border-amber-200 bg-amber-50" : "border-line bg-gray-50"
    }`}
  >
    <span
      aria-hidden
      className={`grid size-9 shrink-0 place-items-center rounded-full bg-white shadow-control [&_svg]:size-4 ${
        tone === "warning" ? "text-amber-600" : "text-gray-500"
      }`}
    >
      {icon}
    </span>
    <div className="min-w-0 flex-1">
      <p className="m-0 text-ui font-semibold text-gray-900">{title}</p>
      {children ? <p className="m-0 mt-0.5 text-xs wrap-anywhere text-gray-700">{children}</p> : null}
    </div>
    {action ? <div className="shrink-0">{action}</div> : null}
  </div>
);

export default ConversationNotice;
