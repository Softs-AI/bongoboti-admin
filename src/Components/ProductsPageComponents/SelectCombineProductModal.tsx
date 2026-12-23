import OrderProductPicker from "../Orders/OrderProductPicker";
import { Dialog } from "../ui";

export interface CombinedProduct {
  slug: string;
  name: string;
  mainImageUrl: string;
  _id: string;
}

interface Props {
  handleClose: () => void;
  setSelectedCombinedProduct: (product: CombinedProduct) => void;
  selectedCombinedProduct?: CombinedProduct;
}

/** Picks one product; choosing it closes the dialog. */
const SelectCombineProductModal = ({
  handleClose,
  setSelectedCombinedProduct,
}: Props) => (
  <Dialog open onClose={handleClose} size="lg" title="Select combined product">
    <OrderProductPicker
      selected={[]}
      onSelect={({ slug, name, mainImageUrl, _id }) => {
        setSelectedCombinedProduct({ slug, name, mainImageUrl, _id });
        handleClose();
      }}
    />
  </Dialog>
);

export default SelectCombineProductModal;
