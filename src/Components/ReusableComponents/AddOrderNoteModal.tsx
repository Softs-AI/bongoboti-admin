import { FormDialog, FormSection, TextAreaField } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminAddOrderNoteApi } from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";

interface Props {
  handleClose: () => void;
  orderDetails?: AdminSingleOrderDetails;
}

const AddOrderNoteModal = ({ handleClose, orderDetails }: Props) => {
  const queryClient = useQueryClient();
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [note, setNote] = useState("");

  const { api: addNoteApi } = adminAddOrderNoteApi();
  const { mutateAsync: addNoteMutateAsync, isLoading } = useMutation(
    addNoteApi,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["getAdminOrdersListApi"]);
        queryClient.invalidateQueries(["getTodaysOrderSummeryApi"]);
        queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
        handleClose();
      },
    },
  );

  const handleAddOrderNote = () => {
    toast.promise(
      addNoteMutateAsync({
        orderId: orderDetails?.orderId,
        name: userDetails?.name,
        message: note,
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
      size="sm"
      title="Add note"
      description={
        orderDetails?.orderId ? `Order ${orderDetails.orderId}` : undefined
      }
      submitLabel="Save note"
      onSubmit={handleAddOrderNote}
      saving={isLoading}
    >
      <FormSection>
        <TextAreaField
          label="Note"
          required
          autoFocus
          rows={5}
          helper="Enter saves the note."
          value={note}
          onChange={(event) => setNote(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !isLoading) handleAddOrderNote();
          }}
        />
      </FormSection>
    </FormDialog>
  );
};

export default AddOrderNoteModal;
