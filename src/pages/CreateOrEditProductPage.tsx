import AddOrEditProduct from "@/Components/ProductsPageComponents/AddOrEditProductModal";
import { useParams } from "react-router-dom";

const CreateOrEditProductPage = ({ type }: { type: string }) => {
  const { productId } = useParams();
  return (
    <div>
      <AddOrEditProduct type={type} productId={productId ?? ""} />
    </div>
  );
};

export default CreateOrEditProductPage;
