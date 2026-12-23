import { FormGrid, FormSection, NumberField } from "@/Components/ui";
import { PRODUCT_FLAGS, ProductFlag } from "../productFlags";
import ProductFlagSwitches from "../ProductFlagSwitches";
import { ProductEditorState } from "./useProductEditor";

/** Status switches, stock and the position in listings. */
const StatusSections = ({ editor }: { editor: ProductEditorState }) => {
  const { field, formik } = editor;
  const isOn = (flag: ProductFlag) => String(formik.values[flag]) === "true";

  return (
    <>
      <FormSection
        id="status"
        title="Status and stock"
        description={`${PRODUCT_FLAGS.filter(({ name }) => isOn(name)).length} of ${PRODUCT_FLAGS.length} enabled`}
      >
        <ProductFlagSwitches
          tiles
          isOn={isOn}
          onChange={(flag, checked) =>
            formik.setFieldValue(flag, checked ? "true" : "false")
          }
        />
        <NumberField
          {...field("availableQuantity")}
          required
          className="sm:max-w-56"
          label="Available quantity"
          trailing="pcs"
          placeholder="0"
          helper="Stock count shown to customers."
        />
      </FormSection>

      <FormSection
        id="serials"
        title="Sort order"
        description="Lower serial numbers appear first in their listing."
      >
        <FormGrid cols={3}>
          <NumberField {...field("productWiseSerial")} label="Product serial" />
          <NumberField
            {...field("categoryWiseSerial")}
            label="Category serial"
          />
          <NumberField {...field("brandWiseSerial")} label="Brand serial" />
        </FormGrid>
      </FormSection>
    </>
  );
};

export default StatusSections;
