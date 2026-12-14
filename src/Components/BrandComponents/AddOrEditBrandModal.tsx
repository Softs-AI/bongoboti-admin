import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiFileText, FiSearch, FiTag } from "react-icons/fi";
import AdminFormModal, {
  FormActions,
  FormField,
  FormSection,
} from "../ReusableComponents/AdminFormModal";
import { getFieldClass } from "../ReusableComponents/formFieldStyles";
import AdminImageSelector from "../ReusableComponents/AdminImageSelector";
import CustomTextEditorTwo from "../ReusableComponents/CustomTextEditorTwo";
import { SingleBrand } from "./BrandsPageOverview";
import { getAdminSingleBrandDetailsApi } from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";
interface Props {
  type: string;
  handleUpdateBanners: () => void;
  handleClose: () => void;
  editBrandData?: SingleBrand;
}

const AddOrEditBrandModal = ({
  handleUpdateBanners,
  handleClose,
  type,
  editBrandData,
}: Props) => {
  const [currentFile, setCurrentFile] = useState<any>("");
  const [bannerFile, setBannerFile] = useState<any>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [slug, setSlug] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [keywords, setKeywords] = useState("");

  const { api, getKey } = getAdminSingleBrandDetailsApi({
    id: editBrandData?.slug as string,
  });
  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: type === "edit",
  });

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

  const handleSubmit = async () => {
    setIsUploading(true);
    try {
      if (type === "new") {
        await axios.post(`${BASE_URL_ADMIN}/brands/add-new`, {
          imageUrl: currentFile,
          banner: bannerFile,
          name: name,
          slug: slug,
          brief: "",
          description: description ?? "",
          metaTitle,
          metaDescription,
          imageAlt,
          keywords,
        });
        setIsUploading(false);
        toast.success("Brand created successfully");
        handleUpdateBanners();
        handleClose();
      } else {
        await axios.patch(
          `${BASE_URL_ADMIN}/brands/update/${editBrandData?.id}`,
          {
            imageUrl: currentFile,
            banner: bannerFile,
            name: name,
            slug: slug,
            brief: "",
            description: description ?? "",
            metaTitle,
            metaDescription,
            imageAlt,
            keywords,
          }
        );
        setIsUploading(false);
        toast.success("Brand updated successfully");
        handleUpdateBanners();
        handleClose();
      }
    } catch (error) {
      toast.error("Failed to save the brand");
      setIsUploading(false);
    }
  };
  useEffect(() => {
    if (type === "edit" && data) {
      setName(data?.result?.name);
      setDescription(data?.result?.description);
      setSlug(data?.result?.slug);
      setMetaDescription(data?.result?.metaDescription);
      setMetaTitle(data?.result?.metaTitle);
      setKeywords(data?.result?.keywords);
      setImageAlt(data?.result?.imageAlt);
      setSlug(data?.result?.slug);
      setCurrentFile(data?.result?.imageUrl);
      setBannerFile(data?.result?.banner);
    }
  }, [type, editBrandData, isLoading, data]);

  useEffect(() => {
    if (type === "new" && name?.length) {
      setSlug(
        name
          ?.replace(/ /g, "-")
          ?.replace(/[^a-zA-Z0-9-]/g, "")
          ?.toLowerCase()
          ?.replace("--", "-")
      );
    }
  }, [name]);

  const isEdit = type === "edit";

  return (
    <AdminFormModal
      title={isEdit ? "Update brand" : "Add new brand"}
      subtitle={
        isEdit
          ? name || "Edit this brand's details and SEO."
          : "Create a brand with its logo, banner and SEO details."
      }
      icon={<FiTag />}
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleSubmit}
          isSaving={isUploading}
          disabled={name.trim().length === 0}
          saveLabel={isEdit ? "Update brand" : "Save brand"}
        />
      }
    >
      <FormSection title="Brand details" icon={<FiTag className="size-3.5" />}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="grid grid-cols-2 gap-3 md:col-span-5">
            <AdminImageSelector
              label="Banner"
              newImage={bannerFile}
              previousImage={editBrandData?.banner!}
              setNewImage={(e) => handleUploadFilesOnAws(e, setBannerFile)}
            />
            <AdminImageSelector
              label="Logo"
              newImage={currentFile}
              previousImage={editBrandData?.imageUrl!}
              setNewImage={(e) => handleUploadFilesOnAws(e, setCurrentFile)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 md:col-span-7">
            <FormField label="Brand name" required>
              <input
                type="text"
                value={name}
                className={getFieldClass(false, "px-3 py-2")}
                placeholder="Enter brand name"
                onChange={(e) => setName(e.target.value)}
              />
            </FormField>
            <FormField
              label="Brand slug"
              hint="Used in the storefront URL; auto-filled from the name."
            >
              <input
                type="text"
                value={slug}
                className={getFieldClass(false, "px-3 py-2")}
                placeholder="enter-brand-slug"
                onChange={(e) => setSlug(e.target.value)}
              />
            </FormField>
          </div>
        </div>
      </FormSection>

      <FormSection
        title="SEO"
        subtitle="Optional, but improves how this brand appears in search."
        icon={<FiSearch className="size-3.5" />}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <FormField label="Meta title">
            <input
              type="text"
              value={metaTitle}
              className={getFieldClass(false, "px-3 py-2")}
              placeholder="Enter meta title"
              onChange={(e) => setMetaTitle(e.target.value)}
            />
            <SeoFieldMeter kind="title" value={metaTitle} showWordCount />
          </FormField>

          <FormField label="Image alt">
            <input
              type="text"
              value={imageAlt}
              className={getFieldClass(false, "px-3 py-2")}
              placeholder="Describe the brand image"
              onChange={(e) => setImageAlt(e.target.value)}
            />
            <SeoFieldMeter kind="alt" value={imageAlt} />
          </FormField>

          <FormField label="Meta description">
            <textarea
              className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
              value={metaDescription}
              placeholder="One or two sentences shown in search results"
              onChange={(e) => setMetaDescription(e.target.value)}
            />
            <SeoFieldMeter
              kind="description"
              value={metaDescription}
              showWordCount
            />
          </FormField>

          <FormField label="Keywords">
            <textarea
              className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
              value={keywords}
              placeholder="dhakai jamdani, tangail saree, benarasi"
              onChange={(e) => setKeywords(e.target.value)}
            />
            <SeoFieldMeter kind="keywords" value={keywords} />
          </FormField>
        </div>
      </FormSection>

      <FormSection
        title="Brand description"
        icon={<FiFileText className="size-3.5" />}
      >
        <CustomTextEditorTwo
          placeholder="Write your content here"
          value={description || ""}
          handleChange={(value) => setDescription(value)}
          label=""
          height={200}
        />
      </FormSection>
    </AdminFormModal>
  );
};

export default AddOrEditBrandModal;
