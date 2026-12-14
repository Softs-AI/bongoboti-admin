import SingleProductSalesReport from "@/Components/ProductWiseSalesReportComponents/SingleProductSalesReport";
import { useParams } from "react-router-dom";

const SingleProductSalesReportPage = () => {
  const { productId } = useParams();

  return (
    <div>
      <SingleProductSalesReport productId={productId ?? ""} />
    </div>
  );
};

export default SingleProductSalesReportPage;
