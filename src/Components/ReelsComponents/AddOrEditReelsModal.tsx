import {
  Button,
  Field,
  FormColumns,
  FileField,
  FormDialog,
  FormGrid,
  FormSection,
  SelectField,
  Thumb,
} from "@/Components/ui";
import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminCategoryListApi } from "@/services/adminBannerBrandAndXategoryServices";
import { SingleReelDetails } from "@/services/adminReelsServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import SelectCombineProductModal from "../ProductsPageComponents/SelectCombineProductModal";
import { uploadToFolder } from "../ReusableComponents/catalogueForm";
import SeoFields from "../ReusableComponents/SeoFields";
import { RecordDialogProps } from "../ReusableComponents/useRecordDialog";

/** What the form needs of the linked product. */
interface LinkedProduct {
  _id: string;
  name: string;
  mainImageUrl: string;
}

const fileUrl = (key?: string) => (key ? `${AWS_IMAGE_URL}/${key}` : undefined);

const uploadVideo = async (file: File) => {
  const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-video`, {
    filename: file.name,
    contentType: file.type,
  });
  await fetch(res.data.signed_url, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  return res.data.key as string;
};

/** Key of the picked file once uploaded, or the saved one. Null on failure. */
const resolveKey = async (
  file: File | null,
  savedKey: string | undefined,
  upload: (file: File) => Promise<string>,
  errorMessage: string,
) => {
  if (!file) return savedKey || null;
  try {
    return await upload(file);
  } catch {
    toast.error(errorMessage);
    return null;
  }
};

const AddOrEditReelsModal = ({
  open,
  onClose,
  onSaved,
  type,
  record,
}: RecordDialogProps<SingleReelDetails & { categoryId?: string }>) => {
  const isEdit = type === "edit";
  const [video, setVideo] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [product, setProduct] = useState<LinkedProduct | null>(
    record?.productId || null,
  );
  const [categoryId, setCategoryId] = useState(record?.categoryId || "");
  const [seo, setSeo] = useState({
    metaTitle: record?.metaTitle || "",
    metaDescription: record?.metaDescription || "",
    imageAlt: record?.imageAlt || "",
    keywords: record?.keywords || "",
  });
  const [isPickingProduct, setIsPickingProduct] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { api, getKey } = getAdminCategoryListApi({ categoryType: "product" });
  const { data: categories, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleSubmit = async () => {
    if (!product?._id) {
      toast.error("Please select a product");
      return;
    }
    if (!categoryId) {
      toast.error("Please select a category");
      return;
    }

    setIsSaving(true);
    try {
      const videoUrl = await resolveKey(
        video,
        record?.videoUrl,
        uploadVideo,
        "Video upload failed",
      );
      const thumbnailUrl = await resolveKey(
        thumbnail,
        record?.thumbnailUrl,
        (file) => uploadToFolder(file, "thumbnails"),
        "Thumbnail upload failed",
      );
      if (!videoUrl || !thumbnailUrl) return;

      const payload = {
        videoUrl,
        thumbnailUrl,
        productId: product._id,
        categoryId,
        ...seo,
      };
      if (isEdit) {
        await axios.patch(
          `${BASE_URL_ADMIN}/reels/update/${record?._id}`,
          payload,
        );
        toast.success("Reel updated successfully");
      } else {
        await axios.post(`${BASE_URL_ADMIN}/reels/add-new`, payload);
        toast.success("Reel added successfully");
      }
      onSaved();
      onClose();
    } catch {
      toast.error("Failed to save reel");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <FormDialog
        open={open}
        onClose={onClose}
        size="xl"
        title={isEdit ? "Edit reel" : "Add reel"}
        description={isEdit ? record?.productId?.name : undefined}
        submitLabel="Save reel"
        onSubmit={handleSubmit}
        saving={isSaving}
      >
        <FormColumns
          aside={
            <FormSection
              title="Video"
              description="Files are uploaded when you save."
            >
              <div className="grid grid-cols-2 gap-4">
                <FileField
                  label="Reel video"
                  required
                  kind="video"
                  value={video}
                  savedUrl={fileUrl(record?.videoUrl)}
                  onChange={setVideo}
                  disabled={isSaving}
                  previewClass="aspect-[9/16]"
                  helper="MP4, MOV or WEBM."
                />
                <FileField
                  label="Thumbnail"
                  required
                  value={thumbnail}
                  savedUrl={fileUrl(record?.thumbnailUrl)}
                  onChange={setThumbnail}
                  disabled={isSaving}
                  previewClass="aspect-[9/16]"
                  helper="JPG, PNG or WEBP, 9:16."
                />
              </div>
            </FormSection>
          }
        >
          <FormSection title="Product">
            <FormGrid>
              <Field label="Linked product" required group>
                {product ? (
                  <div className="flex items-center gap-3">
                    <Thumb src={product.mainImageUrl} className="size-14" />
                    <div className="min-w-0">
                      <p
                        title={product.name}
                        className="line-clamp-2 text-sm font-medium text-gray-900"
                      >
                        {product.name}
                      </p>
                      <div className="mt-1 flex gap-1.5">
                        <Button
                          size="sm"
                          onClick={() => setIsPickingProduct(true)}
                        >
                          Change
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setProduct(null)}
                        >
                          Clear
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <Button onClick={() => setIsPickingProduct(true)}>
                    Select product
                  </Button>
                )}
              </Field>
              <SelectField
                label="Category"
                required
                disabled={isLoading}
                placeholder={
                  isLoading ? "Loading categories…" : "Select a category"
                }
                value={categoryId}
                options={(categories?.results ?? []).map((category) => ({
                  value: category._id,
                  label: category.name,
                }))}
                onChange={(event) => setCategoryId(event.target.value)}
              />
            </FormGrid>
          </FormSection>
          <FormSection
            title="Search results"
            description="Optional. How the reel appears on Google."
          >
            <SeoFields
              values={seo}
              onChange={(change) =>
                setSeo((current) => ({ ...current, ...change }))
              }
              imageAltPlaceholder="Describe the thumbnail"
            />
          </FormSection>
        </FormColumns>
      </FormDialog>

      {isPickingProduct ? (
        <SelectCombineProductModal
          handleClose={() => setIsPickingProduct(false)}
          setSelectedCombinedProduct={setProduct}
        />
      ) : null}
    </>
  );
};

export default AddOrEditReelsModal;
