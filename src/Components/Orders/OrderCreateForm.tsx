import {
  IncompleteOrderProduct,
  SingleIncompleteOrderDetails,
} from "@/Types/adminOrdersTypes";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { createNewOrderWithoutUserApi } from "@/services/adminOrdersServices";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { getAdminSingleUserDetailsByMobileApi } from "@/services/adminUsersServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useFormik } from "formik";
import { ReactNode, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiCheckCircle,
  FiCreditCard,
  FiFileText,
  FiPackage,
  FiSearch,
  FiShoppingBag,
  FiTruck,
  FiUser,
  FiX,
} from "react-icons/fi";
import * as Yup from "yup";
import {
  fieldErrorClass,
  fieldLabelClass,
  getFieldClass,
} from "../ReusableComponents/formFieldStyles";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal } from "../utils/commonModal";
import ProductListToSelectForOrder from "./ProductListToSelectForOrder";
import SelectedProductsForOrder, {
  SelectedProductType,
} from "./SelectedProductsForOrder";

/**
 * Create-order form shared by "Add Order" (page) and the incomplete /
 * unsuccess order flows (modal). Owns customer details, delivery and
 * payment, the product picker, the cart and the price summary.
 */

const DELIVERY_OPTIONS = [
  { value: "inside dhaka", label: "Inside Dhaka", charge: 80 },
  { value: "outside dhaka", label: "Outside Dhaka", charge: 150 },
  { value: "free", label: "Free Delivery", charge: 0 },
];

const PAYMENT_OPTIONS = [
  { value: "COD", label: "Cash on Delivery", hint: "Collect at the door" },
  { value: "BKASH", label: "bKash", hint: "Paid online" },
];

