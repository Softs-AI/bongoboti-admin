import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminAddOrderNoteApi } from "@/services/adminOrdersServices";
import { adminSendSingleMessageApi } from "@/services/smsService";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/utils/apiError";
import AdminFormModal, { FormActions, FormField } from "./AdminFormModal";
import { getFieldClass } from "./formFieldStyles";

interface Props {
  handleClose: () => void;
  orderDetails?: AdminSingleOrderDetails;
}

const SendSingleSmsModal = ({ handleClose, orderDetails }: Props) => {
  const defaultText = `Assalamualaikum\n"Bongoboti" Theke order confirmation er jonno apnake call deya hoyeche\nApnar response na thakay apnar order ta confirm hoi nai.\nOrder confirm korte 01XXX-XXXXXX number e call korun\nThank You`;

  const queryClient = useQueryClient();
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [deliveryCost, setDeliveryCost] = useState<string>(defaultText);

  const { api: updateOrderDeliveryCostApi } = adminSendSingleMessageApi();
  const {
    mutateAsync: updateOrderDeliveryCostMutateAsync,
    isLoading: isSending,
  } = useMutation(
    updateOrderDeliveryCostApi,
    {
      onSuccess: () => {
        handleAddOrderNote();
        // queryClient.invalidateQueries(["getAdminOrdersListApi"]);
        // queryClient.invalidateQueries(["getTodaysOrderSummeryApi"]);
        // queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
        // handleClose();
      },
    },
  );

  const { api: addNoteApi } = adminAddOrderNoteApi();
  const { mutateAsync: addNoteMutateAsync, isLoading: isAddingNote } = useMutation(addNoteApi, {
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
      message: "SMS Send For Confirmation",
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

  const handleUpdateOrderTrackingId = () => {
    const data = {
      mobileNumber: orderDetails?.phoneNumber,
      name: userDetails?.name,
      message: deliveryCost,
    };
    toast.promise(
      updateOrderDeliveryCostMutateAsync(data),
      {
        success: "Message Send Successful",
        error: (error) =>
          getApiErrorMessage(error, "Error on sending message"),
        loading: "Sending Message",
      },
      {
        id: "send-message",
      },
    );
  };

  const messageCount = Math.ceil(deliveryCost?.length / 160);

  return (
    <AdminFormModal
      title="Send SMS"
      subtitle={[orderDetails?.name, orderDetails?.phoneNumber]
        .filter(Boolean)
        .join(", ")}
      maxWidth="max-w-xl"
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleUpdateOrderTrackingId}
          isSaving={isSending || isAddingNote}
          saveLabel="Send SMS"
        />
      }
    >
      <FormField label="Message" required>
        <textarea
          className={getFieldClass(false, "h-56 resize-y px-3 py-2")}
          onChange={(e) => setDeliveryCost(e.target.value)}
          value={deliveryCost}
          required
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleUpdateOrderTrackingId();
            }
          }}
          placeholder="Write the message here"
        />
        <p className="mt-1.5 flex flex-wrap justify-between gap-x-4 text-xs text-gray-500 tabular-nums">
          <span>
            {deliveryCost?.length} characters, {messageCount} SMS
          </span>
          <span>Cost ৳{(messageCount * 0.35).toFixed(2)}</span>
        </p>
      </FormField>
    </AdminFormModal>
  );
};

export default SendSingleSmsModal;
