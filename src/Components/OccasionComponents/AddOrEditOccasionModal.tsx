import { SingleBrand } from "@/services/adminBannerBrandAndXategoryServices";
import TaxonomyFormModal from "../ReusableComponents/TaxonomyFormModal";
import { RecordDialogProps } from "../ReusableComponents/useRecordDialog";

const AddOrEditOccasionModal = (props: RecordDialogProps<SingleBrand>) => (
  <TaxonomyFormModal
    {...props}
    config={{
      singular: "Occasion",
      apiPath: "occasions",
      folderName: "occasions",
      namePlaceholder: "e.g. Wedding, Eid, Puja, Party",
      briefPlaceholder: "Describe this occasion in a sentence or two",
    }}
  />
);

export default AddOrEditOccasionModal;
