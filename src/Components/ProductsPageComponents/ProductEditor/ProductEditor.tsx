import { SectionNav } from "@/Components/SettingsUI/SettingsUI";
import {
  Button,
  buttonClass,
  ErrorState,
  FormFooter,
  PageHeader,
  Skeleton,
} from "@/Components/ui";
import { CLIENT_SIDE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import { FiExternalLink } from "react-icons/fi";
import { Link } from "react-router-dom";
import BasicsSection from "./BasicsSection";
import ClassificationSection from "./ClassificationSection";
import {
  DescriptionsSection,
  FaqSection,
  SeoSection,
} from "./ContentSections";
import MediaSection from "./MediaSection";
import PricingSection from "./PricingSection";
import { EDITOR_SECTIONS } from "./productForm";
import RelatedSection from "./RelatedSection";
import StatusSections from "./StatusSections";
import { useProductEditor } from "./useProductEditor";

interface Props {
  /** "new" or "edit". */
  type: string;
  productId?: string;
}

/** Adds or edits a product. */
const ProductEditor = ({ type, productId }: Props) => {
  const editor = useProductEditor(type, productId);
  const { formik, isEdit, product } = editor;

  const errors = Object.values(formik.errors).filter(
    (message) => typeof message === "string",
  );
  const showErrors = formik.submitCount > 0 && errors.length > 0;

  return (
    <div className="max-w-6xl">
      <PageHeader
        title={isEdit ? "Edit product" : "Add product"}
        description={
          isEdit ? product?.name : "Fields marked * are required."
        }
        actions={
          isEdit && product?.slug && CLIENT_SIDE_URL ? (
            <a
              href={`${CLIENT_SIDE_URL}/product/${product.slug}`}
              target="_blank"
              rel="noreferrer"
              className={buttonClass("secondary")}
            >
              <FiExternalLink aria-hidden />
              View on site
            </a>
          ) : undefined
        }
      />

      {editor.isError ? (
        <ErrorState
          message="This product could not be loaded."
          onRetry={() => editor.refetch()}
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[10rem_minmax(0,1fr)]">
          <SectionNav sections={EDITOR_SECTIONS} />
          {editor.isLoading ? (
            <EditorSkeleton />
          ) : (
            <form
              noValidate
              onSubmit={formik.handleSubmit}
              className="min-w-0"
            >
              <BasicsSection editor={editor} />
              <MediaSection editor={editor} />
              <PricingSection editor={editor} />
              <ClassificationSection editor={editor} />
              <StatusSections editor={editor} />
              <RelatedSection editor={editor} />
              <DescriptionsSection editor={editor} />
              <FaqSection editor={editor} />
              <SeoSection editor={editor} />

              <FormFooter
                status={
                  showErrors ? (
                    <span
                      className="line-clamp-2 text-red-700"
                      title={errors.join(", ")}
                    >
                      {errors.length === 1
                        ? errors[0]
                        : `${errors.length} fields need attention: ${errors.join(", ")}`}
                    </span>
                  ) : editor.media.isUploading ? (
                    "Uploading images"
                  ) : undefined
                }
              >
                <Link
                  to={ROUTES.PRODUCTS.HOME}
                  className={buttonClass("secondary")}
                >
                  Cancel
                </Link>
                <Button
                  type="submit"
                  variant="primary"
                  loading={formik.isSubmitting}
                  disabled={editor.media.isUploading}
                >
                  {isEdit ? "Update product" : "Save product"}
                </Button>
              </FormFooter>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductEditor;

const EditorSkeleton = () => (
  <div aria-busy="true" className="divide-y divide-line">
    {[3, 2, 3].map((fields, section) => (
      <div
        key={section}
        className="grid gap-x-10 gap-y-4 py-6 first:pt-0 xl:grid-cols-[14rem_minmax(0,1fr)]"
      >
        <Skeleton className="h-4 w-24" />
        <div className="flex flex-col gap-5">
          {Array.from({ length: fields }, (_, index) => (
            <div key={index} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);
