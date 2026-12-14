import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleBrand,
  SingleCategory,
} from "@/services/adminBannerBrandAndXategoryServices";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { BiX } from "react-icons/bi";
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
    <div className="flex max-h-[90vh] w-[600px]  flex-col gap-4 overflow-auto rounded-xl bg-white p-4 lg:w-[800px]">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Add New Banner modal</h2>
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
          <label
            htmlFor="image-upload"
            className="flex flex-col items-center justify-center w-full max-w-sm h-40 cursor-pointer rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 transition-all group"
          >
            <div className="flex flex-col items-center justify-center text-center px-4">
              <svg
                className="w-10 h-10 text-gray-400 group-hover:text-primary transition"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M7 16V12M12 16V8M17 16V12M3 20h18"
                />
              </svg>

              <p className="mt-2 text-sm text-gray-600">
                <span className="font-semibold text-primary">
                  Click to upload
                </span>{" "}
                or drag & drop
              </p>
              <p className="text-xs text-gray-400 mt-1">
                PNG, JPG, JPEG (max 5MB)
              </p>
            </div>

            <input
              id="image-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) =>
                setCurrentFile(e.target.files && e.target.files[0])
              }
            />
          </label>
        </div>
      )}
      {/* <div className="mb-2 w-full">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Select Redirect Page
        </label>
        <select
          className="focus:shadow-outline w-full appearance-none rounded border border-slate-400 px-3 py-2 text-xs font-normal leading-tight focus:outline-none"
          style={{ minWidth: "100px" }}
          onChange={(e) => setSelectedType(e.target.value)}
          // onBlur={handleBlur}
          value={selectedType}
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
      </div> */}
      <div className="w-full">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Redirect URL
        </label>
        <input
          type="text"
          value={redirectUrl}
          className="w-full rounded-lg border border-slate-400 px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
          placeholder="https://bongoboti/category/bb-cream"
          onChange={(e) => setRedirectUrl(e.target.value)}
        />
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
      <div className="flex items-center gap-4">
        <div className="w-full">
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
        <div className="w-full">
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
      </div>
      <button
        disabled={
          isUploading || !currentFile || redirectUrl.length === 0
          // selectedOption.length === 0 ||
          // selectedType.length === 0
        }
        onClick={handleUploadFilesOnAws}
        className="bg-primary w-full rounded-lg py-2 text-white disabled:bg-slate-300"
      >
        {isUploading ? (
          <div className="flex h-8 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-blue-500"></div>
          </div>
        ) : (
          "Save"
        )}
      </button>
    </div>
  );
};;;;;;;

export default AddBannerModal;
