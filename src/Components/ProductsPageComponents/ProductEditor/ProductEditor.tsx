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
import EditorRail from "./EditorRail";
import MediaSection from "./MediaSection";
import PricingSection from "./PricingSection";
import { EDITOR_SECTIONS, REQUIRED_FIELDS } from "./productForm";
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

  const goToFirstError = () => {
    const section = EDITOR_SECTIONS.find(({ id }) =>
      REQUIRED_FIELDS[id]?.some((name) => formik.errors[name]),
    );
    if (section)
      document
        .getElementById(section.id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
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
      ) : editor.isLoading ? (
        <EditorSkeleton />
      ) : (
        <form noValidate onSubmit={formik.handleSubmit}>
          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <EditorRail editor={editor} />
            <div className="flex min-w-0 flex-col gap-5 max-xl:[&>section]:scroll-mt-16">
              <BasicsSection editor={editor} />
              <MediaSection editor={editor} />
              <PricingSection editor={editor} />
              <ClassificationSection editor={editor} />
              <StatusSections editor={editor} />
              <RelatedSection editor={editor} />
              <DescriptionsSection editor={editor} />
              <FaqSection editor={editor} />
              <SeoSection editor={editor} />
            </div>
          </div>

          <FormFooter
            status={
              showErrors ? (
                <span className="flex items-center gap-2.5">
                  <span
                    className="line-clamp-2 text-red-700"
                    title={errors.join(", ")}
                  >
                    {errors.length === 1
                      ? errors[0]
                      : `${errors.length} fields need attention`}
                  </span>
                  <Button size="sm" onClick={goToFirstError}>
                    Show
                  </Button>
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
  );
};

export default ProductEditor;

const EditorSkeleton = () => (
  <div
    aria-busy="true"
    className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]"
  >
    <div className="flex min-w-0 flex-col gap-5">
      {[3, 2, 3].map((fields, section) => (
        <div
          key={section}
          className="flex flex-col gap-5 rounded-lg border border-line bg-surface p-5 shadow-panel"
        >
          <Skeleton className="h-4 w-24" />
          {Array.from({ length: fields }, (_, index) => (
            <div key={index} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
      ))}
    </div>
    <Skeleton className="hidden h-120 w-full xl:block" />
  </div>
);
