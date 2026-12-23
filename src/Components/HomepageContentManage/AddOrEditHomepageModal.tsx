import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleBrand,
  SingleCategory,
  SingleHomeContent,
} from "@/services/adminBannerBrandAndXategoryServices";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminFormModal, {
  FormActions,
  FormField,
  FormSection,
} from "@/Components/ReusableComponents/AdminFormModal";
import LocalFilePicker from "@/Components/ReusableComponents/LocalFilePicker";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";
interface Props {
  handleUpdateBanners: () => void;
  handleClose: () => void;
  type: string;
  editData?: SingleHomeContent;
  brands?: SingleBrand[];
  categories?: SingleCategory[];
}

const AddOrEditHomepageModal = ({
  handleUpdateBanners,
  handleClose,
  type,
  editData,
  brands,
  categories,
}: Props) => {
  const [currentFile, setCurrentFile] = useState<any>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [selectedType, setSelectedType] = useState("brand");
  const [selectedOption, setSelectedOption] = useState("");
  const [options, setOptions] = useState<any>();
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [keywords, setKeywords] = useState("");

  const handleUploadFilesOnAws = async () => {
    if (currentFile) {
      setIsUploading(true);
      try {
        const data = {
          folderName: "categories",
          filename: currentFile.name,
          extension: "png",
          contentType: currentFile.type,
        };
        const res = await axios.post(
          `${BASE_URL_ADMIN}/aws/upload-others`,
          data
        );

        await fetch(res.data.signed_url, {
          method: "PUT",
          headers: {
            "Content-Type": currentFile.type,
          },
          body: currentFile,
        });
        type === "new"
          ? handleSaveBannerOnDatabase(res.data?.key)
          : handleUpdateBannerOnDatabase(res.data?.key);
      } catch (error) {
        toast.error("Error on file upload");
        setIsUploading(false);
      }
    } else {
      type === "new"
        ? handleSaveBannerOnDatabase(null)
        : handleUpdateBannerOnDatabase(editData?.imageUrl ?? null);
    }
  };

  const handleSaveBannerOnDatabase = async (imageUrl: string | null) => {
    const selectedBrand = brands?.find(
      (brand: SingleBrand) => brand.slug === selectedOption
    );
    const selectedCategory = categories?.find(
      (brand: SingleCategory) => brand.slug === selectedOption
    );
    try {
      const data = {
        imageUrl,
        selectedOption: selectedOption,
        selectedType: selectedType,
        name:
          selectedType === "brand"
            ? selectedBrand?.name ?? ""
            : selectedCategory?.name ?? "",
        metaTitle,
        metaDescription,
        imageAlt,
        keywords,
      };

      await axios.post(`${BASE_URL_ADMIN}/homepage/add-new`, data);
      setIsUploading(false);
      toast.success("Image uploaded successfully");
      handleUpdateBanners();
      handleClose();
    } catch (error) {
      toast.error("Error on file banner");
      setIsUploading(false);
    }
  };

  const handleUpdateBannerOnDatabase = async (imageUrl: string | null) => {
    const selectedBrand = brands?.find(
      (brand: SingleBrand) => brand.slug === selectedOption
    );
    const selectedCategory = categories?.find(
      (brand: SingleCategory) => brand.slug === selectedOption
    );
    if (
      type === "edit" &&
      imageUrl !== null &&
      editData?.imageUrl !== imageUrl
    ) {
      await handleDeleteImageFromAws(editData?.imageUrl);
    }
    try {
      const data = {
        imageUrl,
        selectedOption: selectedOption,
        selectedType: selectedType,
        name:
          selectedType === "brand"
            ? selectedBrand?.name
            : selectedCategory?.name,
      };

      await axios.patch(
        `${BASE_URL_ADMIN}/homepage/update/${editData?._id}`,
        data
      );
      setIsUploading(false);
      toast.success("Image uploaded successfully");
      handleUpdateBanners();
      handleClose();
    } catch (error) {
      toast.error("Error on file banner");
      setIsUploading(false);
    }
  };

  useEffect(() => {
    if (type === "edit" && editData) {
      setSelectedType(editData?.selectedType);
      setSelectedOption(editData?.selectedOption);
    }
  }, [type, editData]);

  useEffect(() => {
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
  }, [selectedType]);

  return (
    <AdminFormModal
      title={
        type === "new" ? "Add homepage section" : "Update homepage section"
      }
      maxWidth="max-w-3xl"
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleUploadFilesOnAws}
          isSaving={isUploading}
          disabled={selectedType?.length === 0}
          saveLabel={type === "new" ? "Save section" : "Update section"}
        />
      }
    >
      <FormSection title="Section">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField label="Type" required>
            <select
              className={getFieldClass(false, "cursor-pointer px-2.5")}
              onChange={(e) => setSelectedType(e.target.value)}
              value={selectedType}
              required
            >
              <option value="" disabled label="Select type" />
              <option value="category" label="Category" />
              <option value="brand" label="Brand" />
            </select>
          </FormField>
          <FormField
            label={selectedType === "brand" ? "Brand" : "Category"}
            required
          >
            <select
              className={getFieldClass(false, "cursor-pointer px-2.5")}
              onChange={(e) => setSelectedOption(e.target.value)}
              value={selectedOption}
              required
            >
              <option value="" disabled label="Select one" />
              {options?.map((option: any) => (
                <option
                  key={option.value}
                  value={option.value}
                  label={option.label}
                />
              ))}
            </select>
          </FormField>
          <div className="md:col-span-2">
            <LocalFilePicker
              label="Image"
              file={currentFile}
              existingUrl={
                type === "edit" && editData?.imageUrl
                  ? `${AWS_IMAGE_URL}/${editData.imageUrl}`
                  : undefined
              }
              onChange={setCurrentFile}
              disabled={isUploading}
              previewClass="h-44 w-full"
            />
          </div>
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
              placeholder="Describe the image"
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

export default AddOrEditHomepageModal;
