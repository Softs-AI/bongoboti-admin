import { Button, FormSection, Switch, Thumb } from "@/Components/ui";
import { useState } from "react";
import SelectCombineProductModal from "../SelectCombineProductModal";
import SelectProductsField from "../SelectProductsField";
import { ProductEditorState } from "./useProductEditor";

const RelatedSection = ({ editor }: { editor: ProductEditorState }) => {
  const { formik, options, picks, product } = editor;
  const [isPicking, setIsPicking] = useState(false);
  const { combinedProduct } = picks;

  const pickerProps = {
    brandOptions: options.brandOptions,
    categoryOptions: options.categoryOptions,
    defaultBrandSlug: formik.values.brandSlug,
    defaultCategorySlug: formik.values.categorySlug,
    currentProductId: product?._id,
  };

  return (
    <FormSection
      id="related"
      title="Related products"
      description="Links to other products on the product page."
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-medium text-gray-900">
              Combined product
            </h3>
            <p className="text-xs text-gray-500">
              Link this product with another product
            </p>
          </div>
          <div className="flex items-center gap-2">
            {combinedProduct ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => picks.setCombinedProduct(undefined)}
              >
                Clear
              </Button>
            ) : null}
            <Button size="sm" onClick={() => setIsPicking(true)}>
              {combinedProduct ? "Change" : "Select product"}
            </Button>
          </div>
        </div>
        {combinedProduct ? (
          <div className="mt-3 flex items-center gap-3">
            <Thumb src={combinedProduct.mainImageUrl} className="size-10" />
            <p className="min-w-0 text-sm break-words text-gray-900">
              {combinedProduct.name}
            </p>
          </div>
        ) : null}
      </div>

      <div className="border-t border-line pt-5">
        <SelectProductsField
          {...pickerProps}
          selectedProducts={picks.relatedProducts}
          setSelectedProducts={picks.setRelatedProducts}
          maxItems={10}
          title="Related products"
          description="Similar items customers may also like"
          buttonLabel="Add related products"
          emptyTitle="No related products selected"
          emptyDescription="Up to 10 can be added."
          modalTitle="Select related products"
          modalDescription="Search and select products to add as related items"
        />
      </div>

      <div className="border-t border-line pt-5">
        <SelectProductsField
          {...pickerProps}
          selectedProducts={picks.variants}
          setSelectedProducts={picks.setVariants}
          title="Variants"
          description="Other versions of this item, such as another size or shade"
          buttonLabel="Add variants"
          emptyTitle="No variants selected"
          emptyDescription="Add each version as its own product first."
          modalTitle="Select variants"
          modalDescription="Search and select products to add as variants"
        />
        <Switch
          className="mt-4"
          label="Also add as variants on the selected products"
          description={
            picks.linkVariantsBothWays
              ? "Each selected product will list this product (and the others) as its variants too"
              : "Only this product gets these variants; the selected products are left unchanged"
          }
          checked={picks.linkVariantsBothWays}
          onChange={picks.setLinkVariantsBothWays}
        />
      </div>

      {isPicking ? (
        <SelectCombineProductModal
          handleClose={() => setIsPicking(false)}
          selectedCombinedProduct={combinedProduct}
          setSelectedCombinedProduct={picks.setCombinedProduct}
        />
      ) : null}
    </FormSection>
  );
};

export default RelatedSection;
