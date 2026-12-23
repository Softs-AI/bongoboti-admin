import CustomTextEditorTwo from "@/Components/ReusableComponents/CustomTextEditorTwo";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";
import {
  Button,
  FormGrid,
  FormSection,
  IconButton,
  TextAreaField,
  TextField,
} from "@/Components/ui";
import { CLIENT_SIDE_URL } from "@/environment/environment";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { ProductFaq } from "./productForm";
import { ProductEditorState } from "./useProductEditor";

interface Props {
  editor: ProductEditorState;
}

export const DescriptionsSection = ({ editor: { formik } }: Props) => {
  const editorField = (
    name: "ingredients" | "productDescription" | "howToUse",
  ) => ({
    value: formik.values[name] || "",
    handleChange: (value: string) => formik.setFieldValue(name, value),
  });
  return (
    <FormSection
      id="descriptions"
      title="Descriptions"
      description="The tabs of the product page."
    >
      <CustomTextEditorTwo
        {...editorField("ingredients")}
        label="Fabric and weave details"
        placeholder="Fabric, weave, border and blouse piece details..."
      />
      <div>
        <CustomTextEditorTwo
          {...editorField("productDescription")}
          isRequired
          label="Product description"
          placeholder="Enter detailed product description..."
        />
        {formik.submitCount > 0 && formik.errors.productDescription ? (
          <p role="alert" className="mt-1.5 text-xs text-red-700">
            {formik.errors.productDescription}
          </p>
        ) : null}
      </div>
      <CustomTextEditorTwo
        {...editorField("howToUse")}
        label="Care instructions"
        placeholder="Wash, dry-clean and storage care instructions..."
      />
    </FormSection>
  );
};

export const FaqSection = ({ editor: { formik } }: Props) => {
  const { faqs } = formik.values;
  const setFaqs = (next: ProductFaq[]) => formik.setFieldValue("faqs", next);
  const change = (index: number, part: Partial<ProductFaq>) =>
    setFaqs(
      faqs.map((faq, position) =>
        position === index ? { ...faq, ...part } : faq,
      ),
    );

  return (
    <FormSection
      id="faqs"
      title="FAQs"
      description="Questions and answers shown on the product page."
      aside={
        <Button
          size="sm"
          icon={<FiPlus aria-hidden />}
          onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}
        >
          Add FAQ
        </Button>
      }
    >
      {faqs.length === 0 ? (
        <p className="text-sm text-gray-500">No FAQs added yet.</p>
      ) : null}
      {faqs.map((faq, index) => (
        <div
          key={index}
          className="flex items-start gap-2 border-t border-line pt-5 first:border-t-0 first:pt-0"
        >
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <TextField
              label={`Question ${index + 1}`}
              value={faq.question}
              onChange={(event) =>
                change(index, { question: event.target.value })
              }
            />
            <TextAreaField
              label={`Answer ${index + 1}`}
              rows={3}
              value={faq.answer}
              onChange={(event) => change(index, { answer: event.target.value })}
            />
          </div>
          <IconButton
            label={`Remove question ${index + 1}`}
            tone="danger"
            className="mt-6"
            onClick={() =>
              setFaqs(faqs.filter((_, position) => position !== index))
            }
          >
            <FiTrash2 aria-hidden className="size-4" />
          </IconButton>
        </div>
      ))}
    </FormSection>
  );
};

const ALT_FIELDS = [
  { name: "mainImageAlt", label: "Main image alt text" },
  { name: "imageOneAlt", label: "Image one alt text" },
  { name: "imageTwoAlt", label: "Image two alt text" },
  { name: "imageThreeAlt", label: "Image three alt text" },
] as const;

export const SeoSection = ({ editor: { field, formik } }: Props) => {
  const { values } = formik;
  return (
    <FormSection
      id="seo"
      title="SEO"
      description="Optional. Used by search engines and link previews."
    >
      <div
        role="group"
        aria-label="Search result preview"
        className="rounded-md bg-gray-50 px-4 py-3.5"
      >
        <p className="truncate text-xs text-gray-600">
          {`${(CLIENT_SIDE_URL ?? "").replace(/^https?:\/\//, "")}/product/${values.slug || "product-slug"}`}
        </p>
        <p className="mt-0.5 truncate text-base font-medium text-blue-700">
          {values.metaTitle || values.name || "Meta title"}
        </p>
        <p className="mt-0.5 line-clamp-2 max-w-[80ch] text-ui break-words text-gray-600">
          {values.metaDescription ||
            values.details ||
            "The meta description shows here."}
        </p>
      </div>
      <TextField
        {...field("metaTitle")}
        label="Meta title"
        placeholder="Page title in search results"
        helper={
          <SeoFieldMeter
            className=""
            kind="title"
            value={values.metaTitle}
            showWordCount
          />
        }
      />
      <TextAreaField
        {...field("metaDescription")}
        rows={3}
        label="Meta description"
        placeholder="One or two sentences for search results"
        helper={
          <SeoFieldMeter
            className=""
            kind="description"
            value={values.metaDescription}
            showWordCount
          />
        }
      />
      <TextAreaField
        {...field("keywords")}
        rows={3}
        label="Keywords"
        placeholder="dhakai jamdani saree, tangail saree, benarasi saree"
        helper={
          <SeoFieldMeter className="" kind="keywords" value={values.keywords} />
        }
      />
      <FormGrid>
        {ALT_FIELDS.map(({ name, label }) => (
          <TextField
            key={name}
            {...field(name)}
            label={label}
            placeholder="Describe the image"
            helper={
              <SeoFieldMeter className="" kind="alt" value={values[name]} />
            }
          />
        ))}
      </FormGrid>
    </FormSection>
  );
};
