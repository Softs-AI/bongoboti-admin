import { Button, Dialog, TextAreaField } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminAddOrderNoteApi } from "@/services/adminOrdersServices";
import { adminSendSingleMessageApi } from "@/services/smsService";
import { getApiErrorMessage } from "@/utils/apiError";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";

interface Props {
  handleClose: () => void;
  orderDetails?: AdminSingleOrderDetails;
}

const DEFAULT_MESSAGE = `Assalamualaikum\n"Bongoboti" Theke order confirmation er jonno apnake call deya hoyeche\nApnar response na thakay apnar order ta confirm hoi nai.\nOrder confirm korte 01XXX-XXXXXX number e call korun\nThank You`;

const SendSingleSmsModal = ({ handleClose, orderDetails }: Props) => {
  const queryClient = useQueryClient();
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);

  const { api: addNoteApi } = adminAddOrderNoteApi();
  const { mutateAsync: addNoteMutateAsync, isLoading: isAddingNote } =
    useMutation(addNoteApi, {
      onSuccess: () => {
        queryClient.invalidateQueries(["getAdminOrdersListApi"]);
        queryClient.invalidateQueries(["getTodaysOrderSummeryApi"]);
        queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
        handleClose();
      },
    });

  // The order keeps a note that the customer was messaged.
  const handleAddOrderNote = () => {
    toast.promise(
      addNoteMutateAsync({
        orderId: orderDetails?.orderId,
        name: userDetails?.name,
        message: "SMS Send For Confirmation",
      }),
      {
        success: "Note added",
        error: "The note could not be added",
        loading: "Adding note",
      },
      { id: "update-delivery-note" },
    );
  };

  const { api: sendMessageApi } = adminSendSingleMessageApi();
  const { mutateAsync: sendMessageMutateAsync, isLoading: isSending } =
    useMutation(sendMessageApi, { onSuccess: handleAddOrderNote });
  const isBusy = isSending || isAddingNote;

  const handleSend = () => {
    toast.promise(
      sendMessageMutateAsync({
        mobileNumber: orderDetails?.phoneNumber,
        name: userDetails?.name,
        message,
      }),
      {
        success: "Message sent",
        error: (error) =>
          getApiErrorMessage(error, "The message could not be sent"),
        loading: "Sending message",
      },
      { id: "send-message" },
    );
  };

  const messageCount = Math.ceil(message.length / 160);

  return (
    <Dialog
      open
      dismissible={false}
      onClose={handleClose}
      title="Send SMS"
      description={[orderDetails?.name, orderDetails?.phoneNumber]
        .filter(Boolean)
        .join(", ")}
      footer={
        <>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="primary" loading={isBusy} onClick={handleSend}>
            Send SMS
          </Button>
        </>
      }
    >
      <TextAreaField
        label="Message"
        required
        rows={9}
        placeholder="Write the message here"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !isBusy) handleSend();
        }}
        helper={
          <span className="flex flex-wrap justify-between gap-x-4 tabular-nums">
            <span>
              {message.length} characters, {messageCount} SMS. Enter sends the
              message.
            </span>
            <span>Cost ৳{(messageCount * 0.35).toFixed(2)}</span>
          </span>
        }
      />
    </Dialog>
  );
};

export default SendSingleSmsModal;
