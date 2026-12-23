import { BASE_URL_ADMIN } from "@/environment/environment";
import { SingleCategory } from "@/services/adminBannerBrandAndXategoryServices";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminFormModal, {
  FormActions,
  FormField,
  FormSection,
} from "@/Components/ReusableComponents/AdminFormModal";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import AdminImageSelector from "../ReusableComponents/AdminImageSelector";
import CustomTextEditorTwo from "../ReusableComponents/CustomTextEditorTwo";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
import { Option, productTypeList } from "../utils/filterOptionData";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";
interface Props {
  handleUpdateBanners: () => void;
  handleClose: () => void;
  type: string;
  editData?: SingleCategory;
  categoryType: "blog" | "product";
}

const AddOrEditProductTypeModal = ({
  handleUpdateBanners,
  handleClose,
  type,
  editData,
  categoryType,
}: Props) => {
  const [currentFile, setCurrentFile] = useState<any>("");
  const [bannerFile, setBannerFile] = useState<any>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [name, setName] = useState("");
  const [selectedType, setSelectedType] = useState<string>();
  const [description, setDescription] = useState("");
  const [slug, setSlug] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [keywords, setKeywords] = useState("");

  const handleUploadFilesOnAws = async (file: any, handleSet: any) => {
    try {
      if (file?.name) {
        const data = {
          filename: file.name,
          extension: "png",
          contentType: file.type,
        };
        const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-one`, data);

        handleSet(res.data?.key);
        await fetch(res.data.signed_url, {
          method: "PUT",
          headers: {
            "Content-Type": file.type,
          },
          body: file,
        });
        toast.success("File Uploaded");
      } else {
        toast.error("Invalid file");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error on file upload");
    }
  };

  const handleSaveBannerOnDatabase = async () => {
    try {
      const selectedTypeObj = productTypeList.find(
        (single: Option) => single.value === selectedType,
      );

      const data = {
        imageUrl: currentFile,
        banner: bannerFile,
        name: name,
        slug: name
          ?.replace(/ /g, "-")
          ?.replace(/[^a-zA-Z0-9-]/g, "")
          ?.toLowerCase()
          ?.replace("--", "-"),
        productType: selectedType,
        productTypeId: selectedTypeObj?.id,
        brief: "",
        description: description ?? "",
        metaTitle,
        metaDescription,
        imageAlt,
        keywords,
        categoryType,
      };

      if (type === "new") {
        await axios.post(`${BASE_URL_ADMIN}/product-types/add-new`, data);
        setIsUploading(false);
        toast.success("Image uploaded successfully");
        handleUpdateBanners();
        handleClose();
      } else {
        if (currentFile !== null && editData?.imageUrl !== currentFile) {
          await handleDeleteImageFromAws(editData?.imageUrl);
        }
        await axios.patch(
          `${BASE_URL_ADMIN}/product-types/update/${editData?._id}`,
          data,
        );
        setIsUploading(false);
        toast.success("Image uploaded successfully");
        handleUpdateBanners();
        handleClose();
      }
    } catch (error) {
      toast.error("Error on file banner");
      setIsUploading(false);
    }
  };

  useEffect(() => {
    if (productTypeList.length) {
      setSelectedType(productTypeList[0].value);
    }
  }, [productTypeList]);

  useEffect(() => {
    if (type === "edit" && editData) {
      setName(editData?.name);
      setDescription(editData?.description);
      setSelectedType(editData?.productType);
      setMetaDescription(editData?.metaDescription);
      setMetaTitle(editData?.metaTitle);
      setKeywords(editData?.keywords);
      setImageAlt(editData?.imageAlt);
      setSlug(editData?.slug);
      setCurrentFile(editData?.imageUrl);
      setBannerFile(editData?.banner);
    }
  }, [type, editData]);

  useEffect(() => {
    if (type === "new" && name?.length) {
      setSlug(
        name
          ?.replace(/ /g, "-")
          ?.replace(/[^a-zA-Z0-9-]/g, "")
          ?.toLowerCase()
          ?.replace("--", "-"),
      );
    }
  }, [name]);

  return (
    <AdminFormModal
      title={type === "edit" ? "Update product type" : "Add new product type"}
      subtitle={type === "edit" ? name : undefined}
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleSaveBannerOnDatabase}
          isSaving={isUploading}
          disabled={isUploading || name.length === 0 || selectedType?.length === 0}
          saveLabel={type === "new" ? "Save product type" : "Update product type"}
        />
      }
    >
      <FormSection title="Product type details">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="w-40 shrink-0">
            <AdminImageSelector
              label="Logo (250 × 250)"
              newImage={currentFile}
              previousImage={editData?.imageUrl!}
              setNewImage={(e) => handleUploadFilesOnAws(e, setCurrentFile)}
            />
          </div>
          <div className="grid flex-1 content-start gap-4">
            <FormField label="Product type name" required>
              <input
                type="text"
                value={name}
                className={getFieldClass(false, "px-3")}
                placeholder="Enter product type name"
                onChange={(e) => setName(e.target.value)}
              />
            </FormField>
            <FormField label="Product type slug" hint="Used in the storefront URL. Filled in from the name.">
              <input
                type="text"
                value={slug}
                className={getFieldClass(false, "px-3")}
                placeholder="product-type-slug"
                onChange={(e) => setSlug(e.target.value)}
              />
            </FormField>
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
              placeholder="Describe the product type image"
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

      <FormSection title="Product type description">
        <CustomTextEditorTwo
          placeholder="Write your content here"
          value={description || ""}
          handleChange={(value) => setDescription(value)}
          label=""
        />
      </FormSection>
    </AdminFormModal>
  );
};

export default AddOrEditProductTypeModal;
