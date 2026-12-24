import {
  Combobox,
  FormGrid,
  FormSection,
  SelectField,
} from "@/Components/ui";
import AttributesSection from "./AttributesSection";
import { ProductEditorState } from "./useProductEditor";

const ClassificationSection = ({ editor }: { editor: ProductEditorState }) => {
  const { field, formik, options } = editor;
  const pick = (name: "brandSlug" | "categorySlug") => ({
    ...field(name),
    // A saved value stays readable when its list no longer has it.
    valueLabel: formik.values[name],
    onChange: (value: string) => formik.setFieldValue(name, value),
  });

  return (
    <FormSection
      id="classification"
      title="Classification"
      description="Decides which pages and filters list the product."
    >
      <FormGrid cols={3}>
        <Combobox
          {...pick("brandSlug")}
          required
          label="Brand"
          options={options.brandOptions}
          placeholder="Select brand"
        />
        <SelectField
          {...field("productType")}
          required
          label="Main category"
          options={options.productTypeOptions}
          placeholder="Select main category"
        />
        <Combobox
          {...pick("categorySlug")}
          required
          label="Product category"
          options={options.categoryOptions}
          placeholder="Select category"
        />
      </FormGrid>
      <AttributesSection editor={editor} />
    </FormSection>
  );
};

export default ClassificationSection;
