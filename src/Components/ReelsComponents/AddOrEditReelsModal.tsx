import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BiX } from "react-icons/bi";
import SelectCombineProductModal from "../ProductsPageComponents/SelectCombineProductModal";
import Modal from "../ReusableComponents/Modal/Modal";
import { getAdminCategoryListApi } from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";

interface Props {
  handleUpdateBanners: () => void;
  handleClose: () => void;
  type: "new" | "edit";
  editData?: any;
}

const AddOrEditReelsModal = ({
  handleUpdateBanners,
  handleClose,
  type,
  editData,
}: Props) => {
  const [videoUrl, setVideoUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [keywords, setKeywords] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const [selectedCombinedProduct, setSelectedCombinedProduct] =
    useState<AdminSingleProductType | null>(null);

  const [showModal, setShowModal] = useState(false);

  /* --------------------------------------------
     EDIT MODE PREFILL
  ---------------------------------------------*/
  useEffect(() => {
    if (type === "edit" && editData) {
      setVideoUrl(editData.videoUrl);
      setThumbnailUrl(editData.thumbnailUrl || "");
      setMetaTitle(editData.metaTitle || "");
      setMetaDescription(editData.metaDescription || "");
      setImageAlt(editData.imageAlt || "");
      setKeywords(editData.keywords || "");
      setSelectedCombinedProduct(editData.productId || null);
      setSelectedCategory(editData.categoryId || "");
    }
  }, [type, editData]);

  /* --------------------------------------------
     UPLOAD VIDEO TO AWS
  ---------------------------------------------*/
  const uploadVideoToAws = async (): Promise<string | null> => {
    if (!videoFile) return videoUrl || null;

    try {
      const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-video`, {
        filename: videoFile.name,
        contentType: videoFile.type,
      });

      await fetch(res.data.signed_url, {
        method: "PUT",
        headers: {
          "Content-Type": videoFile.type,
        },
        body: videoFile,
      });

      return res.data.key;
    } catch (error) {
      toast.error("Video upload failed");
      return null;
    }
  };

  const uploadThumbnailToAws = async (): Promise<string | null> => {
    if (!thumbnailFile) return thumbnailUrl || null;

    try {
      const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, {
        filename: thumbnailFile.name,
        contentType: thumbnailFile.type,
        folderName: "thumbnails",
        extension: "png",
      });

      await fetch(res.data.signed_url, {
        method: "PUT",
        headers: {
          "Content-Type": thumbnailFile.type,
        },
        body: thumbnailFile,
      });

      return res.data.key;
    } catch (error) {
      toast.error("Thumbnail upload failed");
      return null;
    }
  };

  /* --------------------------------------------
     SAVE / UPDATE REEL
  ---------------------------------------------*/
  const handleSave = async () => {
    if (!selectedCombinedProduct?._id) {
      toast.error("Please select a product");
      return;
    }

    if (!selectedCategory) {
      toast.error("Please select a category");
      setIsUploading(false);
      return;
    }

    setIsUploading(true);

    try {
      // 1️⃣ Upload video if new file selected
      const uploadedVideoUrl = await uploadVideoToAws();
      const uploadedThumbnailUrl = await uploadThumbnailToAws();

      if (!uploadedVideoUrl || !uploadedThumbnailUrl) {
        setIsUploading(false);
        return;
      }

      if (!uploadedVideoUrl) {
        setIsUploading(false);
        return;
      }

      // 2️⃣ Prepare payload
      const payload = {
        videoUrl: uploadedVideoUrl,
        thumbnailUrl: uploadedThumbnailUrl,
        productId: selectedCombinedProduct._id,
        categoryId: selectedCategory,
        metaTitle,
        metaDescription,
        imageAlt,
        keywords,
      };


      // 3️⃣ Save to database
      if (type === "new") {
        await axios.post(`${BASE_URL_ADMIN}/reels/add-new`, payload);
        toast.success("Reel added successfully");
      } else {
        await axios.patch(
          `${BASE_URL_ADMIN}/reels/update/${editData._id}`,
          payload,
        );
        toast.success("Reel updated successfully");
      }

      handleUpdateBanners();
      handleClose();
    } catch {
      toast.error("Failed to save reel");
    } finally {
      setIsUploading(false);
    }
  };

  const { api, getKey } = getAdminCategoryListApi({ categoryType: "product" });
  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  return (
    <div className="h-auto w-[500px] bg-white p-4">
      {/* HEADER */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          {type === "new" ? "Add Reel" : "Edit Reel"}
        </h2>
        <button onClick={handleClose}>
          <BiX size={28} />
        </button>
      </div>

      {/* PRODUCT SELECT */}
      <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
        {selectedCombinedProduct ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={`${AWS_IMAGE_URL}/${selectedCombinedProduct.mainImageUrl}`}
                alt={selectedCombinedProduct.name}
                className="h-16 w-16 rounded-lg border object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://via.placeholder.com/64?text=No+Image";
                }}
              />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {selectedCombinedProduct.name}
                </p>
                <p className="text-xs text-gray-500">Linked product</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setSelectedCombinedProduct(null)}
                className="rounded border px-3 py-1 text-xs"
              >
                Clear
              </button>
              <button
                onClick={() => setShowModal(true)}
                className="rounded bg-blue-600 px-3 py-1 text-xs text-white"
              >
                Change
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">No product selected</p>
            <button
              onClick={() => setShowModal(true)}
              className="rounded bg-blue-600 px-4 py-2 text-sm text-white"
            >
              Select Product
            </button>
          </div>
        )}
      </div>
      {/* CATEGORY SELECT */}
      <div className="mb-4">
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Category
        </label>

        <div className="relative">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            disabled={isLoading}
            className="w-full appearance-none rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:bg-gray-100"
          >
            <option value="">
              {isLoading ? "Loading categories..." : "Select a category"}
            </option>

            {data?.results?.map((cat: any) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Dropdown Icon */}
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* VIDEO UPLOAD */}
      <div className="mb-4">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Reel Video
        </label>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center hover:bg-gray-100">
          <input
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
          />

          {videoFile ? (
            <>
              <p className="text-sm font-medium text-gray-800">
                {videoFile.name}
              </p>
              <p className="text-xs text-gray-500">Will upload on save</p>
            </>
          ) : videoUrl ? (
            <>
              <p className="text-sm font-medium text-green-600">
                Video already uploaded
              </p>
              <p className="text-xs text-gray-500">
                Upload new video to replace
              </p>
            </>
          ) : (
            <>
              <p className="text-sm text-gray-600">
                Click to upload or drag & drop
              </p>
              <p className="text-xs text-gray-400">MP4, MOV, WEBM</p>
            </>
          )}
        </label>
      </div>

      {/* thumbnail upload  */}
      {/* THUMBNAIL UPLOAD */}
      <div className="mb-4">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Reel Thumbnail
        </label>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center hover:bg-gray-100">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
          />

          {thumbnailFile ? (
            <>
              <img
                src={URL.createObjectURL(thumbnailFile)}
                alt="Thumbnail Preview"
                className="mb-2 h-24 rounded object-cover"
              />
              <p className="text-xs text-gray-500">Will upload on save</p>
            </>
          ) : thumbnailUrl ? (
            <>
              <img
                src={`${AWS_IMAGE_URL}/${thumbnailUrl}`}
                alt="Thumbnail"
                className="mb-2 h-24 rounded object-cover"
              />
              <p className="text-xs text-gray-500">
                Upload new image to replace
              </p>
            </>
          ) : (
            <>
              <p className="text-sm text-gray-600">Click to upload thumbnail</p>
              <p className="text-xs text-gray-400">
                JPG, PNG, WEBP (Recommended 9:16)
              </p>
            </>
          )}
        </label>
      </div>

      {/* SEO FIELDS */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <input
            placeholder="Meta Title"
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
          <SeoFieldMeter kind="title" value={metaTitle} showWordCount />
        </div>
        <div>
          <input
            placeholder="Image Alt"
            value={imageAlt}
            onChange={(e) => setImageAlt(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
          <SeoFieldMeter kind="alt" value={imageAlt} />
        </div>
        <div className="col-span-2">
          <textarea
            placeholder="Meta Description"
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
          <SeoFieldMeter
            kind="description"
            value={metaDescription}
            showWordCount
          />
        </div>
        <div className="col-span-2">
          <textarea
            placeholder="Keywords"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
          <SeoFieldMeter kind="keywords" value={keywords} />
        </div>
      </div>

      {/* SAVE BUTTON */}
      <button
        onClick={handleSave}
        disabled={isUploading}
        className="mt-4 w-full rounded-lg bg-primary py-2 text-white disabled:bg-gray-300"
      >
        {isUploading
          ? "Saving..."
          : type === "new"
            ? "Save Reel"
            : "Update Reel"}
      </button>

      {/* PRODUCT SELECT MODAL */}
      <Modal showModal={showModal} setShowModal={setShowModal}>
        <SelectCombineProductModal
          handleClose={() => setShowModal(false)}
          selectedCombinedProduct={selectedCombinedProduct as any}
          setSelectedCombinedProduct={setSelectedCombinedProduct as any}
        />
      </Modal>
    </div>
  );
};

export default AddOrEditReelsModal;
