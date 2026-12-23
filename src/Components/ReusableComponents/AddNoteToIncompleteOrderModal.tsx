import {
  Button,
  FormDialog,
  FormSection,
  TextAreaField,
} from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { SingleIncompleteOrderDetails } from "@/Types/adminOrdersTypes";
import { adminAddIncompleteOrderNoteApi } from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";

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
        error: "The note could not be added",
        loading: "Adding note",
      },
      { id: "update-delivery-note" },
    );
  };

  return (
    <FormDialog
      open
      onClose={handleClose}
      title="Add note"
      description={
        orderDetails
          ? [orderDetails.name, orderDetails.phoneNumber]
              .filter(Boolean)
              .join(", ")
          : undefined
      }
      submitLabel="Save note"
      onSubmit={handleAddOrderNote}
      saving={isLoading}
      submitDisabled={!note.trim()}
    >
      <FormSection>
        <TextAreaField
          label="What happened with this customer?"
          helper="Enter saves. Shift + Enter starts a new line."
          autoFocus
          rows={4}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleAddOrderNote();
            }
          }}
        />
        <div className="flex flex-wrap gap-1.5">
          {QUICK_NOTES.map((quick) => (
            <Button key={quick} size="sm" onClick={() => setNote(quick)}>
              {quick}
            </Button>
          ))}
        </div>
      </FormSection>
    </FormDialog>
  );
};

export default AddNoteToIncompleteOrderModal;
