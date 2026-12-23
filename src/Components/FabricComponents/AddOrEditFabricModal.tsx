import { SingleBrand } from "@/services/adminBannerBrandAndXategoryServices";
import TaxonomyFormModal from "../ReusableComponents/TaxonomyFormModal";
import { RecordDialogProps } from "../ReusableComponents/useRecordDialog";

const AddOrEditFabricModal = (props: RecordDialogProps<SingleBrand>) => (
  <TaxonomyFormModal
    {...props}
    config={{
      singular: "Fabric",
      apiPath: "fabrics",
      folderName: "fabrics",
      namePlaceholder: "e.g. Silk, Cotton, Katan, Muslin",
      briefPlaceholder: "Describe this fabric in a sentence or two",
    }}
  />
);

export default AddOrEditFabricModal;
