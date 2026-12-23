import {
  CurrencyField,
  DateField,
  FormDialog,
  FormGrid,
  FormSection,
  PercentField,
  SelectField,
  TextField,
} from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { SingleCouponDetails } from "@/services/couponServices";
import { getApiErrorMessage } from "@/utils/apiError";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { RecordDialogProps } from "../ReusableComponents/useRecordDialog";

const AddOrEditCouponModal = ({
  open,
  onClose,
  onSaved,
  type,
  record,
}: RecordDialogProps<SingleCouponDetails>) => {
  const isEdit = type === "edit";
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    couponCode: record?.couponCode ?? "",
    discountType: record?.discountType ?? "FIXED",
    discountAmount: record?.discountAmount ?? 0,
    minimumOrderAmount: record?.minimumOrderAmount ?? 0,
    // The API sends a full ISO date and takes YYYY-MM-DD.
    expiryDate: record?.expiryDate?.slice(0, 10) ?? "",
  });
  const change = (values: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...values }));

  const handleSubmit = async () => {
    const coupon = { ...form, couponCode: form.couponCode.trim() };
    setIsSaving(true);
    try {
      if (isEdit) {
        await axios.patch(
          `${BASE_URL_ADMIN}/coupons/update/${record?._id}`,
          coupon,
        );
        toast.success("Coupon updated successfully");
      } else {
        const { data } = await axios.post(
          `${BASE_URL_ADMIN}/coupons/add-new`,
          coupon,
        );
        // A code that is already taken comes back as 201 without `status`.
        if (!data?.status) {
          toast.error("Another coupon already uses this code");
          return;
        }
        toast.success("Coupon added successfully");
      }
      onSaved();
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save the coupon"));
    } finally {
      setIsSaving(false);
    }
  };

  const DiscountField =
    form.discountType === "PERCENTAGE" ? PercentField : CurrencyField;

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit coupon" : "Add coupon"}
      description={isEdit ? record?.couponCode : undefined}
      submitLabel="Save coupon"
      onSubmit={handleSubmit}
      saving={isSaving}
      submitDisabled={!form.couponCode.trim() || !form.expiryDate}
    >
      <FormSection>
        <FormGrid>
          <TextField
            label="Coupon code"
            required
            className="sm:col-span-full"
            helper="What the customer types at checkout."
            value={form.couponCode}
            placeholder="e.g. EID10"
            onChange={(event) => change({ couponCode: event.target.value })}
          />
          <SelectField
            label="Discount type"
            value={form.discountType}
            options={[
              { value: "FIXED", label: "Fixed amount" },
              { value: "PERCENTAGE", label: "Percentage" },
            ]}
            onChange={(event) => change({ discountType: event.target.value })}
          />
          <DiscountField
            label="Discount"
            value={form.discountAmount}
            onChange={(event) =>
              change({ discountAmount: Number(event.target.value) })
            }
          />
          <CurrencyField
            label="Minimum order"
            value={form.minimumOrderAmount}
            onChange={(event) =>
              change({ minimumOrderAmount: Number(event.target.value) })
            }
          />
          <DateField
            label="Expiry date"
            required
            value={form.expiryDate}
            onChange={(expiryDate) => change({ expiryDate })}
          />
        </FormGrid>
      </FormSection>
    </FormDialog>
  );
};

export default AddOrEditCouponModal;
