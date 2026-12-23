import { Button } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { SingleIncompleteOrderDetails } from "@/Types/adminOrdersTypes";
import { adminAddIncompleteOrderNoteApi } from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import AdminFormModal, { FormActions, FormField } from "./AdminFormModal";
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
    <AdminFormModal
      title="Add note"
      subtitle={
        orderDetails
          ? [orderDetails.name, orderDetails.phoneNumber]
              .filter(Boolean)
              .join(", ")
          : undefined
      }
      maxWidth="max-w-lg"
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleAddOrderNote}
          isSaving={isLoading}
          disabled={!note.trim()}
          saveLabel="Save note"
        />
      }
    >
      <FormField
        label="What happened with this customer?"
        hint="Enter saves. Shift + Enter starts a new line."
      >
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
          className={getFieldClass(false, "h-28 resize-y px-3 py-2")}
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {QUICK_NOTES.map((quick) => (
            <Button key={quick} size="sm" onClick={() => setNote(quick)}>
              {quick}
            </Button>
          ))}
        </div>
      </FormField>
    </AdminFormModal>
  );
};

export default AddNoteToIncompleteOrderModal;
