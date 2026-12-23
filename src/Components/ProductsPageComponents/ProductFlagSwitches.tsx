import { Switch } from "../ui";
import { PRODUCT_FLAGS, ProductFlag } from "./productFlags";

/** Status switches of a product, shared by the editor and the quick edit. */
const ProductFlagSwitches = ({
  isOn,
  onChange,
}: {
  isOn: (flag: ProductFlag) => boolean;
  onChange: (flag: ProductFlag, checked: boolean) => void;
}) => (
  <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
    {PRODUCT_FLAGS.map((flag) => {
      const isReplaced = flag.name === "isAvailable" && isOn("isPreOrder");
      return (
        <Switch
          key={flag.name}
          label={flag.label}
          description={
            isReplaced ? "Off while pre-order is on" : flag.description
          }
          checked={isOn(flag.name)}
          disabled={isReplaced}
          onChange={(checked) => {
            onChange(flag.name, checked);
            // Pre-order replaces normal ordering.
            if (flag.name === "isPreOrder" && checked)
              onChange("isAvailable", false);
          }}
        />
      );
    })}
  </div>
);

export default ProductFlagSwitches;
