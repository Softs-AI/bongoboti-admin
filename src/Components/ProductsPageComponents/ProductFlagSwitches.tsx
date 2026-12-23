import { Switch } from "../ui";
import { PRODUCT_FLAGS, ProductFlag } from "./productFlags";

/** Status switches of a product, shared by the editor and the quick edit. */
const ProductFlagSwitches = ({
  isOn,
  onChange,
  tiles = false,
}: {
  isOn: (flag: ProductFlag) => boolean;
  onChange: (flag: ProductFlag, checked: boolean) => void;
  /** Each switch in its own box, tinted while it is on. */
  tiles?: boolean;
}) => (
  <div
    className={`grid grid-cols-1 sm:grid-cols-2 ${tiles ? "gap-3" : "gap-x-6 gap-y-4"}`}
  >
    {PRODUCT_FLAGS.map((flag) => {
      const isReplaced = flag.name === "isAvailable" && isOn("isPreOrder");
      return (
        <Switch
          key={flag.name}
          placement={tiles ? "end" : "start"}
          className={
            tiles
              ? `rounded-md border px-3.5 py-3 transition-colors duration-150 ${
                  isOn(flag.name)
                    ? "border-brand-300 bg-brand-50"
                    : "border-line hover:border-gray-300"
                }`
              : ""
          }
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
