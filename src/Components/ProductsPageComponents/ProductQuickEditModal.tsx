import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { FormEventHandler, ReactNode, useId } from "react";
import { Button, Dialog, DialogSize, FormSection } from "../ui";

interface Props {
  title: string;
  product: AdminSingleProductType;
  onClose: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  isDirty: boolean;
  isSaving: boolean;
  saveLabel: string;
  size?: DialogSize;
  children: ReactNode;
}

/** Shell of the quick edits opened from a product row. */
const ProductQuickEditModal = ({
  title,
  product,
  onClose,
  onSubmit,
  isDirty,
  isSaving,
  saveLabel,
  size = "sm",
  children,
}: Props) => {
  const formId = useId();

  return (
    <Dialog
      open
      dismissible={false}
      canvas
      onClose={onClose}
      size={size}
      title={title}
      description={product.name}
      footer={
        <>
          <span role="status" className="mr-auto text-xs text-gray-500">
            {isDirty ? "Unsaved changes" : "No changes yet"}
          </span>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form={formId}
            variant="primary"
            loading={isSaving}
            disabled={!isDirty}
          >
            {saveLabel}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={onSubmit}
        noValidate
      >
        <FormSection>{children}</FormSection>
      </form>
    </Dialog>
  );
};

export default ProductQuickEditModal;
