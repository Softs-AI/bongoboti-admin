import { AdminNote } from "@/Types/adminOrdersTypes";
import { formatOrderDate } from "./orderRowHelpers";

/** Notes added after the first one; the first is shown with the customer. */
const OrderNotesViewer = ({ notes }: { notes: AdminNote[] }) => {
  if (!notes?.length)
    return <span className="text-xs text-gray-500">No notes</span>;

  return (
    <ul className="m-0 max-h-60 list-none divide-y divide-line overflow-y-auto">
      {notes.map(
        (note: AdminNote, index: number) =>
          index > 0 && (
            <li key={note?._id} className="mb-0 py-2 first:pt-0 last:pb-0">
              <p className="flex items-baseline justify-between gap-3 text-xs">
                <span className="font-medium text-gray-900">
                  {note?.name || "Unknown"}
                </span>
                <span className="whitespace-nowrap text-gray-500">
                  {formatOrderDate(note.time)}
                </span>
              </p>
              <p className="mt-0.5 text-xs break-words whitespace-pre-wrap text-gray-700">
                {note?.message}
              </p>
            </li>
          ),
      )}
    </ul>
  );
};

export default OrderNotesViewer;
