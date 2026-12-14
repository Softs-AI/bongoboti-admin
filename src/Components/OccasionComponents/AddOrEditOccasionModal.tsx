import { FiCalendar } from "react-icons/fi";
import TaxonomyFormModal from "../ReusableComponents/TaxonomyFormModal";

interface Props {
  type: string;
  handleUpdateBanners: () => void;
  handleClose: () => void;
  editBrandData?: any;
}

const AddOrEditOccasionModal = (props: Props) => (
  <TaxonomyFormModal
    {...props}
    config={{
      singular: "Occasion",
      apiPath: "occasions",
      folderName: "occasions",
      icon: <FiCalendar className="size-3.5" />,
      namePlaceholder: "e.g. Wedding, Eid, Puja, Party",
      briefPlaceholder: "Describe this occasion in a sentence or two",
    }}
  />
);

export default AddOrEditOccasionModal;
