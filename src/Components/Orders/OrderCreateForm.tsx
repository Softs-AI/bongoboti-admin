import { deduction } from "./SingleOrderRowComponents/orderRowHelpers";
import {
  IncompleteOrderProduct,
  SingleIncompleteOrderDetails,
} from "@/Types/adminOrdersTypes";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { createNewOrderWithoutUserApi } from "@/services/adminOrdersServices";
import { getAdminSingleUserDetailsByMobileApi } from "@/services/adminUsersServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useFormik } from "formik";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";
import {
  Button,
  CurrencyField,
  Dialog,
  FormFooter,
  FormGrid,
  FormSection,
  PageHeader,
  Panel,
  RadioGroup,
  TextAreaField,
  TextField,
  formatTaka,
} from "../ui";
import { deleteModal } from "../utils/commonModal";
import OrderProductPicker from "./OrderProductPicker";
import OrderTotals from "./OrderTotals";
import SelectedProductsForOrder, {
  SelectedProductType,
} from "./SelectedProductsForOrder";

/**
 * Create-order form shared by "Add Order" (page) and the incomplete /
 * unsuccess order flows (dialog). Owns customer details, delivery and
 * payment, the product picker, the cart and the price summary.
 */

const DELIVERY_OPTIONS = [
  { value: "inside dhaka", label: "Inside Dhaka", charge: 80 },
  { value: "outside dhaka", label: "Outside Dhaka", charge: 150 },
  { value: "free", label: "Free delivery", charge: 0 },
];

const PAYMENT_OPTIONS = [
  { value: "COD", label: "Cash on delivery", hint: "Collect at the door" },
  { value: "BKASH", label: "bKash", hint: "Paid online" },
];

const validationSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  phone: Yup.string().required("Phone number is required"),
  deliveryAddress: Yup.string().required("Address is required"),
  paymentMethod: Yup.string().required("Payment method is required"),
});

interface Props {
  variant: "page" | "modal";
  title: string;
  /** Prefills the customer and cart (incomplete / unsuccess orders). */
  initialOrder?: SingleIncompleteOrderDetails;
  /** Saved on the order; tells the backend which list it came from. */
  createdFrom: string;
  /** Existing customer to attach the order to, instead of matching by phone. */
  customerId?: string;
  /** Fill name/address from an existing customer once 11 digits are typed. */
  lookupCustomerByPhone?: boolean;
  handleClose?: () => void;
  onOrderCreated?: () => void;
}

const toCartItem = (product: IncompleteOrderProduct): SelectedProductType => ({
  _id: product.productDetails._id,
  id: product.productDetails._id,
  name: product.productDetails.name,
  price: product.productDetails.price,
  discountPrice: product.productDetails.discountPrice,
  quantity: product.quantity,
  image: product.productDetails.mainImageUrl,
  size: product.productDetails.size,
});

