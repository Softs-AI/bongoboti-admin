import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { adminGetBulkOrdersPdfApi } from "@/services/adminOrdersServices";
import { Document, PDFViewer } from "@react-pdf/renderer";
import { useQuery } from "@tanstack/react-query";
import { useContext } from "react";
import SinglePage from "../ReusableComponents/PDF/SinglePage";

const BulkPdf = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);

  const { api, getKey } = adminGetBulkOrdersPdfApi();

  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  return (
    <div>
      {!isLoading ? (
        <PDFViewer style={{ width: "100%", height: "100vh" }}>
          <Document>
            {data?.results[0]?.orders?.length &&
              data?.results[0]?.orders?.map((single: any) => (
                <SinglePage
                  orderDetails={single}
                  userDetails={userDetails}
                  key={single?._id}
                />
              ))}
          </Document>
        </PDFViewer>
      ) : (
        "Loading"
      )}
    </div>
  );
};

export default BulkPdf;
