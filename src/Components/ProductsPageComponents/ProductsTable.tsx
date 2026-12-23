import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { CLIENT_SIDE_URL } from "@/environment/environment";
import { adminUpdateProductApi } from "@/services/adminProductsServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Fragment, useContext, useState } from "react";
import toast from "react-hot-toast";
import {
  FiBarChart2,
  FiEdit2,
  FiExternalLink,
  FiFilePlus,
  FiPrinter,
  FiTrash2,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import {
  adminTableClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "../ReusableComponents/AdminTable/AdminTable";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import Modal from "../ReusableComponents/Modal/Modal";
import { Badge, IconButton } from "../ui";
import UpdateProductPosIdModal from "./UpdateProductPosIdModal";
import UpdateProductPricingModal from "./UpdateProductPricingModal";
import UpdateProductSerialModal from "./UpdateProductSerialModal";
import UpdateProductStatusModal from "./UpdateProductStatusModal";

const STATUS_TAGS: {
  label: string;
  get: (product: AdminSingleProductType) => boolean;
}[] = [
  { label: "Pre-order", get: (product) => Boolean(product.isPreOrder) },
  { label: "New arrival", get: (product) => product.isNewArrival },
  { label: "Best seller", get: (product) => product.isBestSeller },
  { label: "Featured", get: (product) => product.isFeatured },
  { label: "Top selling", get: (product) => product.isTopSelling },
  { label: "Combo", get: (product) => product.isCombo },
  { label: "In home", get: (product) => product.showInHome },
];

// Below 56rem of list width a row becomes a stacked card, as on the orders list.
const stackedCell = "@max-4xl:block @max-4xl:border-0 @max-4xl:p-0";
const stackedMeta = `${stackedCell} @max-4xl:text-xs @max-4xl:text-gray-500`;
const stackedThird = `${stackedCell} @xl:@max-4xl:w-[calc((100%-2rem)/3)]`;

const dateFormat = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
});

interface Props {
  products?: AdminSingleProductType[];
  handleDeleteFromCart: (id: string) => void;
  pageNo: number;
}

const ProductsTable = ({ products, handleDeleteFromCart, pageNo }: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [recentClick, setRecentClick] = useState<string>();
  const isSuperAdmin = userDetails?.role === "super-admin";

  return (
    <table
      className={`${adminTableClass} @max-4xl:block @max-4xl:min-w-0 ${isSuperAdmin ? "min-w-[1080px]" : "min-w-[920px]"}`}
    >
      <thead className="@max-4xl:hidden">
        <tr>
          <th className={`${adminThRight} w-12`}>No.</th>
          <th className={`${adminTh} w-[34%]`}>Product</th>
          <th className={adminTh}>Status</th>
          <th className={`${adminThRight} pr-12!`}>Price (৳)</th>
          {isSuperAdmin ? (
            <>
              <th className={adminThRight}>Cost (৳)</th>
              <th className={adminThRight}>Profit (৳)</th>
            </>
          ) : null}
          <th className={adminThRight}>Stock</th>
          <th className={adminThRight}>Sold</th>
          <th className={adminTh}>Serials</th>
          <th className={`${adminTh} w-12`}>
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody className="@max-4xl:block">
        {products?.map((product: AdminSingleProductType, index) => (
          <SingleProductTableRow
            key={product._id}
            product={product}
            index={index}
            handleDeleteFromCart={handleDeleteFromCart}
            pageNo={pageNo}
            recentClick={recentClick}
            setRecentClick={setRecentClick}
          />
        ))}
      </tbody>
    </table>
  );
};

export default ProductsTable;

