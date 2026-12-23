import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { SingleCouponDetails } from "@/services/couponServices";
import { getApiErrorMessage } from "@/utils/apiError";
import AdminFormModal, {
  FormActions,
  FormField,
} from "@/Components/ReusableComponents/AdminFormModal";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
interface Props {
  type: string;
  handleUpdateBanners: () => void;
  handleClose: () => void;
  editBrandData?: SingleCouponDetails;
}

const AddOrEditCouponModal = ({
  handleUpdateBanners,
  handleClose,
  type,
  editBrandData,
}: Props) => {
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [couponCode, setCouponCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [minimumOrderAmount, setMinimumOrderAmount] = useState(0);
  const [discountType, setDiscountType] = useState("FIXED");
  const [expiryDate, setExpiryDate] = useState("");

  const handleSaveCoupon = async () => {
    const coupon = {
      couponCode: couponCode.trim(),
      discountType: discountType ?? "FIXED",
      discountAmount: Number(discountAmount),
      minimumOrderAmount: minimumOrderAmount ?? 1000,
      expiryDate: expiryDate,
    };
    setIsUploading(true);
    try {
      if (type === "edit") {
        await axios.patch(
          `${BASE_URL_ADMIN}/coupons/update/${editBrandData?._id}`,
          coupon
        );
        toast.success("Coupon updated successfully");
      } else {
        const { data } = await axios.post(
          `${BASE_URL_ADMIN}/coupons/add-new`,
          coupon
        );
        // A code that is already taken comes back as 201 without `status`.
        if (!data?.status) {
          toast.error("Another coupon already uses this code");
          return;
        }
        toast.success("Coupon added successfully");
      }
      handleUpdateBanners();
      handleClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save the coupon"));
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    if (type === "edit" && editBrandData) {
      setCouponCode(editBrandData.couponCode ?? "");
      setDiscountType(editBrandData.discountType ?? "FIXED");
      setDiscountAmount(editBrandData.discountAmount ?? 0);
      setMinimumOrderAmount(editBrandData.minimumOrderAmount ?? 0);
      // The date input takes YYYY-MM-DD, the API sends a full ISO date.
      setExpiryDate(editBrandData.expiryDate?.slice(0, 10) ?? "");
    }
  }, [type, editBrandData]);

  return (
    <AdminFormModal
      title={type === "new" ? "Add coupon" : "Update coupon"}
      maxWidth="max-w-lg"
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleSaveCoupon}
          isSaving={isUploading}
          disabled={!couponCode.trim() || !expiryDate}
          saveLabel={type === "new" ? "Save coupon" : "Update coupon"}
        />
      }
    >
      <FormField label="Coupon code" required hint="What the customer types at checkout.">
        <input
          type="text"
          value={couponCode}
          className={getFieldClass(false, "px-3")}
          placeholder="e.g. EID10"
          onChange={(e) => setCouponCode(e.target.value)}
        />
      </FormField>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Discount type">
          <select
            value={discountType}
            className={getFieldClass(false, "cursor-pointer px-2.5")}
            onChange={(e) => setDiscountType(e.target.value)}
          >
            <option value="FIXED">Fixed amount (৳)</option>
            <option value="PERCENTAGE">Percentage (%)</option>
          </select>
        </FormField>
        <FormField
          label={
            discountType === "PERCENTAGE"
              ? "Discount (%)"
              : "Discount amount (৳)"
          }
        >
          <input
            type="number"
            value={discountAmount}
            className={getFieldClass(false, "px-3")}
            onChange={(e) => setDiscountAmount(Number(e.target.value))}
          />
        </FormField>
        <FormField label="Minimum order amount (৳)">
          <input
            type="number"
            value={minimumOrderAmount}
            className={getFieldClass(false, "px-3")}
            onChange={(e) => setMinimumOrderAmount(Number(e.target.value))}
          />
        </FormField>
        <FormField label="Expiry date" required>
          <input
            type="date"
            value={expiryDate}
            className={getFieldClass(false, "px-3")}
            onChange={(e) => setExpiryDate(e.target.value)}
          />
        </FormField>
      </div>
    </AdminFormModal>
  );
};

export default AddOrEditCouponModal;
