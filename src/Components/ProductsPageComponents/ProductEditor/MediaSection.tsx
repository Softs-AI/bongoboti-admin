import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import { Field, FormSection, TextField } from "@/Components/ui";
import AddImagesComponent from "../AddImagesComponent";
import { PRODUCT_IMAGE_CLASS } from "./productImage";
import { ProductEditorState } from "./useProductEditor";
import { useProductImageCrop } from "./useProductImageCrop";

const MediaSection = ({ editor }: { editor: ProductEditorState }) => {
  const { field, formik, media, product } = editor;
  const { cropFiles, cropDialog } = useProductImageCrop();
  return (
    <FormSection
      id="media"
      title="Media"
      description="The main image shows on listings and at the top of the product page, the others in its gallery. Photos are 2:3 portrait, best at 1200 × 1800 px; any other shape is cropped here first."
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-[13rem_minmax(0,1fr)]">
        <AdminImageSelector
          label="Main image"
          required
          className="w-full max-w-52"
          loading={media.isMainUploading}
          error={formik.submitCount > 0 && formik.errors.mainImageUrl}
          newImage={media.mainImage}
          previousImage={product?.mainImageUrl}
          setNewImage={media.changeMainImage}
          previewClass={PRODUCT_IMAGE_CLASS}
          prepare={async (file) => (await cropFiles([file]))[0]}
        />
        <Field group label="Gallery images">
          {() => (
            <AddImagesComponent
              images={media.images}
              updateImages={media.setImages}
              onUploadingChange={media.setIsGalleryUploading}
              folderName="products"
              imageClass={PRODUCT_IMAGE_CLASS}
              prepare={cropFiles}
            />
          )}
        </Field>
      </div>
      <TextField
        {...field("video")}
        label="YouTube video URL"
        placeholder="https://www.youtube.com/embed/..."
        helper="Use the YouTube embed URL."
      />
      {cropDialog}
    </FormSection>
  );
};

export default MediaSection;
