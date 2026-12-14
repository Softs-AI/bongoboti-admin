import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminAddOrderNoteApi } from "@/services/adminOrdersServices";
import { adminSendSingleMessageApi } from "@/services/smsService";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";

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
  const { mutateAsync: updateOrderDeliveryCostMutateAsync } = useMutation(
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
  const { mutateAsync: addNoteMutateAsync } = useMutation(addNoteApi, {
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
        error: "Error on sending message",
        loading: "Sending Message",
      },
      {
        id: "send-message",
      },
    );
  };

  return (
    <div className="flex w-[300px] items-center justify-center lg:w-[800px]">
      <div className="flex w-full flex-col items-center justify-center gap-4 rounded-lg bg-white p-4">
        <p className="text-center text-xl font-bold">
          Send Message To Customer
        </p>
        <textarea
          // type="text"
          className=" min-h-[250px] w-full rounded-lg bg-slate-200 p-2"
          onChange={(e) => setDeliveryCost(e.target.value)}
          value={deliveryCost}
          required
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleUpdateOrderTrackingId();
            }
          }}
          placeholder="write message here..."
        />
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-2">
            <p>Character Count: </p> <p>{deliveryCost?.length}</p>
          </div>
          <div className="flex items-center gap-2">
            <p>Message Count: </p>{" "}
            <p>{Math.ceil(deliveryCost?.length / 160)}</p>
          </div>
          <div className="flex items-center gap-2">
            <p>Message Cost: </p>{" "}
            <p>{(Math.ceil(deliveryCost?.length / 160) * 0.35).toFixed(2)}</p>
          </div>
        </div>
        <div className="flex gap-4">
          <button
            className="w-[150px] rounded-lg bg-red-600 p-2 text-white"
            onClick={() => {
              handleClose();
            }}
          >
            Close
          </button>
          <button
            className="bg-primary w-[150px] rounded-lg p-2 text-white"
            onClick={() => handleUpdateOrderTrackingId()}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default SendSingleSmsModal;
