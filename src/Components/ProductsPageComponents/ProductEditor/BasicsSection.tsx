import AiWriterBand from "@/Components/ReusableComponents/AiWriterBand";
import {
  FormGrid,
  FormSection,
  TextAreaField,
  TextField,
} from "@/Components/ui";
import { ProductEditorState } from "./useProductEditor";

const BasicsSection = ({ editor }: { editor: ProductEditorState }) => {
  const { field, ai, formik } = editor;
  return (
    <FormSection
      id="basics"
      title="Basics"
      description="What the product is called and how it is identified."
    >
      <TextField
        {...field("name")}
        required
        label="Product name"
        placeholder="e.g. Mint green katan saree"
      />
      <FormGrid cols={3}>
        <TextField
          {...field("slug")}
          required
          label="Slug"
          placeholder="product-slug"
          helper="Follows the product name."
        />
        <TextField
          {...field("sku")}
          label="SKU (barcode)"
          placeholder="Barcode number"
        />
        <TextField
          {...field("posProductId")}
          label="POS product ID"
          helper="Sent with orders pushed to the POS."
        />
      </FormGrid>
      <TextAreaField
        {...field("details")}
        required
        rows={4}
        label="Product brief"
        placeholder="Shown on product cards and listings"
      />

      <AiWriterBand
        title="Write the content with AI"
        description="Fills the brief, descriptions, FAQs, SEO fields and classification from the product name. Pricing, stock and images stay as they are."
        notes={ai.notes}
        onNotesChange={ai.setNotes}
        placeholder="Optional notes, e.g. fabric, weave, occasion, colour, what makes it special"
        action="Auto fill by AI"
        onRun={ai.autofill}
        running={ai.isFilling}
        disabled={!formik.values.name?.trim()}
      />
    </FormSection>
  );
};

export default BasicsSection;
