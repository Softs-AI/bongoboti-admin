import ProductEditor from "@/Components/ProductsPageComponents/ProductEditor/ProductEditor";
import { useParams } from "react-router-dom";

const CreateOrEditProductPage = ({ type }: { type: string }) => {
  const { productId } = useParams();
  return <ProductEditor type={type} productId={productId ?? ""} />;
};

export default CreateOrEditProductPage;
