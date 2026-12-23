import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleBrand,
  SingleCategory,
} from "@/services/adminBannerBrandAndXategoryServices";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import AdminFormModal, {
  FormActions,
  FormField,
  FormSection,
} from "@/Components/ReusableComponents/AdminFormModal";
import LocalFilePicker from "@/Components/ReusableComponents/LocalFilePicker";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";
interface Props {
  handleUpdateBanners: () => void;
  handleClose: () => void;
  brands?: SingleBrand[];
  categories?: SingleCategory[];
  type: string;
}

const AddBannerModal = ({
  handleUpdateBanners,
  handleClose,
  // brands,
  // categories,
  type,
}: Props) => {
  const [currentFile, setCurrentFile] = useState<any>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  // const [selectedType, setSelectedType] = useState("");
  // const [selectedOption, setSelectedOption] = useState("");
  // const [options, setOptions] = useState<any>();
  const [redirectUrl, setRedirectUrl] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [keywords, setKeywords] = useState("");

  const handleUploadFilesOnAws = async () => {
    setIsUploading(true);
    try {
      const data = {
        folderName: "banners",
        filename: currentFile.name,
        extension: "png",
        contentType: currentFile.type,
      };
      const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, data);

      await fetch(res.data.signed_url, {
        method: "PUT",
        headers: {
          "Content-Type": currentFile.type,
        },
        body: currentFile,
      });
      handleSaveBannerOnDatabase(res.data?.key);
    } catch (error) {
      toast.error("Error on file upload");
      setIsUploading(false);
    }
  };

  const handleSaveBannerOnDatabase = async (imageUrl: string) => {
    try {
      await axios.post(`${BASE_URL_ADMIN}/banners/add-new`, {
        imageUrl,
        // redirectType: selectedType,
        // redirectSlug: selectedOption,
        redirectUrl,
        bannerType: type,
        metaTitle,
        metaDescription,
        imageAlt,
        keywords,
      });
      setIsUploading(false);
      toast.success("Image uploaded successfully");
      handleUpdateBanners();
      handleClose();
    } catch (error) {
      toast.error("Error on file banner");
      setIsUploading(false);
    }
  };

  /*  useEffect(() => {
    if (selectedType === "brand" && brands?.length) {
      const opts = brands?.map((single: SingleBrand) => {
        return {
          label: single.name,
          value: single.slug,
        };
      });
      setOptions(opts);
    } else if (selectedType === "category" && categories?.length) {
      const opts = categories?.map((single: SingleCategory) => {
        return {
          label: single.name,
          value: single.slug,
        };
      });
      setOptions(opts);
    }
  }, [selectedType]); */

  return (
    <AdminFormModal
      title={type === "popup" ? "Add pop-up banner" : "Add banner"}
      maxWidth="max-w-3xl"
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleUploadFilesOnAws}
          isSaving={isUploading}
          disabled={!currentFile || redirectUrl.length === 0}
          saveLabel="Save banner"
        />
      }
    >
      <FormSection title="Banner">
        <div className="grid gap-4">
          <LocalFilePicker
            label="Banner image"
            required
            file={currentFile}
            onChange={setCurrentFile}
            disabled={isUploading}
            hint="PNG or JPG, up to 5 MB."
            previewClass="h-48 w-full"
          />
          <FormField label="Redirect URL" required hint="Where the banner takes the customer.">
            <input
              type="text"
              value={redirectUrl}
              className={getFieldClass(false, "px-3")}
              placeholder="https://bongoboti/category/bb-cream"
              onChange={(e) => setRedirectUrl(e.target.value)}
            />
          </FormField>
        </div>
      </FormSection>

      <FormSection title="SEO" subtitle="Optional. Shapes how this appears in search.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField label="Meta title">
            <input
              type="text"
              value={metaTitle}
              className={getFieldClass(false, "px-3")}
              placeholder="Enter meta title"
              onChange={(e) => setMetaTitle(e.target.value)}
            />
            <SeoFieldMeter kind="title" value={metaTitle} showWordCount />
          </FormField>
          <FormField label="Image alt">
            <input
              type="text"
              value={imageAlt}
              className={getFieldClass(false, "px-3")}
              placeholder="Describe the banner image"
              onChange={(e) => setImageAlt(e.target.value)}
            />
            <SeoFieldMeter kind="alt" value={imageAlt} />
          </FormField>
          <FormField label="Meta description">
            <textarea
              value={metaDescription}
              className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
              placeholder="One or two sentences shown in search results"
              onChange={(e) => setMetaDescription(e.target.value)}
            />
            <SeoFieldMeter kind="description" value={metaDescription} showWordCount />
          </FormField>
          <FormField label="Keywords">
            <textarea
              value={keywords}
              className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
              placeholder="dhakai jamdani, tangail saree"
              onChange={(e) => setKeywords(e.target.value)}
            />
            <SeoFieldMeter kind="keywords" value={keywords} />
          </FormField>
        </div>
      </FormSection>
    </AdminFormModal>
  );
};

export default AddBannerModal;
