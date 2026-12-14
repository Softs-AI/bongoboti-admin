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
  const [deliveryCost, setDeliveryCost] = useState<string>("");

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
    <div className="flex w-[300px] items-center justify-center lg:w-[500px]">
      <div className="flex w-full flex-col items-center justify-center gap-4 rounded-lg bg-white p-4">
        <p className="text-center text-xl font-bold">Add New Note</p>
        <textarea
          // type="text"
          className=" w-full rounded-lg bg-slate-200 p-2"
          onChange={(e) => setDeliveryCost(e.target.value)}
          value={deliveryCost}
          required
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleAddOrderNote();
            }
          }}
        />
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
            onClick={() => handleAddOrderNote()}
          >
            Update
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddOrderNoteModal;