const money = (value: number) => `৳${(value || 0).toLocaleString()}`;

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
  const [searchBy, setSearchBy] = useState<"name" | "sku">("name");
  const [searchText, setSearchText] = useState("");
  const [productName, setProductName] = useState<string>("");
  const [productId, setProductId] = useState<string>("");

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

  const { api, getKey } = getAdminProductListApi({
    id: productId,
    name: productName,
    productCategory: "",
    productType: "",
    showInHome: "",
    brand: "",
    isTopSelling: "",
    isFeatured: "",
    isCombo: "",
    isOnSale: "",
    isAvailable: "",
    size: 20,
    page: 0,
    stock: "",
  });
  const { data: products, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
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

  const runSearch = () => {
    const value = searchText.trim();
    setProductName(searchBy === "name" ? value : "");
    setProductId(searchBy === "sku" ? value : "");
  };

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

  const fieldError = (name: keyof typeof formik.values) =>
    formik.touched[name] && formik.errors[name]
      ? (formik.errors[name] as string)
      : undefined;

  const selectedIds = selectedProducts.map((product) => product._id);
  const isModal = variant === "modal";

  return (
    <div
      className={
        isModal
          ? "flex h-[94vh] w-[96vw] max-w-[1440px] flex-col overflow-hidden rounded-2xl bg-gray-50 text-left shadow-2xl"
          : "w-full"
      }
    >
      {/* header */}
      <div
        className={`flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:px-6 ${
          isModal ? "" : "mb-4 rounded-xl border"
        }`}
      >
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-gray-900 sm:text-xl">
            {title}
          </h2>
          <p className="text-xs text-gray-500">
            {initialOrder
              ? "Review the customer and cart, then place the order"
              : "Fill in the customer, add products and place the order"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => formik.handleSubmit()}
            disabled={!canPlaceOrder}
            className="hidden items-center gap-2 rounded-lg bg-[#8a1538] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#881733] disabled:cursor-not-allowed disabled:bg-gray-300 sm:inline-flex"
          >
            <FiCheckCircle />
            {isPlacing ? "Placing..." : `Place Order · ${money(total)}`}
          </button>
          {handleClose ? (
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <FiX />
            </button>
          ) : null}
        </div>
      </div>

      {/* body */}
      <div
        className={
          isModal ? "flex-1 overflow-y-auto px-3 py-4 sm:px-6" : "pb-24 sm:pb-0"
        }
      >
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
          {/* left column */}
          <div className="min-w-0 space-y-4">
            <Section icon={<FiUser />} title="Customer">
              <form
                onSubmit={formik.handleSubmit}
                className="grid grid-cols-1 gap-4 md:grid-cols-2"
              >
                <Field
                  label="Phone number"
                  required
                  error={fieldError("phone")}
                >
                  <input
                    type="tel"
                    name="phone"
                    inputMode="numeric"
                    placeholder="01XXXXXXXXX"
                    value={formik.values.phone}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={getFieldClass(
                      Boolean(fieldError("phone")),
                      "px-3 py-2",
                    )}
                  />
                  {lookupCustomerByPhone && existingCustomer?.result ? (
                    <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                      <FiCheckCircle className="size-3" /> Existing customer —
                      details filled in
                    </p>
                  ) : null}
                </Field>
                <Field label="Full name" required error={fieldError("name")}>
                  <input
                    type="text"
                    name="name"
                    placeholder="Customer name"
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={getFieldClass(
                      Boolean(fieldError("name")),
                      "px-3 py-2",
                    )}
                  />
                </Field>
                <Field
                  label="Delivery address"
                  required
                  error={fieldError("deliveryAddress")}
                >
                  <textarea
                    name="deliveryAddress"
                    placeholder="House, road, area, district"
                    value={formik.values.deliveryAddress}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={getFieldClass(
                      Boolean(fieldError("deliveryAddress")),
                      "h-24 resize-y px-3 py-2",
                    )}
                  />
                </Field>
                <Field label="Note" hint="(optional)">
                  <textarea
                    name="note"
                    placeholder="Delivery instructions, preferred time..."
                    value={formik.values.note}
                    onChange={formik.handleChange}
                    className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
                  />
                </Field>
              </form>
            </Section>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Section icon={<FiTruck />} title="Delivery">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1 2xl:grid-cols-3">
                  {DELIVERY_OPTIONS.map((option) => (
                    <ChoiceCard
                      key={option.value}
                      name="delivery"
                      checked={delivery === option.value}
                      onSelect={() => setDelivery(option.value)}
                      label={option.label}
                      meta={option.charge ? money(option.charge) : "Free"}
                    />
                  ))}
                </div>
              </Section>

              <Section icon={<FiCreditCard />} title="Payment">
                <div className="grid grid-cols-2 gap-2">
                  {PAYMENT_OPTIONS.map((option) => (
                    <ChoiceCard
                      key={option.value}
                      name="paymentMethod"
                      checked={paymentMethod === option.value}
                      onSelect={() => setPaymentMethod(option.value)}
                      label={option.label}
                      meta={option.hint}
                    />
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <Field label="bKash number">
                    <input
                      type="tel"
                      name="bkashAccount"
                      inputMode="numeric"
                      placeholder="01XXXXXXXXX"
                      value={formik.values.bkashAccount}
                      onChange={formik.handleChange}
                      className={getFieldClass(false, "px-3 py-2")}
                    />
                  </Field>
                  <Field label="Paid amount">
                    <input
                      type="number"
                      min={0}
                      name="paidAmount"
                      value={formik.values.paidAmount}
                      onChange={formik.handleChange}
                      className={getFieldClass(false, "px-3 py-2")}
                    />
                  </Field>
                  <Field label="Admin discount">
                    <input
                      type="number"
                      min={0}
                      name="adminDiscount"
                      value={formik.values.adminDiscount}
                      onChange={formik.handleChange}
                      className={getFieldClass(false, "px-3 py-2")}
                    />
                  </Field>
                </div>
              </Section>
            </div>

            <Section
              icon={<FiPackage />}
              title="Add products"
              aside={
                <span className="text-xs text-gray-400">
                  {products?.results?.length ?? 0} shown
                </span>
              }
            >
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="flex shrink-0 rounded-lg border border-gray-200 bg-gray-50 p-0.5 text-xs font-semibold">
                  {(["name", "sku"] as const).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSearchBy(key)}
                      className={`flex-1 rounded-md px-3 py-1.5 transition sm:flex-none ${
                        searchBy === key
                          ? "bg-white text-[#8a1538] shadow-sm"
                          : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      {key === "name" ? "Name" : "SKU"}
                    </button>
                  ))}
                </div>
                <div className="relative flex-1">
                  <FiSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        runSearch();
                      }
                    }}
                    placeholder={
                      searchBy === "name"
                        ? "Search by product name..."
                        : "Search by SKU / barcode..."
                    }
                    className={getFieldClass(false, "py-2 pr-3 pl-9")}
                  />
                </div>
                <button
                  type="button"
                  onClick={runSearch}
                  className="rounded-lg bg-[#8a1538] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#881733]"
                >
                  Search
                </button>
              </div>
              <div className="mt-3 max-h-[480px] overflow-auto">
                {!isLoading ? (
                  <div className="min-w-[560px]">
                    <ProductListToSelectForOrder
                      products={products?.results}
                      handleSelectProduct={handleSelectProduct}
                      selectedIds={selectedIds}
                    />
                  </div>
                ) : (
                  <SpinnerLoader />
                )}
              </div>
            </Section>
          </div>

          {/* right column: cart + summary */}
          <div className="min-w-0">
            <div className="space-y-4 xl:sticky xl:top-4">
              <Section
                icon={<FiShoppingBag />}
                title="Order items"
                aside={
                  <span className="rounded-full bg-[#8a1538]/10 px-2.5 py-0.5 text-xs font-semibold text-[#8a1538]">
                    {totalQuantity} item{totalQuantity === 1 ? "" : "s"}
                  </span>
                }
              >
                <SelectedProductsForOrder
                  products={selectedProducts}
                  handleDeleteProduct={handleDeleteProduct}
                  handleUpdateProductQuantity={handleUpdateProductQuantity}
                  hideTitle
                />
              </Section>

              <Section icon={<FiFileText />} title="Summary">
                <dl className="space-y-2 text-sm">
                  <SummaryRow
                    label="Product price"
                    value={money(totalProductPrice)}
                  />
                  <SummaryRow
                    label="Product discount"
                    value={`-${money(totalDiscount)}`}
                    tone="discount"
                  />
                  <SummaryRow label="Subtotal" value={money(subtotal)} />
                  <SummaryRow
                    label="Admin discount"
                    value={`-${money(adminDiscount)}`}
                    tone="discount"
                  />
                  <SummaryRow
                    label="Delivery charge"
                    value={money(deliveryCharge)}
                  />
                  <div className="my-2 border-t border-dashed border-gray-200" />
                  <SummaryRow label="Total" value={money(total)} tone="total" />
                  <SummaryRow label="Paid" value={`-${money(paidAmount)}`} />
                </dl>
                <div className="mt-3 flex items-center justify-between rounded-lg bg-[#8a1538]/10 px-3 py-2.5">
                  <span className="text-sm font-semibold text-[#8a1538]">
                    Due on delivery
                  </span>
                  <span className="text-lg font-bold text-[#8a1538]">
                    {money(due)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => formik.handleSubmit()}
                  disabled={!canPlaceOrder}
                  className="mt-4 hidden w-full items-center justify-center gap-2 rounded-lg bg-[#8a1538] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#881733] disabled:cursor-not-allowed disabled:bg-gray-300 sm:flex"
                >
                  <FiCheckCircle />
                  {isPlacing ? "Placing order..." : "Place Order"}
                </button>
                {!selectedProducts.length ? (
                  <p className="mt-2 text-center text-[11px] text-gray-400">
                    Add at least one product to place the order.
                  </p>
                ) : null}
              </Section>
            </div>
          </div>
        </div>
      </div>

      {/* mobile action bar */}
      <div
        className={`flex items-center justify-between gap-3 border-t border-gray-200 bg-white px-4 py-3 sm:hidden ${
          isModal
            ? ""
            : "fixed inset-x-0 bottom-0 z-30 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]"
        }`}
      >
        <div>
          <p className="text-[11px] text-gray-500">
            {totalQuantity} item{totalQuantity === 1 ? "" : "s"} · Due
          </p>
          <p className="text-base font-bold text-gray-900">{money(due)}</p>
        </div>
        <button
          type="button"
          onClick={() => formik.handleSubmit()}
          disabled={!canPlaceOrder}
          className="inline-flex items-center gap-2 rounded-lg bg-[#8a1538] px-5 py-2.5 text-sm font-semibold text-white disabled:bg-gray-300"
        >
          <FiCheckCircle />
          {isPlacing ? "Placing..." : "Place Order"}
        </button>
      </div>
    </div>
  );
};

export default OrderCreateForm;

const Section = ({
  icon,
  title,
  aside,
  children,
}: {
  icon: ReactNode;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) => (
  <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
    <div className="mb-4 flex items-center justify-between gap-2">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
        <span className="flex size-7 items-center justify-center rounded-lg bg-[#8a1538]/10 text-[#8a1538]">
          {icon}
        </span>
        {title}
      </h3>
      {aside}
    </div>
    {children}
  </section>
);

const Field = ({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) => (
  <div className="w-full">
    <label className={fieldLabelClass}>
      {label}
      {required ? <span className="text-rose-500">*</span> : null}
      {hint ? <span className="font-normal text-gray-400">{hint}</span> : null}
    </label>
    {children}
    {error ? <p className={fieldErrorClass}>{error}</p> : null}
  </div>
);

const ChoiceCard = ({
  name,
  checked,
  onSelect,
  label,
  meta,
}: {
  name: string;
  checked: boolean;
  onSelect: () => void;
  label: string;
  meta: string;
}) => (
  <label
    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 transition ${
      checked
        ? "border-[#8a1538] bg-[#8a1538]/5 ring-1 ring-[#8a1538]"
        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
    }`}
  >
    <input
      type="radio"
      name={name}
      checked={checked}
      onChange={onSelect}
      className="size-4 accent-[#8a1538]"
    />
    <span className="min-w-0">
      <span className="block truncate text-sm font-semibold text-gray-800">
        {label}
      </span>
      <span className="block truncate text-xs text-gray-500">{meta}</span>
    </span>
  </label>
);

const SummaryRow = ({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "discount" | "total";
}) => (
  <div className="flex items-center justify-between">
    <dt
      className={
        tone === "total" ? "font-semibold text-gray-900" : "text-gray-500"
      }
    >
      {label}
    </dt>
    <dd
      className={
        tone === "total"
          ? "text-base font-bold text-gray-900"
          : tone === "discount"
            ? "font-medium text-emerald-600"
            : "font-medium text-gray-800"
      }
    >
      {value}
    </dd>
  </div>
);
