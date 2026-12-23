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
      <div className="max-w-64">
        <AdminImageSelector
          label="Main image *"
          newImage={media.mainImage}
          previousImage={product?.mainImageUrl}
          setNewImage={media.changeMainImage}
        />
        {formik.submitCount > 0 && formik.errors.mainImageUrl ? (
          <p role="alert" className="mt-1.5 text-xs text-red-700">
            {formik.errors.mainImageUrl}
          </p>
        ) : null}
      </div>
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
