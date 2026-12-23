import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { adminGetBulkOrdersPdfApi } from "@/services/adminOrdersServices";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { Document, PDFViewer } from "@react-pdf/renderer";
import { useQuery } from "@tanstack/react-query";
import { useContext } from "react";
import SinglePage from "../ReusableComponents/PDF/SinglePage";
import { EmptyState, ErrorState, Skeleton } from "../ui";

/** Invoices of the bulk order list, one page each. */
const BulkPdf = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const { api, getKey } = adminGetBulkOrdersPdfApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (isError)
    return (
      <ErrorState
        message="The invoices could not be loaded."
        onRetry={() => refetch()}
      />
    );

  const orders: AdminSingleOrderDetails[] = data?.results?.[0]?.orders ?? [];
  if (!orders.length) return <EmptyState title="No invoices to show" />;

  return (
    <PDFViewer style={{ width: "100%", height: "100vh" }}>
      <Document>
        {orders.map((order) => (
          <SinglePage
            key={order._id}
            orderDetails={order}
            userDetails={userDetails}
          />
        ))}
      </Document>
    </PDFViewer>
  );
};

export default BulkPdf;
