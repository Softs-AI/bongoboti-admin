import { AdminNote } from "@/Types/adminOrdersTypes";

const getInitials = (name?: string) => {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  const first = parts[0]?.[0] ?? "";
  const last = parts[1]?.[0] ?? "";
  return `${first}${last}`.toUpperCase() || "?";
};

const getFirstName = (name?: string) => (name ? name.split(" ")[0] : "");

const formatDateTime = (time: string) =>
  new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(time));

const OrderNotesViewer = ({ notes }: { notes: AdminNote[] }) => {
  if (!notes?.length)
    return <span className="italic text-gray-500">No notes</span>;

  return (
    <div className="w-full max-h-40 overflow-y-auto pr-1">
      <div className="flex flex-col gap-2">
        {notes?.map(
          (note: AdminNote, index: number) =>
            index > 0 && (
              <div key={note?._id} className="flex items-start flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <div className="ml-0 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-200 text-[10px] font-semibold uppercase text-slate-700">
                      {getInitials(note?.name)}
                    </div>
                    <div className="text-[11px] font-semibold leading-none text-slate-700">
                      {getFirstName(note?.name)}
                    </div>
                  </div>
                  <div className="whitespace-nowrap text-[10px] text-slate-500 italic">
                    {formatDateTime(note.time)}
                  </div>
                </div>
                <div className="min-w-0">
                  <div
                    className="max-w-full rounded-2xl bg-slate-100 px-2 py-1 text-[12px] leading-snug text-slate-800 whitespace-pre-wrap break-words ml-1"
                    title={formatDateTime(note.time)}
                  >
                    {note?.message}
                  </div>
                </div>
              </div>
            )
        )}
      </div>
    </div>
  );
};

export default OrderNotesViewer;
