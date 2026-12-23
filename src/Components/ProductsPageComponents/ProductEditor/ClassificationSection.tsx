import {
  Combobox,
  FormGrid,
  FormSection,
  MultiSelect,
  SelectField,
  TextField,
} from "@/Components/ui";
import { ProductEditorState } from "./useProductEditor";

const ClassificationSection = ({ editor }: { editor: ProductEditorState }) => {
  const { field, formik, options, picks } = editor;
  const pick = (name: "brandSlug" | "categorySlug" | "origin") => ({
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
        <Combobox
          {...pick("origin")}
          clearable
          label="Region or weave"
          options={options.originOptions}
          placeholder="e.g. Dhakai"
        />
        <MultiSelect
          label="Occasion"
          value={picks.occasions}
          options={options.occasionOptions}
          onChange={picks.setOccasions}
          placeholder="Select occasions"
        />
        <MultiSelect
          label="Fabric"
          value={picks.fabrics}
          options={options.fabricOptions}
          onChange={picks.setFabrics}
          placeholder="Select fabrics"
        />
        <TextField {...field("size")} label="Size" placeholder="Free size" />
      </FormGrid>
    </FormSection>
  );
};

export default ClassificationSection;
