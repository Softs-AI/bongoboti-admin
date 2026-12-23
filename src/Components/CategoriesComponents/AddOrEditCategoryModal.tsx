import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  getAdminSingleCategoryDetailsApi,
  SingleCategory,
} from "@/services/adminBannerBrandAndXategoryServices";
import { getAdminProductTypesApi } from "@/services/adminProductTypeServices";
import { useQuery } from "@tanstack/react-query";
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
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";
interface Props {
  handleUpdateBanners: () => void;
  handleClose: () => void;
  type: string;
  editData?: SingleCategory;
  categoryType: "blog" | "product";
}

const AddOrEditCategoryModal = ({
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
  const [description, setDescription] = useState("");
  const [slug, setSlug] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [keywords, setKeywords] = useState("");

  const [selectedProductType, setSelectedProductType] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const { api, getKey } = getAdminSingleCategoryDetailsApi({
    id: editData?.slug as string,
  });
  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: type === "edit",
  });
  /* ------------------ Product Types API ------------------ */
  const { api: getProductTypesApi, getKey: getProductTypesKey } =
    getAdminProductTypesApi({
      categoryType: "product",
    });

  const { data: productTypes } = useQuery(
    getProductTypesKey(),
    getProductTypesApi,
    {
      refetchOnWindowFocus: false,
    },
  );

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
      const data = {
        imageUrl: currentFile,
        banner: bannerFile,
        name: name,
        slug: name
          ?.replace(/ /g, "-")
          ?.replace(/[^a-zA-Z0-9-]/g, "")
          ?.toLowerCase()
          ?.replace("--", "-"),
        productType: selectedProductType?.name,
        productTypeId: selectedProductType?.id,
        brief: "",
        description: description ?? "",
        metaTitle,
        metaDescription,
        imageAlt,
        keywords,
        categoryType,
      };

      if (type === "new") {
        await axios.post(`${BASE_URL_ADMIN}/categories/add-new`, data);
        setIsUploading(false);
        toast.success("Image uploaded successfully");
        handleUpdateBanners();
        handleClose();
      } else {
        if (currentFile !== null && editData?.imageUrl !== currentFile) {
          await handleDeleteImageFromAws(editData?.imageUrl);
        }
        await axios.patch(
          `${BASE_URL_ADMIN}/categories/update/${editData?.id}`,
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
    if (type === "edit" && editData) {
      setName(data?.result?.name as string);
      setDescription(data?.result?.description as string);
      setMetaDescription(data?.result?.metaDescription as string);
      setMetaTitle(data?.result?.metaTitle as string);
      setKeywords(data?.result?.keywords as string);
      setImageAlt(data?.result?.imageAlt as string);
      setSlug(data?.result?.slug as string);
      setCurrentFile(data?.result?.imageUrl);
      setBannerFile(data?.result?.banner);
      setSelectedProductType({
        id: data?.result?.productTypeId as string,
        name: data?.result?.productType as string,
      });
    }
  }, [type, editData, isLoading, data]);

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
      title={type === "edit" ? "Update category" : "Add new category"}
      subtitle={type === "edit" ? name : undefined}
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleSaveBannerOnDatabase}
          isSaving={isUploading}
          disabled={isUploading ||
          name?.length === 0 ||
          selectedProductType?.name?.length === 0}
          saveLabel={type === "new" ? "Save category" : "Update category"}
        />
      }
    >
      <FormSection title="Category details">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="grid grid-cols-2 gap-3 md:col-span-5">
            <AdminImageSelector
              label="Banner (1980 × 200)"
              newImage={bannerFile}
              previousImage={editData?.banner!}
              setNewImage={(e) => handleUploadFilesOnAws(e, setBannerFile)}
            />
            <AdminImageSelector
              label="Logo (50 × 50)"
              newImage={currentFile}
              previousImage={editData?.imageUrl!}
              setNewImage={(e) => handleUploadFilesOnAws(e, setCurrentFile)}
            />
          </div>
          <div className="grid content-start gap-4 md:col-span-7">
            <FormField label="Product type" required>
              <select
                className={getFieldClass(false, "cursor-pointer px-2.5")}
                value={selectedProductType?.id ?? ""}
                onChange={(e) => {
                  const selected: any = productTypes?.results?.find(
                    (item: SingleCategory) => item._id === e.target.value,
                  );

                  setSelectedProductType({
                    id: selected._id as string,
                    name: selected.slug as string,
                  });
                }}
              >
                <option value="" disabled>
                  Select product type
                </option>

                {productTypes?.results?.map((type: SingleCategory) => (
                  <option key={type._id} value={type._id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Category name" required>
              <input
                type="text"
                value={name}
                className={getFieldClass(false, "px-3")}
                placeholder="Enter category name"
                onChange={(e) => setName(e.target.value)}
              />
            </FormField>
            <FormField label="Category slug" hint="Used in the storefront URL. Filled in from the name.">
              <input
                type="text"
                value={slug}
                className={getFieldClass(false, "px-3")}
                placeholder="category-slug"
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
              placeholder="Describe the category image"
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

      <FormSection title="Category description">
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

export default AddOrEditCategoryModal;
