import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import { Field, FormSection, TextField } from "@/Components/ui";
import AddImagesComponent from "../AddImagesComponent";
import { ProductEditorState } from "./useProductEditor";

const MediaSection = ({ editor }: { editor: ProductEditorState }) => {
  const { field, formik, media, product } = editor;
  return (
    <FormSection
      id="media"
      title="Media"
      description="The main image shows on listings and at the top of the product page, the others in its gallery."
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
        />
        <Field group label="Gallery images">
          {() => (
            <AddImagesComponent
              images={media.images}
              updateImages={media.setImages}
              onUploadingChange={media.setIsGalleryUploading}
              folderName="products"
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
    </FormSection>
  );
};

export default MediaSection;
