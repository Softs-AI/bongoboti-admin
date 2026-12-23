import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { FormEventHandler, ReactNode, useId } from "react";
import AdminFormModal from "../ReusableComponents/AdminFormModal";
import { Button } from "../ui";

interface Props {
  title: string;
  product: AdminSingleProductType;
  onClose: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  isDirty: boolean;
  isSaving: boolean;
  saveLabel: string;
  maxWidth?: string;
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
  maxWidth = "max-w-md",
  children,
}: Props) => {
  const formId = useId();

  return (
    <AdminFormModal
      title={title}
      subtitle={product.name}
      maxWidth={maxWidth}
      onClose={onClose}
      footer={
        <>
          <span className="mr-auto text-xs text-gray-500">
            {isDirty ? "Unsaved changes" : "No changes yet"}
          </span>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form={formId}
            variant="primary"
            loading={isSaving}
            disabled={!isDirty || isSaving}
          >
            {isSaving ? "Saving..." : saveLabel}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={onSubmit} className="flex flex-col gap-4">
        {children}
      </form>
    </AdminFormModal>
  );
};

export default ProductQuickEditModal;
