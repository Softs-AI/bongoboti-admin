import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { adminGetOrdersDetailsApi } from "@/services/adminOrdersServices";
import { Document, PDFViewer } from "@react-pdf/renderer";
import { useQuery } from "@tanstack/react-query";
import { useContext } from "react";
import SinglePage from "./SinglePage";

interface Props {
  orderId: string;
}

const InvoicePdf = ({ orderId }: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const { api, getKey } = adminGetOrdersDetailsApi(orderId);
  const { data: orderDetails, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: orderId ? true : false,
    /* onSuccess() {
      window.print();
    }, */
  });
  return (
    <div>
      {!isLoading ? (
        <PDFViewer style={{ width: "100%", height: "100vh" }}>
          <Document>
            <SinglePage
              orderDetails={orderDetails?.result}
              userDetails={userDetails}
            />
          </Document>
        </PDFViewer>
      ) : (
        "Loading Please wait"
      )}
    </div>
  );
};

export default InvoicePdf;
