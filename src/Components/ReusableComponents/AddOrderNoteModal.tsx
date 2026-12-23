import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminAddOrderNoteApi } from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import AdminFormModal, { FormActions, FormField } from "./AdminFormModal";
import { getFieldClass } from "./formFieldStyles";

interface Props {
  handleClose: () => void;
  orderDetails?: AdminSingleOrderDetails;
}

const AddOrderNoteModal = ({ handleClose, orderDetails }: Props) => {
  const queryClient = useQueryClient();
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [deliveryCost, setDeliveryCost] = useState<string>("");

  const { api: addNoteApi } = adminAddOrderNoteApi();
  const { mutateAsync: addNoteMutateAsync, isLoading } = useMutation(addNoteApi, {
    onSuccess: () => {
      queryClient.invalidateQueries(["getAdminOrdersListApi"]);
      queryClient.invalidateQueries(["getTodaysOrderSummeryApi"]);
      queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
      handleClose();
    },
  });

  const handleAddOrderNote = () => {
    const data = {
      orderId: orderDetails?.orderId,
      name: userDetails?.name,
      message: deliveryCost,
    };
    toast.promise(
      addNoteMutateAsync(data),
      {
        success: "Note Added Successful",
        error: "Error add note",
        loading: "Adding New Note",
      },
      {
        id: "update-delivery-note",
      },
    );
  };

  return (
    <AdminFormModal
      title="Add note"
      subtitle={
        orderDetails?.orderId ? `Order ${orderDetails.orderId}` : undefined
      }
      maxWidth="max-w-lg"
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleAddOrderNote}
          isSaving={isLoading}
          saveLabel="Save note"
        />
      }
    >
      <FormField label="Note" required>
        <textarea
          autoFocus
          className={getFieldClass(false, "h-28 resize-y px-3 py-2")}
          onChange={(e) => setDeliveryCost(e.target.value)}
          value={deliveryCost}
          required
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleAddOrderNote();
            }
          }}
        />
      </FormField>
    </AdminFormModal>
  );
};

export default AddOrderNoteModal;
