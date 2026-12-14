import { BASE_URL_ADMIN } from "@/environment/environment";
import { SingleCategory } from "@/services/adminBannerBrandAndXategoryServices";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiGrid } from "react-icons/fi";
import AdminFormModal, {
  FormActions,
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
      subtitle={"Product type details, imagery and SEO."}
      icon={<FiGrid />}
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
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:grid-cols-12">
        <div className="grid grid-cols-2 gap-3 md:col-span-4">
          {/* <div>
            <AdminImageSelector
              label="Category Banner (1980x200px)"
              newImage={bannerFile}
              previousImage={editData?.banner!}
              setNewImage={(e) => handleUploadFilesOnAws(e, setBannerFile)}
            />
          </div> */}
          <div>
            <AdminImageSelector
              label="Product Type Logo (250x250px)"
              newImage={currentFile}
              previousImage={editData?.imageUrl!}
              setNewImage={(e) => handleUploadFilesOnAws(e, setCurrentFile)}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-8">
          <div className="w-full">
            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
              Product Type Name
            </label>
            <input
              type="text"
              value={name}
              className={getFieldClass(false, "px-3 py-2")}
              placeholder="Enter Product Type name"
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="w-full">
            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
              Product Type Slug
            </label>
            <input
              type="text"
              value={slug}
              className={getFieldClass(false, "px-3 py-2")}
              placeholder="Enter Product Type Slug"
              onChange={(e) => setSlug(e.target.value)}
            />
          </div>
          <div className="w-full">
            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
              Meta Title
            </label>
            <input
              type="text"
              value={metaTitle}
              className={getFieldClass(false, "px-3 py-2")}
              placeholder="Enter Meta Title"
              onChange={(e) => setMetaTitle(e.target.value)}
            />
            <SeoFieldMeter kind="title" value={metaTitle} showWordCount />
          </div>
          <div className="w-full">
            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
              Image Alt
            </label>
            <input
              type="text"
              value={imageAlt}
              className={getFieldClass(false, "px-3 py-2")}
              placeholder="Enter image alt"
              onChange={(e) => setImageAlt(e.target.value)}
            />
            <SeoFieldMeter kind="alt" value={imageAlt} />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-gray-700">
            Meta Description
          </label>
          <textarea
            className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
            value={metaDescription}
            placeholder="Enter meta descriptions"
            onChange={(e) => setMetaDescription(e.target.value)}
          />
          <SeoFieldMeter kind="description" value={metaDescription} showWordCount />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-gray-700">
            Keywords
          </label>
          <textarea
            className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
            value={keywords}
            placeholder="Enter keywords"
            onChange={(e) => setKeywords(e.target.value)}
          />
          <SeoFieldMeter kind="keywords" value={keywords} />
        </div>
      </div>
      <div className="w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <CustomTextEditorTwo
          placeholder="Write your content here"
          value={description || ""}
          handleChange={(value) => setDescription(value)}
          label="Category Description"
        />
      </div>
    </AdminFormModal>
  );
};

export default AddOrEditProductTypeModal;
