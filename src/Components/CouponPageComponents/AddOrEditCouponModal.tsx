import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BiX } from "react-icons/bi";
interface Props {
  type: string;
  handleUpdateBanners: () => void;
  handleClose: () => void;
  editBrandData?: any;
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
    try {
      await axios.post(`${BASE_URL_ADMIN}/coupons/add-new`, {
        couponCode,
        discountType: discountType ?? "FIXED",
        discountAmount: Number(discountAmount),
        minimumOrderAmount: minimumOrderAmount ?? 1000,
        expiryDate: expiryDate,
      });
      setIsUploading(false);
      toast.success("Image uploaded successfully");
      handleUpdateBanners();
      handleClose();
    } catch (error) {
      toast.error("Error on file banner");
      setIsUploading(false);
    }
  };

  useEffect(() => {
    if (type === "edit" && editBrandData) {
      setCouponCode(editBrandData?.name);
      setExpiryDate(editBrandData?.brief);
      setDiscountAmount(editBrandData?.description);
    }
  }, [type, editBrandData]);

  return (
    <div className="flex w-[400px] flex-col  gap-4 rounded-xl bg-white p-4 lg:w-[400px]">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          {type === "new" ? "Add New Coupon" : "Update Coupon Modal"}
        </h2>
        <button onClick={handleClose}>
          <BiX size={30} />
        </button>
      </div>
      <div className="w-full">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Coupon Code
        </label>
        <input
          type="text"
          value={couponCode}
          className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
          placeholder="Enter Coupon Code"
          onChange={(e) => setCouponCode(e.target.value)}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="w-full">
          <label className="mb-2 block text-sm font-bold text-gray-700">
            Discount Type
          </label>
          <select
            value={discountType}
            className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
            onChange={(e) => setDiscountType(e.target.value)}
          >
            <option value="FIXED">Fixed</option>
            <option value="PERCENTAGE">Percentage</option>
          </select>
        </div>
        <div className="w-full">
          <label className="mb-2 block text-sm font-bold text-gray-700">
            Discount Amount
          </label>
          <input
            type="number"
            value={discountAmount}
            className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
            placeholder="Enter Discount Amount"
            onChange={(e) => setDiscountAmount(Number(e.target.value))}
          />
        </div>
      </div>
      <div className="w-full">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Minimum Order Amount
        </label>
        <input
          type="number"
          value={minimumOrderAmount}
          className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
          placeholder="Enter Discount Amount"
          onChange={(e) => setMinimumOrderAmount(Number(e.target.value))}
        />
      </div>
      <div className="w-full">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Expiry Date
        </label>
        <input
          type="date"
          value={expiryDate}
          className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
          placeholder="Enter Brand name"
          onChange={(e) => setExpiryDate(e.target.value)}
        />
      </div>
      <button
        disabled={isUploading || couponCode.length === 0}
        onClick={handleSaveCoupon}
        className="bg-primary w-full rounded-lg py-2 text-white disabled:bg-slate-300"
      >
        {isUploading ? (
          <div className="flex h-8 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-blue-500"></div>
          </div>
        ) : type === "new" ? (
          "Save"
        ) : (
          "Update"
        )}
      </button>
    </div>
  );
};

export default AddOrEditCouponModal;
