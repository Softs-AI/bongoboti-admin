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
import { FiLayers } from "react-icons/fi";
import AdminFormModal, {
  FormActions,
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
      subtitle={"Category details, imagery and SEO."}
      icon={<FiLayers />}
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
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:grid-cols-12">
        <div className="grid grid-cols-2 gap-3 md:col-span-4">
          <div>
            <AdminImageSelector
              label="Category Banner (1980x200px)"
              newImage={bannerFile}
              previousImage={editData?.banner!}
              setNewImage={(e) => handleUploadFilesOnAws(e, setBannerFile)}
            />
          </div>
          <div>
            <AdminImageSelector
              label="Category Logo (50x50px)"
              newImage={currentFile}
              previousImage={editData?.imageUrl!}
              setNewImage={(e) => handleUploadFilesOnAws(e, setCurrentFile)}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-8 xl:grid-cols-3">
          <div className="w-full">
            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
              Product Type
            </label>

            <select
              className={getFieldClass(false, "cursor-pointer px-3 py-2")}
              value={selectedProductType?.id ?? ""}
              onChange={(e) => {
                console.log(e.target.value);

                const selected: any = productTypes?.results?.find(
                  (item: SingleCategory) => item._id === e.target.value,
                );
                console.log(selected);

                setSelectedProductType({
                  id: selected._id as string,
                  name: selected.slug as string,
                });
              }}
            >
              <option value="">Select Product Type</option>

              {productTypes?.results?.map((type: SingleCategory) => (
                <option key={type._id} value={type._id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
          <div className="w-full">
            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
              Category Name
            </label>
            <input
              type="text"
              value={name}
              className={getFieldClass(false, "px-3 py-2")}
              placeholder="Enter Category name"
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="w-full">
            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
              Category Slug
            </label>
            <input
              type="text"
              value={slug}
              className={getFieldClass(false, "px-3 py-2")}
              placeholder="Enter Category Slug"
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

export default AddOrEditCategoryModal;
