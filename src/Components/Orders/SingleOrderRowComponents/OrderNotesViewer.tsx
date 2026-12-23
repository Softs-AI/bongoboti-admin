import { Button } from "@/Components/ui";
import { AdminNote } from "@/Types/adminOrdersTypes";
import { useState } from "react";
import { formatOrderDate } from "./orderRowHelpers";

const PREVIEW_COUNT = 2;
/** About what fits on two lines of the narrowest place this shows in. */
const PREVIEW_LENGTH = 70;

const isLong = ({ message }: AdminNote) =>
  message.length > PREVIEW_LENGTH || message.includes("\n");

/** Notes of an order, with who wrote them and when; long lists open in place. */
const OrderNotesViewer = ({ notes }: { notes?: AdminNote[] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const all = notes?.filter((note) => note.message) ?? [];
  if (!all.length) return <p className="text-ui text-gray-500">No notes</p>;

  const shown = isOpen ? all : all.slice(0, PREVIEW_COUNT);
  const canOpen = all.length > PREVIEW_COUNT || all.some(isLong);

  return (
    <div className="text-ui">
      <ul className="m-0 list-none divide-y divide-line">
        {shown.map((note) => (
          <li key={note._id} className="m-0 py-2 first:pt-0 last:pb-0">
            <p
              className={`break-words text-gray-900 ${
                isOpen ? "whitespace-pre-wrap" : "line-clamp-2"
              }`}
            >
              {note.message}
            </p>
            <p className="mt-0.5 text-xs text-gray-500">
              {note.name || "Unknown"}, {formatOrderDate(note.time)}
            </p>
          </li>
        ))}
      </ul>
      {canOpen ? (
        <Button
          size="sm"
          variant="ghost"
          aria-expanded={isOpen}
          className="mt-1 -ml-2.5"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen
            ? "Show less"
            : all.length > PREVIEW_COUNT
              ? `Show all ${all.length} notes`
              : "Show full note"}
        </Button>
      ) : null}
    </div>
  );
};

export default OrderNotesViewer;
