import { FiLayers } from "react-icons/fi";
import TaxonomyFormModal from "../ReusableComponents/TaxonomyFormModal";

interface Props {
  type: string;
  handleUpdateBanners: () => void;
  handleClose: () => void;
  editBrandData?: any;
}

const AddOrEditFabricModal = (props: Props) => (
  <TaxonomyFormModal
    {...props}
    config={{
      singular: "Fabric",
      apiPath: "fabrics",
      folderName: "fabrics",
      icon: <FiLayers className="size-3.5" />,
      namePlaceholder: "e.g. Silk, Cotton, Katan, Muslin",
      briefPlaceholder: "Describe this fabric in a sentence or two",
    }}
  />
);

export default AddOrEditFabricModal;
