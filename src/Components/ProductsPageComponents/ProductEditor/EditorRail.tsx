import { SectionNav } from "@/Components/SettingsUI/SettingsUI";
import { Badge, formatNumber, formatTaka, Thumb } from "@/Components/ui";
import { FiCheck } from "react-icons/fi";
import { PRODUCT_FLAGS } from "../productFlags";
import { getPriceFigures } from "../productPricing";
import { EDITOR_SECTIONS, missingFields, REQUIRED_FIELDS } from "./productForm";
import { ProductEditorState } from "./useProductEditor";

/** The product as entered so far, and the sections with what they still need. */
const EditorRail = ({ editor }: { editor: ProductEditorState }) => {
  const { formik } = editor;
  const required = Object.values(REQUIRED_FIELDS).flat().length;
  const missing = Object.keys(REQUIRED_FIELDS).reduce(
    (total, id) => total + missingFields(formik.values, id).length,
    0,
  );

  const asides = Object.fromEntries(
    Object.keys(REQUIRED_FIELDS).map((id) => {
      const left = missingFields(formik.values, id).length;
      return [
        id,
        left ? (
          <span
            className={`text-xs tabular-nums ${
              formik.submitCount > 0
                ? "font-medium text-red-700"
                : "font-normal text-gray-500"
            }`}
          >
            {left} left
          </span>
        ) : (
          <FiCheck
            role="img"
            aria-label="Complete"
            className="size-3.5 text-emerald-700"
          />
        ),
      ];
    }),
  );

  return (
    <aside className="sticky -top-4 z-20 -mx-4 min-w-0 border-b border-line bg-canvas px-4 py-2 lg:-top-6 lg:-mx-6 lg:px-6 xl:top-0 xl:z-auto xl:order-last xl:mx-0 xl:flex xl:flex-col xl:gap-5 xl:border-0 xl:p-0">
      <Preview editor={editor} />
      <div className="xl:rounded-lg xl:border xl:border-line xl:bg-surface xl:p-3 xl:shadow-panel">
        <div className="hidden px-2.5 pt-1 pb-3 xl:block">
          <p className="flex items-baseline justify-between gap-2 text-ui font-medium text-gray-900">
            Required fields
            <span className="text-xs font-normal text-gray-500 tabular-nums">
              {required - missing} of {required}
            </span>
          </p>
          <div
            aria-hidden
            className="mt-2 h-1 overflow-hidden rounded-full bg-gray-200"
          >
            <div
              className="h-full origin-left rounded-full bg-brand-600 transition-transform duration-150 ease-out"
              style={{ transform: `scaleX(${(required - missing) / required})` }}
            />
          </div>
        </div>
        <SectionNav sections={EDITOR_SECTIONS} asides={asides} />
      </div>
    </aside>
  );
};

export default EditorRail;

const Preview = ({ editor: { formik } }: { editor: ProductEditorState }) => {
  const { values } = formik;
  const price = Number(values.price) || 0;
  const figures = getPriceFigures({
    price,
    discountPrice: Number(values.discountPrice) || 0,
    buyingPrice: 0,
  });
  const stock = Number(values.availableQuantity) || 0;
  const isOn = (name: (typeof PRODUCT_FLAGS)[number]["name"]) =>
    String(values[name]) === "true";
  const tags = PRODUCT_FLAGS.filter(
    ({ name }) => name !== "isAvailable" && isOn(name),
  );

  return (
    <section
      aria-label="Preview"
      className="hidden gap-4 rounded-lg border border-line bg-surface p-3 shadow-panel xl:flex"
    >
      <Thumb
        src={values.mainImageUrl}
        className="aspect-[2/3] w-26 self-start rounded-md"
      />
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <p
          className={`line-clamp-3 text-sm font-medium break-words ${
            values.name ? "text-gray-900" : "text-gray-500"
          }`}
        >
          {values.name || "Product name"}
        </p>
        <p className="mt-1.5 text-heading font-semibold text-gray-900 tabular-nums">
          {formatTaka(figures.sellingPrice, 2)}
        </p>
        {figures.hasDiscount ? (
          <p className="text-xs text-gray-500 tabular-nums">
            <s>{formatTaka(price, 2)}</s>{" "}
            <span className="font-medium text-brand-600">
              −{figures.discountPercent.toFixed(0)}%
            </span>
          </p>
        ) : null}
        <p className="mt-auto pt-2 text-xs text-gray-500 tabular-nums">
          {isOn("isPreOrder")
            ? "Pre-order"
            : !isOn("isAvailable")
              ? "Not taking orders"
              : stock > 0
                ? `${formatNumber(stock)} in stock`
                : "Out of stock"}
        </p>
        {tags.length ? (
          <div className="mt-2 flex flex-wrap gap-1">
            {tags.slice(0, 2).map(({ name, label }) => (
              <Badge key={name}>{label}</Badge>
            ))}
            {tags.length > 2 ? <Badge>+{tags.length - 2}</Badge> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
};
