import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleBrand,
  SingleCategory,
  SingleHomeContent,
} from "@/services/adminBannerBrandAndXategoryServices";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BiX } from "react-icons/bi";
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
    <div className="flex max-h-[90vh] w-[600px]  flex-col gap-4 overflow-auto rounded-xl bg-white p-4 lg:w-[800px]">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Add Homepage Type modal</h2>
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
      <div className="flex w-full items-center gap-4">
        <div className="mb-2 w-full">
          <label className="mb-2 block text-sm font-bold text-gray-700">
            Select Type
          </label>
          <select
            className="focus:shadow-outline w-full appearance-none rounded border border-slate-400 px-3 py-2 text-xs font-normal leading-tight focus:outline-none"
            style={{ minWidth: "100px" }}
            onChange={(e) => setSelectedType(e.target.value)}
            // onBlur={handleBlur}
            value={selectedType}
            required
          >
            <option value="" disabled label="Select Product Type" />
            <option value="category" label="Category" />
            <option value="brand" label="Brand" />
          </select>
        </div>
        <div className="mb-2 w-full">
          <label className="mb-2 block text-sm font-bold text-gray-700">
            Select {selectedType === "brand" ? "Brand" : "Category"}
          </label>
          <select
            className="focus:shadow-outline w-full appearance-none rounded border border-slate-400 px-3 py-2 text-xs font-normal leading-tight focus:outline-none"
            style={{ minWidth: "100px" }}
            onChange={(e) => setSelectedOption(e.target.value)}
            // onBlur={handleBlur}
            value={selectedOption}
            required
          >
            <option value="" disabled label="Select url" />
            {options?.map((option: any) => (
              <option
                key={option.value}
                value={option.value}
                label={option.label}
              />
            ))}
          </select>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="w-full">
          <label className="mb-2 block text-sm font-bold text-gray-700">
            Meta Title
          </label>
          <input
            type="text"
            value={metaTitle}
            className="w-full rounded-lg border border-slate-400 px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
            placeholder="Enter Meta Title"
            onChange={(e) => setMetaTitle(e.target.value)}
          />
          <SeoFieldMeter kind="title" value={metaTitle} showWordCount />
        </div>
        <div className="w-full">
          <label className="mb-2 block text-sm font-bold text-gray-700">
            Image Alt
          </label>
          <input
            type="text"
            value={imageAlt}
            className="w-full rounded-lg border border-slate-400 px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
            placeholder="Enter image alt"
            onChange={(e) => setImageAlt(e.target.value)}
          />
          <SeoFieldMeter kind="alt" value={imageAlt} />
        </div>
      </div>
      <div>
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Meta Description
        </label>
        <textarea
          className="focus:shadow-outline h-[100px] w-full appearance-none rounded border border-slate-400 px-3 py-2 text-sm font-normal leading-tight focus:outline-none"
          value={metaDescription}
          placeholder="Enter meta descriptions"
          onChange={(e) => setMetaDescription(e.target.value)}
        />
        <SeoFieldMeter kind="description" value={metaDescription} showWordCount />
      </div>
      <div>
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Keywords
        </label>
        <textarea
          className="focus:shadow-outline h-[100px] w-full appearance-none rounded border border-slate-400 px-3 py-2 text-sm font-normal leading-tight focus:outline-none"
          value={keywords}
          placeholder="Enter keywords"
          onChange={(e) => setKeywords(e.target.value)}
        />
        <SeoFieldMeter kind="keywords" value={keywords} />
      </div>
      <button
        disabled={isUploading || selectedType?.length === 0}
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

export default AddOrEditHomepageModal;
