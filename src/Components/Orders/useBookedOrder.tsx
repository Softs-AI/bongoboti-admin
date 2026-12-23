import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { Document, pdf } from "@react-pdf/renderer";
import { useQueryClient } from "@tanstack/react-query";
import { useContext } from "react";
import SinglePage from "../ReusableComponents/PDF/SinglePage";

/** After a booking: opens the invoice, refreshes every list and closes. */
export const useBookedOrder = (handleClose: () => void) => {
  const queryClient = useQueryClient();
  const { userDetails }: ContextDataType = useContext(DataContext);

  return async (bookedOrder?: AdminSingleOrderDetails) => {
    const blob = await pdf(
      <Document>
        <SinglePage orderDetails={bookedOrder} userDetails={userDetails} />
      </Document>,
    ).toBlob();
    window.open(URL.createObjectURL(blob));
    queryClient.invalidateQueries();
    handleClose();
  };
};
