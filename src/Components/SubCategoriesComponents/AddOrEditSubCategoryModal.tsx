import { BASE_URL_ADMIN } from "@/environment/environment";
import { SingleCategory } from "@/services/adminBannerBrandAndXategoryServices";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BiX } from "react-icons/bi";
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
    <div className="flex w-[500px] flex-col gap-4 rounded-xl bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Add New Sub Category modal</h2>
        <button onClick={handleClose}>
          <BiX size={30} />
        </button>
      </div>
      {currentFile ? (
        <>
          <img
            src={URL?.createObjectURL(currentFile)}
            alt=""
            className="h-[200px] w-full"
          />
          <button
            disabled={isUploading}
            onClick={() => setCurrentFile(null)}
            className="w-full rounded-lg bg-red-600 py-2 text-white disabled:bg-slate-300"
          >
            Delete
          </button>
        </>
      ) : (
        <div className="flex items-center justify-center">
          <input
            type="file"
            accept="image/*"
            name=""
            id=""
            onChange={(e) =>
              setCurrentFile(e?.target?.files && e?.target?.files[0])
            }
          />
        </div>
      )}
      <div className="mb-2 w-full">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Select Category
        </label>
        <select
          className="focus:shadow-outline w-full appearance-none rounded border border-slate-300 px-3 py-2 text-xs font-normal leading-tight focus:outline-none"
          style={{ minWidth: "100px" }}
          onChange={(e) => setSelectedType(e.target.value)}
          // onBlur={handleBlur}
          value={selectedType}
        >
          <option value="" disabled label="Select Product Type" />
          {categories?.map((option: SingleCategory) => (
            <option key={option.id} value={option.slug} label={option.name} />
          ))}
        </select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Sub Category Name
        </label>
        <input
          type="text"
          value={name}
          className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
          placeholder="Enter Sub Category name"
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <button
        disabled={
          isUploading || name.length === 0 || selectedType?.length === 0
        }
        onClick={handleUploadFilesOnAws}
        className="bg-primary w-full rounded-lg py-2 text-white disabled:bg-slate-300"
      >
        {isUploading ? (
          <div className="flex h-8 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-blue-500"></div>
          </div>
        ) : type === "new" ? (
          "Save"
        ) : (
          "Update"
        )}
      </button>
    </div>
  );
};

export default AddOrEditSubCategoryModal;
