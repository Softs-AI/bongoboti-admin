export interface Option {
  value: string;
  label: string;
  image?: string;
  id?: number;
}

export const countryList: Option[] = [
  { value: "KOREA", label: "KOREA" },
  { value: "UK", label: "UK" },
  { value: "CHINA", label: "CHINA" },
  { value: "JAPAN", label: "JAPAN" },
  { value: "USA", label: "USA" },
];

export const adminTypeList: Option[] = [
  { value: "super-admin", label: "Super Admin" },
  { value: "admin", label: "Admin" },
  { value: "collaborator", label: "Collaborator" },
  { value: "content-manager", label: "Content Manager" },
  { value: "biller", label: "Biller" },
  { value: "user", label: "Normal User" },
];

export const productTypeList: Option[] = [
  { id: 1, value: "saree", label: "Saree" },
];

export const productDealList: Option[] = [
  { value: "NEW", label: "NEW" },
  { value: "HOT", label: "HOT" },
  { value: "SALE", label: "SALE" },
];
export const stockFilterList: Option[] = [
  { value: "IN STOCK", label: "IN STOCK" },
  { value: "RUNNING LOW", label: "RUNNING LOW" },
  { value: "OUT OF STOCK", label: "OUT OF STOCK" },
];

export const trueFalseList: Option[] = [
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
];

export const orderStatusList: Option[] = [
  { value: "Pending", label: "Pending" },
  { value: "Confirmed", label: "Confirmed" },
  { value: "Payment Received", label: "Payment Received" },
  { value: "Packaging", label: "Packaging" },
  { value: "Tracking Id Added", label: "Tracking Id Added" },
  { value: "Parcel Sent", label: "Parcel Sent" },
  { value: "Delivered", label: "Delivered" },
  { value: "Delivery Failed", label: "Delivery Failed" },
  { value: "Cancelled", label: "Cancelled" },
  { value: "Refund Request", label: "Refund Request" },
  { value: "Refund Request Accepted", label: "Refund Request Accepted" },
  { value: "Refunded", label: "Refunded" },
];

interface MonthData {
  value: number;
  label: string;
}

export const Months: MonthData[] = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

export const OrderCancelReasons: Option[] = [
  { label: "Fake Customer", value: "Fake_Customer" },
  {
    label: "Someone Ordered Using Others Number",
    value: "Someone_Ordered_Using_Others_Number",
  },
  { label: "Double Order", value: "Double_Order" },
  { label: "Wants to order later", value: "Wants_To_Order_Later" },
  { label: "Confirmed on page", value: "Confirmed_On_Page" },
  {
    label: "Customer Requested To Cancel",
    value: "Customer_Requested_To_Cancel",
  },
  {
    label: "Mistakenly Select wrong product",
    value: "Mistakenly_Select_Wrong_Product",
  },
  {
    label: "Over Price",
    value: "Over_Price",
  },
  { label: "Test Order", value: "Test_Order" },
];