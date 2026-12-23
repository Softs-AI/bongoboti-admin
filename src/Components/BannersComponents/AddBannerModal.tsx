import { FileField, FormDialog, FormSection, TextField } from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { EMPTY_SEO, uploadToFolder } from "../ReusableComponents/catalogueForm";
import SeoFields from "../ReusableComponents/SeoFields";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  /** Banner type it is saved as. */
  type: string;
}

const AddBannerModal = ({ open, onClose, onSaved, type }: Props) => {
  const [image, setImage] = useState<File | null>(null);
  const [redirectUrl, setRedirectUrl] = useState("");
  const [seo, setSeo] = useState(EMPTY_SEO);
  const [isSaving, setIsSaving] = useState(false);

  const save = async (imageUrl: string) => {
    try {
      await axios.post(`${BASE_URL_ADMIN}/banners/add-new`, {
        imageUrl,
        redirectUrl,
        bannerType: type,
        ...seo,
      });
      toast.success("Image uploaded successfully");
      onSaved();
      onClose();
    } catch {
      toast.error("Error on file banner");
    }
  };

  const handleSubmit = async () => {
    if (!image) return;
    setIsSaving(true);
    try {
      await save(await uploadToFolder(image, "banners"));
    } catch {
      toast.error("Error on file upload");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      size="lg"
      title={type === "popup" ? "Add pop-up banner" : "Add banner"}
      submitLabel="Save banner"
      onSubmit={handleSubmit}
      saving={isSaving}
      submitDisabled={!image || redirectUrl.length === 0}
    >
      <FormSection title="Banner">
        <FileField
          label="Banner image"
          required
          value={image}
          onChange={setImage}
          disabled={isSaving}
          helper="PNG or JPG, up to 5 MB."
          previewClass="h-48"
        />
        <TextField
          label="Link"
          required
          helper="The page the banner opens."
          value={redirectUrl}
          placeholder="https://bongoboti/category/bb-cream"
          onChange={(event) => setRedirectUrl(event.target.value)}
        />
      </FormSection>
      <FormSection
        title="Search results"
        description="Optional. How the banner is described to Google."
      >
        <SeoFields
          values={seo}
          onChange={(change) => setSeo((current) => ({ ...current, ...change }))}
          imageAltPlaceholder="Describe the banner image"
        />
      </FormSection>
    </FormDialog>
  );
};

export default AddBannerModal;