const OrderCreateForm = ({
  variant,
  title,
  initialOrder,
  createdFrom,
  customerId,
  lookupCustomerByPhone,
  handleClose,
  onOrderCreated,
}: Props) => {
  const [delivery, setDelivery] = useState<string>("inside dhaka");
  const [paymentMethod, setPaymentMethod] = useState<string>("COD");
  const [selectedProducts, setSelectedProducts] = useState<
    SelectedProductType[]
  >([]);

  const { api: CreateOrderWithoutUserApi } = createNewOrderWithoutUserApi();
  const { mutateAsync: createNewOrderMutedAsync, isLoading: isPlacing } =
    useMutation(CreateOrderWithoutUserApi, {
      onSuccess: () => {
        onOrderCreated?.();
        setSelectedProducts([]);
        formik.resetForm();
        handleClose?.();
      },
    });

  const formik = useFormik({
    initialValues: {
      name: "",
      phone: "",
      division: "",
      district: "",
      deliveryAddress: "",
      paymentMethod: "Cash on delivery",
      note: "",
      bkashAccount: "",
      paidAmount: 0,
      adminDiscount: 0,
      transactionId: "",
    },
    validationSchema,
    onSubmit: (values) => {
      const orderData = {
        name: values.name,
        phoneNumber: values.phone,
        division: values.division,
        district: values.district,
        deliveryAddress: values.deliveryAddress,
        delivery,
        paymentMethod,
        bkashNumber: values.bkashAccount,
        transactionId: values.transactionId,
        orderStatus: "Pending",
        orderType: "manual",
        createdBy: "admin",
        createdFrom,
        customerId,
        signUpMethod: "none",
        signUpBy: "admin",
        trackingHistory: [
          { time: new Date(), message: "Order Created Successfully" },
        ],
        notes: [
          {
            name: values.name,
            image: " ",
            time: new Date(),
            message: values.note,
          },
        ],
        products: selectedProducts.map((product) => ({
          productId: product._id,
          quantity: product.quantity,
        })),
        paidAmount: Number(values.paidAmount) || 0,
        adminDiscount: Number(values.adminDiscount) || 0,
        ...(variant === "modal"
          ? {
              userIpAddress: initialOrder?.userIpAddress ?? "not-found",
              sessionId: initialOrder?.sessionId || "",
            }
          : {}),
      };

      toast.promise(
        createNewOrderMutedAsync(orderData),
        {
          success: "Order Created Successfully",
          error: "Error Placing order",
          loading: "Creating New order",
        },
        { id: "add-new-order" },
      );
    },
  });

  const phone = formik.values.phone?.trim();
  const { api: detailsApi, getKey: detailsKey } =
    getAdminSingleUserDetailsByMobileApi(phone);
  const { data: existingCustomer } = useQuery(detailsKey(), detailsApi, {
    refetchOnWindowFocus: false,
    enabled: Boolean(lookupCustomerByPhone) && phone?.length === 11,
    onSuccess(data) {
      const customer = data?.result;
      if (!customer) return;
      formik.setValues({
        ...formik.values,
        name: customer.name || formik.values.name,
        division: customer.division || formik.values.division,
        district: customer.district || formik.values.district,
        deliveryAddress:
          customer.deliveryAddress || formik.values.deliveryAddress,
      });
    },
  });

  useEffect(() => {
    if (!initialOrder) return;
    formik.setValues({
      ...formik.values,
      name: initialOrder.name ?? "",
      phone: initialOrder.phoneNumber ?? "",
      deliveryAddress: initialOrder.deliveryAddress ?? "",
      note: initialOrder.notes?.[0]?.message || "",
    });
    setSelectedProducts(initialOrder.products.map(toCartItem));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrder]);

  const handleSelectProduct = (product: AdminSingleProductType) => {
    if (selectedProducts.some((single) => single.id === product.id)) {
      toast.error("Already added");
      return;
    }
    setSelectedProducts((prev) => [
      ...prev,
      {
        _id: product._id,
        id: product.id,
        name: product.name,
        price: product.price,
        discountPrice: product.discountPrice,
        quantity: 1,
        image: product.mainImageUrl,
        size: product.size,
      },
    ]);
    toast.success("Added to order");
  };

  const handleUpdateProductQuantity = (
    product: SelectedProductType,
    newQuantity: number,
  ) => {
    setSelectedProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, quantity: newQuantity } : item,
      ),
    );
  };

  const handleDeleteProduct = (id: string) => {
    deleteModal("Product", () =>
      setSelectedProducts((prev) => prev.filter((item) => item.id !== id)),
    );
  };

  // totals ------------------------------------------------------------------
  const deliveryCharge =
    DELIVERY_OPTIONS.find((option) => option.value === delivery)?.charge ?? 150;
  const totalQuantity = selectedProducts.reduce(
    (sum, product) => sum + product.quantity,
    0,
  );
  const totalProductPrice = selectedProducts.reduce(
    (sum, product) => sum + Number(product.price) * product.quantity,
    0,
  );
  const totalDiscount = selectedProducts.reduce(
    (sum, product) =>
      sum +
      (Number(product.price) - Number(product.discountPrice)) *
        product.quantity,
    0,
  );
  const adminDiscount = Number(formik.values.adminDiscount) || 0;
  const paidAmount = Number(formik.values.paidAmount) || 0;
  const subtotal = totalProductPrice - totalDiscount;
  const total = subtotal + deliveryCharge - adminDiscount;
  const due = total - paidAmount;

  const canPlaceOrder =
    Boolean(formik.values.name) && selectedProducts.length > 0 && !isPlacing;

  const field = (name: "name" | "phone" | "deliveryAddress" | "note") => ({
    name,
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: formik.touched[name] ? formik.errors[name] : undefined,
  });

  const description = initialOrder
    ? "Review the customer and cart, then place the order."
    : "Fill in the customer, add products and place the order.";

  const placeOrderButton = (className?: string) => (
    <Button
      variant="primary"
      className={className}
      onClick={() => formik.handleSubmit()}
      disabled={!canPlaceOrder}
      loading={isPlacing}
    >
      Place order
    </Button>
  );

  const dueSummary = (
    <p className="text-xs text-gray-500">
      {totalQuantity} item{totalQuantity === 1 ? "" : "s"}, due on delivery
      <span className="block text-base font-semibold text-gray-900 tabular-nums">
        {formatTaka(due, 2)}
      </span>
    </p>
  );

  const fields = (
    <>
      <FormSection title="Customer">
        <FormGrid>
          <TextField
            label="Phone number"
            required
            type="tel"
            inputMode="numeric"
            placeholder="01XXXXXXXXX"
            helper={
              lookupCustomerByPhone && existingCustomer?.result ? (
                <span role="status" className="text-emerald-700">
                  Existing customer, details filled in
                </span>
              ) : undefined
            }
            {...field("phone")}
          />
          <TextField label="Full name" required {...field("name")} />
          <TextAreaField
            label="Delivery address"
            required
            rows={3}
            placeholder="House, road, area, district"
            {...field("deliveryAddress")}
          />
          <TextAreaField
            label="Note"
            rows={3}
            placeholder="Optional. Delivery instructions, preferred time"
            {...field("note")}
          />
        </FormGrid>
      </FormSection>

      <FormSection title="Products" description="Search and add each item.">
        <OrderProductPicker
          selected={selectedProducts}
          onSelect={handleSelectProduct}
        />
      </FormSection>

      <FormSection title="Delivery">
        <RadioGroup
          aria-label="Delivery"
          variant="card"
          value={delivery}
          onChange={setDelivery}
          options={DELIVERY_OPTIONS.map((option) => ({
            value: option.value,
            label: option.label,
            description: option.charge ? formatTaka(option.charge, 2) : "No charge",
          }))}
        />
      </FormSection>

      <FormSection title="Payment">
        <RadioGroup
          aria-label="Payment method"
          variant="card"
          value={paymentMethod}
          onChange={setPaymentMethod}
          options={PAYMENT_OPTIONS.map((option) => ({
            value: option.value,
            label: option.label,
            description: option.hint,
          }))}
        />
        <FormGrid cols={3}>
          <TextField
            label="bKash number"
            name="bkashAccount"
            type="tel"
            inputMode="numeric"
            placeholder="01XXXXXXXXX"
            value={formik.values.bkashAccount}
            onChange={formik.handleChange}
          />
          <CurrencyField
            label="Paid amount"
            name="paidAmount"
            min={0}
            value={formik.values.paidAmount}
            onChange={formik.handleChange}
          />
          <CurrencyField
            label="Admin discount"
            name="adminDiscount"
            min={0}
            value={formik.values.adminDiscount}
            onChange={formik.handleChange}
          />
        </FormGrid>
      </FormSection>
    </>
  );

  const cart = (
    <>
      <SelectedProductsForOrder
        products={selectedProducts}
        handleDeleteProduct={handleDeleteProduct}
        handleUpdateProductQuantity={handleUpdateProductQuantity}
      />
      <OrderTotals
        className="mt-5 border-t border-line pt-4"
        lines={[
          { label: "Product price", value: formatTaka(totalProductPrice, 2) },
          { label: "Product discount", value: deduction(totalDiscount) },
          { label: "Subtotal", value: formatTaka(subtotal, 2) },
          { label: "Admin discount", value: deduction(adminDiscount) },
          { label: "Delivery charge", value: formatTaka(deliveryCharge, 2) },
          { label: "Total", value: formatTaka(total, 2), strong: true },
          { label: "Paid", value: deduction(paidAmount) },
        ]}
        result={{ label: "Due on delivery", value: formatTaka(due, 2) }}
      />
    </>
  );

  if (variant === "modal")
    return (
      <Dialog
        open
        flush
        dismissible={false}
        onClose={() => handleClose?.()}
        size="xl"
        title={title}
        description={description}
        footer={
          <>
            <div className="mr-auto">{dueSummary}</div>
            <Button onClick={() => handleClose?.()}>Cancel</Button>
            {placeOrderButton()}
          </>
        }
      >
        <div className="grid grid-cols-1 lg:min-h-full lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="flex min-w-0 flex-col gap-5 bg-canvas p-4 sm:p-5">
            {fields}
          </div>
          <aside
            aria-label="Order items"
            className="min-w-0 border-line bg-surface p-5 max-lg:border-t lg:border-l"
          >
            <div className="lg:sticky lg:top-5">{cart}</div>
          </aside>
        </div>
      </Dialog>
    );

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
      />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">{fields}</div>
        <Panel className="lg:sticky lg:top-0">
          {cart}
          {placeOrderButton("mt-4 w-full max-lg:hidden")}
          {!selectedProducts.length ? (
            <p className="mt-2 text-xs text-gray-500">
              Add at least one product to place the order.
            </p>
          ) : null}
        </Panel>
      </div>
      <FormFooter status={dueSummary} className="lg:hidden">
        {placeOrderButton()}
      </FormFooter>
    </div>
  );
};

export default OrderCreateForm;
