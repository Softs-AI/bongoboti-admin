import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/Components/ui";
import AdminFormModal, {
  FormActions,
  FormField,
  FormSection,
} from "@/Components/ReusableComponents/AdminFormModal";
import { fieldLabelClass, getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import LocalFilePicker from "@/Components/ReusableComponents/LocalFilePicker";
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
    <>
      <AdminFormModal
        title={type === "new" ? "Add reel" : "Update reel"}
        maxWidth="max-w-3xl"
        onClose={handleClose}
        footer={
          <FormActions
            onCancel={handleClose}
            onSave={handleSave}
            isSaving={isUploading}
            saveLabel={type === "new" ? "Save reel" : "Update reel"}
          />
        }
      >
        <FormSection title="Product">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="min-w-0">
              <span className={fieldLabelClass}>
                Linked product<span className="text-red-600">*</span>
              </span>
              {selectedCombinedProduct ? (
                <div className="flex items-center gap-3">
                  <img
                    src={`${AWS_IMAGE_URL}/${selectedCombinedProduct.mainImageUrl}`}
                    alt=""
                    className="size-12 shrink-0 rounded-md border border-line object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.visibility =
                        "hidden";
                    }}
                  />
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-sm font-medium text-gray-900">
                      {selectedCombinedProduct.name}
                    </p>
                    <div className="mt-1 flex gap-1.5">
                      <Button size="sm" onClick={() => setShowModal(true)}>
                        Change
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedCombinedProduct(null)}
                      >
                        Clear
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <Button onClick={() => setShowModal(true)}>
                  Select product
                </Button>
              )}
            </div>

            <FormField label="Category" required>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                disabled={isLoading}
                className={getFieldClass(false, "cursor-pointer px-2.5")}
              >
                <option value="">
                  {isLoading ? "Loading categories…" : "Select a category"}
                </option>

                {data?.results?.map((cat: any) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
        </FormSection>

        <FormSection
          title="Video"
          subtitle="Files are uploaded when you save."
        >
          <div className="grid grid-cols-2 gap-4 sm:max-w-md">
            <LocalFilePicker
              label="Reel video"
              required
              kind="video"
              file={videoFile}
              existingUrl={
                videoUrl ? `${AWS_IMAGE_URL}/${videoUrl}` : undefined
              }
              onChange={setVideoFile}
              disabled={isUploading}
              previewClass="aspect-[9/16] w-full"
              hint="MP4, MOV or WEBM."
            />
            <LocalFilePicker
              label="Thumbnail"
              required
              file={thumbnailFile}
              existingUrl={
                thumbnailUrl ? `${AWS_IMAGE_URL}/${thumbnailUrl}` : undefined
              }
              onChange={setThumbnailFile}
              disabled={isUploading}
              previewClass="aspect-[9/16] w-full"
              hint="JPG, PNG or WEBP, 9:16."
            />
          </div>
        </FormSection>

        <FormSection title="SEO" subtitle="Optional. Shapes how this appears in search.">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField label="Meta title">
              <input
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                className={getFieldClass(false, "px-3")}
              />
              <SeoFieldMeter kind="title" value={metaTitle} showWordCount />
            </FormField>
            <FormField label="Image alt">
              <input
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                className={getFieldClass(false, "px-3")}
              />
              <SeoFieldMeter kind="alt" value={imageAlt} />
            </FormField>
            <FormField label="Meta description">
              <textarea
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
              />
              <SeoFieldMeter
                kind="description"
                value={metaDescription}
                showWordCount
              />
            </FormField>
            <FormField label="Keywords">
              <textarea
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
              />
              <SeoFieldMeter kind="keywords" value={keywords} />
            </FormField>
          </div>
        </FormSection>
      </AdminFormModal>

      {/* PRODUCT SELECT MODAL */}
      <Modal showModal={showModal} setShowModal={setShowModal}>
        <SelectCombineProductModal
          handleClose={() => setShowModal(false)}
          selectedCombinedProduct={selectedCombinedProduct as any}
          setSelectedCombinedProduct={setSelectedCombinedProduct as any}
        />
      </Modal>
    </>
  );
};

export default AddOrEditReelsModal;