interface SingleProductTableRowType {
  product: AdminSingleProductType;
  index: number;
  handleDeleteFromCart: (id: string) => void;
  pageNo: number;
  recentClick?: string;
  setRecentClick: (id: string) => void;
}
const SingleProductTableRow = ({
  product,
  index,
  handleDeleteFromCart,
  pageNo,
  recentClick,
  setRecentClick,
}: SingleProductTableRowType) => {
  const queryClient = useQueryClient();
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [isSerialModalOpen, setIsSerialModalOpen] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [isPosIdModalOpen, setIsPosIdModalOpen] = useState(false);

  const { api: AdminUpdateProduct } = adminUpdateProductApi(product.id);
  const { mutateAsync: adminUpdateProductMutedAsync } = useMutation(
    AdminUpdateProduct,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["getAdminProductListApi"]);
      },
    },
  );
  const handleUpdateSerials = async (values: {
    productWiseSerial: number;
    brandWiseSerial: number;
    categoryWiseSerial: number;
  }) => {
    await toast.promise(adminUpdateProductMutedAsync(values), {
      loading: "Updating...",
      success: "Updated successfully",
      error: "Failed to update",
    });
  };

  const handleUpdatePosProductId = async (values: { posProductId: string }) => {
    await toast.promise(adminUpdateProductMutedAsync(values), {
      loading: "Updating POS ID...",
      success: "POS ID updated",
      error: "Failed to update POS ID",
    });
  };

  const handleUpdatePricing = async (values: {
    buyingPrice: number;
    price: number;
    discountPrice: number;
  }) => {
    await adminUpdateProductMutedAsync(values);
  };

  const encodedData = () => {
    return btoa(
      encodeURIComponent(
        JSON.stringify({
          id: product?.id,
          name: product?.name
            .toUpperCase()
            .replace(product?.brand.toUpperCase(), ""),
          price: product?.price,
        }),
      ).replace(/%([0-9A-F]{2})/g, (match, p1) => {
        console.log(match);

        return String.fromCharCode(parseInt(p1, 16));
      }),
    );
  };
  const [statusModalOpen, setStatusModalOpen] = useState(false);

  const activeTags = STATUS_TAGS.filter((tag) => tag.get(product));

  // stock figures -----------------------------------------------------------
  const stockLevel: "in" | "low" | "out" =
    product.availableQuantity >= 5
      ? "in"
      : product.availableQuantity > 0
        ? "low"
        : "out";

  const stockTone = {
    in: "text-gray-900",
    low: "text-amber-700",
    out: "text-red-700",
  }[stockLevel];
  const stockLabel = {
    in: "In stock",
    low: "Running low",
    out: "Out of stock",
  }[stockLevel];

  // pricing / profit figures ------------------------------------------------
  const sellingPrice =
    product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount =
    product.discountPrice > 0 && product.discountPrice < product.price;
  const discountPercentage = hasDiscount
    ? ((product.price - product.discountPrice) / product.price) * 100
    : 0;
  const profitAmount = sellingPrice - product.buyingPrice;
  const profitPercentage =
    sellingPrice > 0 && product.buyingPrice > 0
      ? (profitAmount / sellingPrice) * 100
      : null;

  const profitTone =
    profitPercentage === null
      ? "text-gray-500"
      : profitPercentage >= 20
        ? "text-emerald-700"
        : profitPercentage > 0
          ? "text-amber-700"
          : "text-red-700";

  const updatedAt = new Date(product.updatedAt);
  const serials = [
    { label: "Product", value: product.productWiseSerial },
    { label: "Brand", value: product.brandWiseSerial },
    { label: "Category", value: product.categoryWiseSerial },
  ];
  const quiet = "mt-0.5 text-xs font-normal text-gray-500";

  return (
    <tr
      className={`@max-4xl:flex @max-4xl:flex-wrap @max-4xl:items-center @max-4xl:gap-x-4 @max-4xl:gap-y-2 @max-4xl:border-b @max-4xl:border-line @max-4xl:px-4 @max-4xl:py-3 @max-4xl:last:border-b-0 ${
        recentClick === product?.id
          ? "bg-brand-50"
          : "transition-colors hover:bg-gray-50"
      }`}
    >
      <td className={`${adminTdRight} text-xs! text-gray-500! @max-4xl:hidden`}>
        {(pageNo - 1) * 40 + index + 1}
      </td>

      <td
        className={`${adminTd} ${stackedCell} min-w-72 @max-4xl:order-1 @max-4xl:w-[calc(100%-3rem)] @max-4xl:min-w-0`}
      >
        <div className="flex items-start gap-3">
          <ImageViewer
            imageUrl={product.mainImageUrl}
            alt={product.name}
            size="size-12"
          />
          <div className="min-w-0">
            <Link
              to={ROUTES.PRODUCTS.EDIT(product.id)}
              onClick={() => setRecentClick(product.id)}
              className="line-clamp-2 text-sm font-medium text-gray-900 hover:text-brand-600 hover:underline"
            >
              {product.name}
            </Link>
            <p className={quiet}>
              <span className="tabular-nums">
                #{product.id.replace("GMK-", "")}
              </span>
              {[product.brand, product.productCategory]
                .filter(Boolean)
                .map((part) => `, ${part}`)
                .join("")}
            </p>
            <p className={`${quiet} flex flex-wrap items-center gap-x-1`}>
              <span>
                Updated {dateFormat.format(updatedAt)}{" "}
                {timeFormat.format(updatedAt)}.
              </span>
              <button
                type="button"
                onClick={() => setIsPosIdModalOpen(true)}
                title="Edit POS product ID"
                className="rounded underline decoration-gray-300 underline-offset-2 hover:text-brand-600"
              >
                {product.posProductId
                  ? `POS ID ${product.posProductId}`
                  : "Add POS ID"}
              </button>
            </p>
          </div>
        </div>
      </td>

      <td
        className={`${adminTd} ${stackedThird} max-w-52 @max-4xl:order-5 @max-4xl:w-full @max-4xl:max-w-none`}
      >
        <div className="flex items-center gap-1">
          <div className="min-w-0 @max-xl:flex @max-xl:flex-wrap @max-xl:items-center @max-xl:gap-x-2">
            <Badge tone={product.isAvailable ? "success" : "danger"} dot>
              {product.isAvailable ? "Available" : "Not taking orders"}
            </Badge>
            {activeTags.length ? (
              <p className={quiet}>
                {activeTags.map((tag) => tag.label).join(", ")}
              </p>
            ) : null}
          </div>
          <IconButton
            label={`Edit status of ${product.name}`}
            onClick={() => setStatusModalOpen(true)}
          >
            <FiEdit2 className="size-3.5" />
          </IconButton>
        </div>
      </td>

      <td
        className={`${adminTdRight} ${stackedThird} whitespace-nowrap @max-4xl:order-3 @max-4xl:grow @max-4xl:text-left`}
      >
        <div className="flex items-center justify-end gap-1 @max-4xl:justify-start">
          <div>
            <p className="text-sm font-semibold text-gray-900">
              <span className="@4xl:hidden">৳</span>
              {sellingPrice.toLocaleString()}
            </p>
            {hasDiscount ? (
              <p className={quiet}>
                <s>{product.price.toLocaleString()}</s>{" "}
                <span className="text-gray-700">
                  -{discountPercentage.toFixed(0)}%
                </span>
              </p>
            ) : null}
          </div>
          <IconButton
            label={`Edit price of ${product.name}`}
            onClick={() => setIsPricingModalOpen(true)}
          >
            <FiEdit2 className="size-3.5" />
          </IconButton>
        </div>
      </td>

      {userDetails?.role === "super-admin" ? (
        <>
          <td className={`${adminTdRight} ${stackedMeta} @max-4xl:order-6`}>
            <span className="@4xl:hidden">Cost ৳</span>
            {product.buyingPrice.toLocaleString()}
          </td>
          <td
            className={`${adminTdRight} ${stackedMeta} whitespace-nowrap @max-4xl:order-7 @max-4xl:flex @max-4xl:gap-1.5`}
          >
            <p
              className={`font-medium @max-4xl:font-normal ${
                profitAmount >= 0 ? "text-gray-900" : "text-red-700"
              }`}
            >
              <span className="@4xl:hidden">Profit </span>
              {profitAmount < 0 ? "-" : ""}
              <span className="@4xl:hidden">৳</span>
              {Math.abs(profitAmount).toLocaleString()}
            </p>
            <p
              className={`mt-0.5 text-xs @max-4xl:mt-0 ${profitTone}`}
              title="Profit margin on selling price"
            >
              {profitPercentage === null
                ? "No margin"
                : `${profitPercentage.toFixed(1)}% margin`}
            </p>
          </td>
        </>
      ) : null}

      <td
        className={`${adminTdRight} ${stackedThird} whitespace-nowrap @max-4xl:order-4 @xl:@max-4xl:order-5`}
      >
        <p className={`font-medium ${stockTone}`}>
          {product.availableQuantity ?? 0}
        </p>
        <p
          className={`mt-0.5 text-xs ${stockLevel === "in" ? "text-gray-500" : stockTone}`}
        >
          {stockLabel}
        </p>
      </td>

      <td className={`${adminTdRight} ${stackedMeta} @max-4xl:order-8`}>
        <span className="@4xl:hidden">Sold </span>
        {product.totalSold ?? 0}
      </td>

      <td className={`${adminTd} ${stackedMeta} @max-4xl:order-9`}>
        <div className="flex items-center gap-1">
          <span className="text-xs @4xl:hidden">Serials:</span>
          <dl className="grid grid-cols-[auto_auto] gap-x-2 text-xs text-gray-500 @max-4xl:flex @max-4xl:gap-x-1">
            {serials.map((serial) => (
              <Fragment key={serial.label}>
                <dt>{serial.label}</dt>
                <dd className="text-right text-gray-900 tabular-nums">
                  {serial.value ?? 0}
                </dd>
              </Fragment>
            ))}
          </dl>
          <IconButton
            label={`Edit serials of ${product.name}`}
            onClick={() => setIsSerialModalOpen(true)}
          >
            <FiEdit2 className="size-3.5" />
          </IconButton>
        </div>
      </td>

      <td
        className={`${adminTd} ${stackedCell} text-right! @max-4xl:order-2 @max-4xl:self-start`}
      >
          <RowActionMenu
            label="Product actions"
            title={product.id}
            groups={[
              [
                {
                  key: "edit",
                  label: "Edit product",
                  icon: <FiEdit2 />,
                  to: ROUTES.PRODUCTS.EDIT(product.id),
                  onClick: () => setRecentClick(product.id),
                },
                {
                  key: "sales-report",
                  label: "Sales report",
                  icon: <FiBarChart2 />,
                  to: ROUTES.SINGLE_PRODUCT_WISE_SALES(product.id),
                },
                {
                  key: "landing",
                  label: "Create landing page",
                  icon: <FiFilePlus />,
                  to: ROUTES?.PRODUCTS?.LANDING_ADD_NEW(product?.id),
                },
              ],
              [
                {
                  key: "view",
                  label: "View on site",
                  icon: <FiExternalLink />,
                  to: CLIENT_SIDE_URL
                    ? `${CLIENT_SIDE_URL}/product/${product?.slug}`
                    : ROUTES.HOME,
                  newTab: true,
                },
                {
                  key: "barcode",
                  label: "View barcode",
                  icon: <FiPrinter />,
                  to: ROUTES.PRODUCTS.BARCODE(encodedData()),
                  newTab: true,
                },
              ],
              [
                {
                  key: "delete",
                  label: "Delete product",
                  icon: <FiTrash2 />,
                  danger: true,
                  hidden: userDetails?.role !== "super-admin",
                  onClick: () => handleDeleteFromCart(product.id),
                },
              ],
            ]}
          />
      <Modal showModal={isSerialModalOpen} setShowModal={setIsSerialModalOpen}>
        <UpdateProductSerialModal
          onClose={() => setIsSerialModalOpen(false)}
          product={product}
          handleUpdate={handleUpdateSerials}
        />
      </Modal>

      {/* POS ID Edit Modal */}
      <Modal showModal={isPosIdModalOpen} setShowModal={setIsPosIdModalOpen}>
        <UpdateProductPosIdModal
          onClose={() => setIsPosIdModalOpen(false)}
          product={product}
          handleUpdate={handleUpdatePosProductId}
        />
      </Modal>

      {/* Pricing Edit Modal */}
      <Modal
        showModal={isPricingModalOpen}
        setShowModal={setIsPricingModalOpen}
      >
        <UpdateProductPricingModal
          onClose={() => setIsPricingModalOpen(false)}
          product={product}
          canEditCost={userDetails?.role === "super-admin"}
          handleUpdate={handleUpdatePricing}
        />
      </Modal>

      <Modal showModal={statusModalOpen} setShowModal={setStatusModalOpen}>
        <UpdateProductStatusModal
          isOpen={statusModalOpen}
          onClose={() => setStatusModalOpen(false)}
          product={product}
          handleUpdate={async (values) => {
            await adminUpdateProductMutedAsync(values); // your update mutation
          }}
        />
        </Modal>
      </td>
    </tr>
  );
};
