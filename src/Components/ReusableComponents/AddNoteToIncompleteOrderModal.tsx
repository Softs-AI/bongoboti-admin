import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { SingleIncompleteOrderDetails } from "@/Types/adminOrdersTypes";
import { adminAddIncompleteOrderNoteApi } from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit3, FiX } from "react-icons/fi";
import { getFieldClass } from "./formFieldStyles";

interface Props {
  handleClose: () => void;
  orderDetails?: SingleIncompleteOrderDetails;
  /** Called after the note is saved, e.g. to refetch the list. */
  onNoteAdded?: () => void;
}

const QUICK_NOTES = [
  "Called, no answer",
  "Customer will order later",
  "Wrong number",
  "Asked for a discount",
];

const AddNoteToIncompleteOrderModal = ({
  handleClose,
  orderDetails,
  onNoteAdded,
}: Props) => {
  const queryClient = useQueryClient();
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [note, setNote] = useState<string>("");

  const { api: addNoteApi } = adminAddIncompleteOrderNoteApi();
  const { mutateAsync: addNoteMutateAsync, isLoading } = useMutation(
    addNoteApi,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["getAdminOrdersListApi"]);
        queryClient.invalidateQueries(["getTodaysOrderSummeryApi"]);
        queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
        onNoteAdded?.();
        handleClose();
      },
    },
  );

  const handleAddOrderNote = () => {
    const message = note.trim();
    if (!message) {
      toast.error("Write a note first");
      return;
    }
    toast.promise(
      addNoteMutateAsync({
        orderId: orderDetails?._id,
        name: userDetails?.name,
        message,
      }),
      {
        success: "Note added",
        error: "Error adding note",
        loading: "Adding note",
      },
      { id: "update-delivery-note" },
    );
  };

  return (
    <div className="w-[92vw] max-w-lg overflow-hidden rounded-2xl bg-white text-left shadow-2xl">
      <header className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-full bg-[#8a1538]/10 text-[#8a1538]">
            <FiEdit3 />
          </span>
          <div>
            <h2 className="text-base font-semibold text-gray-900">Add note</h2>
            {orderDetails ? (
              <p className="text-xs text-gray-500">
                {orderDetails.name} · {orderDetails.phoneNumber}
              </p>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="flex size-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
        >
          <FiX />
        </button>
      </header>

      <div className="space-y-3 px-5 py-4">
        <textarea
          autoFocus
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleAddOrderNote();
            }
          }}
          placeholder="What happened with this customer?"
          className={getFieldClass(false, "h-28 resize-y px-3 py-2")}
        />
        <div className="flex flex-wrap gap-1.5">
          {QUICK_NOTES.map((quick) => (
            <button
              key={quick}
              type="button"
              onClick={() => setNote(quick)}
              className="rounded-full border border-gray-200 px-2.5 py-1 text-[11px] font-medium text-gray-600 transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/5 hover:text-[#8a1538]"
            >
              {quick}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-gray-400">
          Enter to save · Shift + Enter for a new line
        </p>
      </div>

      <footer className="flex justify-end gap-2 border-t border-gray-100 bg-gray-50/60 px-5 py-3">
        <button
          type="button"
          onClick={handleClose}
          className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleAddOrderNote}
          disabled={isLoading || !note.trim()}
          className="rounded-lg bg-[#8a1538] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#881733] disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {isLoading ? "Saving..." : "Save note"}
        </button>
      </footer>
    </div>
  );
};

export default AddNoteToIncompleteOrderModal;
