import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import { SingleCategory } from "@/services/adminBannerBrandAndXategoryServices";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminFormModal, {
  FormActions,
  FormField,
} from "@/Components/ReusableComponents/AdminFormModal";
import LocalFilePicker from "@/Components/ReusableComponents/LocalFilePicker";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import { handleDeleteImageFromAws } from "../utils/deleteImage";
interface Props {
  handleUpdateBanners: () => void;
  handleClose: () => void;
  categories?: SingleCategory[];
  type: string;
  editData?: any;
}

const AddOrEditSubCategoryModal = ({
  handleUpdateBanners,
  handleClose,
  categories,
  type,
  editData,
}: Props) => {
  const [currentFile, setCurrentFile] = useState<any>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [name, setName] = useState("");
  const [selectedType, setSelectedType] = useState<string>();

  const handleUploadFilesOnAws = async () => {
    if (currentFile) {
      setIsUploading(true);
      try {
        const data = {
          folderName: "subCategories",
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
    try {
      const selectedTypeObj = categories?.find(
        (single: SingleCategory) => single.slug === selectedType
      );

      const data = {
        imageUrl,
        name: name,
        slug: name
          ?.replace(/ /g, "-")
          ?.replace(/[^a-zA-Z0-9-]/g, "")
          ?.toLowerCase()
          ?.replace("--", "-"),
        category: selectedTypeObj?.name,
        categoryId: selectedTypeObj?.id,
        categorySlug: selectedType,
      };

      await axios.post(`${BASE_URL_ADMIN}/sub-categories/add-new`, data);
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
    try {
      const selectedTypeObj = categories?.find(
        (single: SingleCategory) => single.slug === selectedType
      );
      if (
        type === "edit" &&
        imageUrl !== null &&
        editData?.imageUrl !== imageUrl
      ) {
        await handleDeleteImageFromAws(editData?.imageUrl);
      }

      const data = {
        imageUrl,
        name: name,
        slug: name
          ?.replace(/ /g, "-")
          ?.replace(/[^a-zA-Z0-9-]/g, "")
          ?.toLowerCase()
          ?.replace("--", "-"),
        category: selectedTypeObj?.name,
        categoryId: selectedTypeObj?.id,
        categorySlug: selectedType,
      };

      await axios.patch(
        `${BASE_URL_ADMIN}/sub-categories/update/${editData?.id}`,
        data
      );
      setIsUploading(false);
      toast.success("Sub category uploaded successfully");
      handleUpdateBanners();
      handleClose();
    } catch (error) {
      toast.error("Error on update sub category");
      setIsUploading(false);
    }
  };

  useEffect(() => {
    if (type === "new" && categories?.length) {
      setSelectedType(categories[0].slug);
    }
  }, [categories]);

  useEffect(() => {
    if (type === "edit" && editData) {
      setName(editData?.name);
      setSelectedType(editData?.categorySlug);
    }
  }, [type, editData]);

  return (
    <AdminFormModal
      title={type === "new" ? "Add sub category" : "Update sub category"}
      subtitle={type === "edit" ? editData?.name : undefined}
      maxWidth="max-w-lg"
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleUploadFilesOnAws}
          isSaving={isUploading}
          disabled={name.length === 0 || selectedType?.length === 0}
          saveLabel={type === "new" ? "Save sub category" : "Update sub category"}
        />
      }
    >
      <FormField label="Parent category" required>
        <select
          className={getFieldClass(false, "cursor-pointer px-2.5")}
          onChange={(e) => setSelectedType(e.target.value)}
          value={selectedType}
        >
          <option value="" disabled label="Select category" />
          {categories?.map((option: SingleCategory) => (
            <option key={option.id} value={option.slug} label={option.name} />
          ))}
        </select>
      </FormField>
      <FormField label="Sub category name" required>
        <input
          type="text"
          value={name}
          className={getFieldClass(false, "px-3")}
          placeholder="Enter sub category name"
          onChange={(e) => setName(e.target.value)}
        />
      </FormField>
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
        previewClass="h-40 w-full"
      />
    </AdminFormModal>
  );
};

export default AddOrEditSubCategoryModal;
