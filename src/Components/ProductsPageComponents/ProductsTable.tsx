import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { CLIENT_SIDE_URL } from "@/environment/environment";
import { adminUpdateProductApi } from "@/services/adminProductsServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import { AiFillEye, AiOutlinePlus } from "react-icons/ai";
import { FaBarcode, FaRegTrashAlt } from "react-icons/fa";
import {
  FiBarChart2,
  FiEdit,
  FiGrid,
  FiLayers,
  FiShoppingBag,
  FiTag,
} from "react-icons/fi";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import Modal from "../ReusableComponents/Modal/Modal";
import UpdateProductPosIdModal from "./UpdateProductPosIdModal";
import UpdateProductPricingModal from "./UpdateProductPricingModal";
import UpdateProductSerialModal from "./UpdateProductSerialModal";
import UpdateProductStatusModal from "./UpdateProductStatusModal";

const STATUS_TAGS: {
  label: string;
  get: (product: AdminSingleProductType) => boolean;
  className: string;
}[] = [
  {
    label: "Pre-Order",
    get: (product) => Boolean(product.isPreOrder),
    className: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200",
  },
  {
    label: "New Arrival",
    get: (product) => product.isNewArrival,
    className: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  {
    label: "Best Seller",
    get: (product) => product.isBestSeller,
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  {
    label: "Featured",
    get: (product) => product.isFeatured,
    className: "bg-violet-50 text-violet-700 ring-violet-200",
  },
  {
    label: "Top Selling",
    get: (product) => product.isTopSelling,
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  {
    label: "Combo",
    get: (product) => product.isCombo,
    className: "bg-pink-50 text-pink-700 ring-pink-200",
  },
  {
    label: "In Home",
    get: (product) => product.showInHome,
    className: "bg-orange-50 text-orange-700 ring-orange-200",
  },
];

const cellButtonClass =
  "mt-0.5 flex w-full cursor-pointer items-center justify-center gap-1 rounded-md border border-gray-200 bg-gray-50 py-1 text-[11px] font-semibold text-gray-600 transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/10 hover:text-[#8a1538]";

interface Props {
  products?: AdminSingleProductType[];
  handleDeleteFromCart: (id: string) => void;
  pageNo: number;
}

const ProductsTable = ({ products, handleDeleteFromCart, pageNo }: Props) => {
  // const { userDetails }: ContextDataType = useContext(DataContext);
  const [recentClick, setRecentClick] = useState<string>();
  return (
    <div>
      <table className="relative w-full  border border-black ">
        <thead className="mt-[-1px]  bg-gray-100">
          <tr>
            <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
              No
            </th>
            <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
              Product
            </th>
            <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
              Serial
            </th>
            {/* {userDetails?.role === "super-admin" ? (
              <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
                In Home
              </th>
            ) : (
              ""
            )} */}
            <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
              Status
            </th>
            <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
              Pricing
            </th>
            <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
              Stock
            </th>
            {/* <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
              Updated At
            </th> */}
            <th className="sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y bg-slate-200">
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
    </div>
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
  /* const handleUpdateProduct = () => {
    toast.promise(
      adminUpdateProductMutedAsync({
        showInHome: product.showInHome ? "false" : "true",
      }),
      {
        success: "Product Updated  Successfully",
        error: "Error Updating Product ",
        loading: "Updating Product Product ",
      },
      {
        id: "update-product",
      }
    );
  }; */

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

  const stockTone =
    stockLevel === "in"
      ? {
          text: "text-emerald-700",
          pill: "bg-emerald-50 text-emerald-700 ring-emerald-200",
          dot: "bg-emerald-500",
        }
      : stockLevel === "low"
        ? {
            text: "text-amber-600",
            pill: "bg-amber-50 text-amber-700 ring-amber-200",
            dot: "bg-amber-500",
          }
        : {
            text: "text-rose-600",
            pill: "bg-rose-50 text-rose-700 ring-rose-200",
            dot: "bg-rose-500",
          };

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
      ? { pill: "bg-gray-100 text-gray-500", bar: "bg-gray-300" }
      : profitPercentage >= 20
        ? { pill: "bg-emerald-100 text-emerald-700", bar: "bg-emerald-500" }
        : profitPercentage >= 10
          ? { pill: "bg-amber-100 text-amber-700", bar: "bg-amber-500" }
          : profitPercentage > 0
            ? { pill: "bg-orange-100 text-orange-700", bar: "bg-orange-500" }
            : { pill: "bg-rose-100 text-rose-700", bar: "bg-rose-500" };

  return (
    <tr
      className={
        recentClick === product?.id
          ? "bg-[#4F378B] text-white"
          : index % 2 === 0
            ? "bg-gray-50"
            : ""
      }
    >
      <td className="border border-gray-300 p-0 text-center text-xs font-normal">
        {(pageNo - 1) * 40 + index + 1}
      </td>
      <td className="border border-gray-300 p-1 text-xs font-normal">
        <div className="flex items-center gap-3">
          {/* Product Image */}
          <div className="w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden border border-gray-200">
            <ImageViewer imageUrl={product.mainImageUrl} />
          </div>

          {/* Product Details */}
          <div className="flex flex-col justify-center">
            <span className="font-semibold text-gray-900 line-clamp-2 mb-1">
              {product.name}
            </span>
            <div className="flex items-center gap-4">
              <span className="text-gray-600 text-[11px]">
                #
                <span className="font-bold">
                  {product.id.replace("GMK-", "")}
                </span>
              </span>
              <span className="text-gray-600 text-[11px]">
                Brand: <span className="font-bold">{product.brand}</span>
              </span>
              <span className="text-gray-500 text-[10px]">
                Category:{" "}
                <span className="font-bold">{product.productCategory}</span>
              </span>
            </div>
            <div className="flex items-center gap-4 mt-1">
              Last Updated:{" "}
              <span className="text-gray-500 text-[10px]">
                {new Intl.DateTimeFormat("en-US", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })?.format(new Date(product.updatedAt))}{" "}
                {new Intl.DateTimeFormat("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })?.format(new Date(product.updatedAt))}
              </span>
            </div>

            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-[11px] text-gray-600">
                POS ID:{" "}
                {product.posProductId ? (
                  <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-700">
                    {product.posProductId}
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-gray-400 italic">
                    Not linked
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() => setIsPosIdModalOpen(true)}
                title="Edit POS product id"
                className="flex cursor-pointer items-center gap-1 rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[10px] font-semibold text-gray-600 transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/10 hover:text-[#8a1538]"
              >
                <FiEdit size={10} /> {product.posProductId ? "Edit" : "Add"}
              </button>
            </div>
          </div>
        </div>
      </td>

      <td className="border border-gray-300 p-2 align-top text-xs font-normal">
        <div className="mx-auto flex w-[140px] flex-col gap-1.5 rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
          {[
            {
              label: "Product",
              value: product.productWiseSerial,
              icon: <FiGrid className="size-3" />,
              pill: "bg-sky-50 text-sky-700",
            },
            {
              label: "Brand",
              value: product.brandWiseSerial,
              icon: <FiTag className="size-3" />,
              pill: "bg-emerald-50 text-emerald-700",
            },
            {
              label: "Category",
              value: product.categoryWiseSerial,
              icon: <FiLayers className="size-3" />,
              pill: "bg-violet-50 text-violet-700",
            },
          ].map((serial) => (
            <div
              key={serial.label}
              className="flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-1.5 text-[11px] text-gray-500">
                {serial.icon}
                {serial.label}
              </span>
              <span
                className={`min-w-7 rounded-md px-1.5 py-0.5 text-center font-mono text-[11px] font-bold ${serial.pill}`}
              >
                {serial.value ?? 0}
              </span>
            </div>
          ))}

          <button
            type="button"
            onClick={() => setIsSerialModalOpen(true)}
            className={cellButtonClass}
          >
            <FiEdit size={11} /> Edit Serial
          </button>
        </div>
      </td>

      {/* {userDetails?.role === "super-admin" ? (
        <td className="border border-gray-300 p-1 text-center text-xs font-normal">
          <div className=" flex items-center justify-center border-none">
            <Switch
              onChange={() => handleUpdateProduct()}
              checked={product.showInHome}
            />
          </div>
        </td>
      ) : (
        ""
      )} */}

      <td className="border border-gray-300 p-2 align-top text-xs font-normal">
        <div className="mx-auto flex w-[160px] flex-col gap-1.5 rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
          {activeTags.length || !product.isAvailable ? (
            <div className="flex flex-wrap gap-1">
              {!product.isAvailable ? (
                <span className="rounded-full bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 ring-1 ring-rose-200 ring-inset">
                  Not Taking Orders
                </span>
              ) : null}
              {activeTags.map((tag) => (
                <span
                  key={tag.label}
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${tag.className}`}
                >
                  {tag.label}
                </span>
              ))}
            </div>
          ) : (
            <p className="py-1 text-center text-[11px] text-gray-400 italic">
              No tags
            </p>
          )}

          <button
            type="button"
            onClick={() => setStatusModalOpen(true)}
            className={cellButtonClass}
          >
            <FiEdit size={11} /> Edit Status
          </button>
        </div>
      </td>

      <td className="border border-gray-300 p-2 align-top text-xs font-normal">
        <div className="mx-auto flex w-[170px] flex-col gap-1.5 rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
          {/* selling price */}
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[15px] font-bold leading-none text-gray-900">
              ৳{sellingPrice.toLocaleString()}
            </span>
            {hasDiscount ? (
              <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                -{discountPercentage.toFixed(0)}%
              </span>
            ) : null}
          </div>

          {hasDiscount ? (
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-gray-500">Regular</span>
              <span className="font-medium text-gray-400 line-through">
                ৳{product.price.toLocaleString()}
              </span>
            </div>
          ) : null}

          {userDetails?.role === "super-admin" && (
            <>
              <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-1.5 text-[11px]">
                <span className="text-gray-500">Cost</span>
                <span className="font-semibold text-gray-700">
                  ৳{product.buyingPrice.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px]">
                <span className="text-gray-500">Profit</span>
                <span
                  className={`font-bold ${
                    profitAmount >= 0 ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  {profitAmount >= 0 ? "+" : "-"}৳
                  {Math.abs(profitAmount).toLocaleString()}
                </span>
              </div>

              {/* margin */}
              <div className="flex items-center gap-1.5">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full transition-all ${profitTone.bar}`}
                    style={{
                      width: `${Math.min(Math.max(profitPercentage ?? 0, 0), 100)}%`,
                    }}
                  />
                </div>
                <span
                  className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${profitTone.pill}`}
                  title="Profit margin on selling price"
                >
                  {profitPercentage === null
                    ? "N/A"
                    : `${profitPercentage.toFixed(1)}%`}
                </span>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => setIsPricingModalOpen(true)}
            className="mt-0.5 flex w-full cursor-pointer items-center justify-center gap-1 rounded-md border border-gray-200 bg-gray-50 py-1 text-[11px] font-semibold text-gray-600 transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/10 hover:text-[#8a1538]"
          >
            <FiEdit size={11} /> Edit Price
          </button>
        </div>
      </td>

      <td className="border border-gray-300 p-2 align-top text-xs font-normal">
        <div className="mx-auto flex w-[130px] flex-col gap-1.5 rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
          <div className="flex items-baseline justify-between gap-2">
            <span
              className={`text-[17px] leading-none font-bold ${stockTone.text}`}
            >
              {product.availableQuantity ?? 0}
            </span>
            <span className="text-[10px] text-gray-400">in stock</span>
          </div>

          <span
            className={`flex items-center justify-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold ring-1 ring-inset ${stockTone.pill}`}
          >
            <span
              className={`size-1.5 rounded-full ${stockTone.dot} ${
                stockLevel === "in" ? "" : "animate-pulse"
              }`}
            />
            {stockLevel === "in"
              ? "In Stock"
              : stockLevel === "low"
                ? "Running Low"
                : "Out of Stock"}
          </span>

          <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-1.5 text-[11px]">
            <span className="flex items-center gap-1 text-gray-500">
              <FiShoppingBag className="size-3" /> Sold
            </span>
            <span className="font-bold text-gray-800">
              {product.totalSold ?? 0}
            </span>
          </div>
        </div>
      </td>

      {/* <td className="w-[90px] border border-gray-300 p-1 text-center text-xs font-normal">
        {new Intl.DateTimeFormat("en-US", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })?.format(new Date(product.updatedAt))}
        <br />
        {new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        })?.format(new Date(product.updatedAt))}
      </td> */}
      <td className="border border-gray-300 pr-1 text-xs font-normal">
        <div className="flex items-center justify-center">
          <RowActionMenu
            label="Product actions"
            title={product.id}
            groups={[
              [
                {
                  key: "edit",
                  label: "Edit Product",
                  icon: <FiEdit />,
                  tone: "amber",
                  to: ROUTES.PRODUCTS.EDIT(product.id),
                  onClick: () => setRecentClick(product.id),
                },
                {
                  key: "sales-report",
                  label: "Sales Report",
                  icon: <FiBarChart2 />,
                  tone: "blue",
                  to: ROUTES.SINGLE_PRODUCT_WISE_SALES(product.id),
                },
                {
                  key: "landing",
                  label: "Create Landing Page",
                  icon: <AiOutlinePlus />,
                  tone: "brand",
                  to: ROUTES?.PRODUCTS?.LANDING_ADD_NEW(product?.id),
                },
              ],
              [
                {
                  key: "view",
                  label: "View on Site",
                  icon: <AiFillEye />,
                  tone: "green",
                  to: CLIENT_SIDE_URL
                    ? `${CLIENT_SIDE_URL}/product/${product?.slug}`
                    : ROUTES.HOME,
                  newTab: true,
                },
                {
                  key: "barcode",
                  label: "View Barcode",
                  icon: <FaBarcode />,
                  tone: "slate",
                  to: ROUTES.PRODUCTS.BARCODE(encodedData()),
                  newTab: true,
                },
              ],
              [
                {
                  key: "delete",
                  label: "Delete Product",
                  icon: <FaRegTrashAlt />,
                  danger: true,
                  hidden: userDetails?.role !== "super-admin",
                  onClick: () => handleDeleteFromCart(product.id),
                },
              ],
            ]}
          />
        </div>
      </td>
      {/* Serial Edit Modal */}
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
    </tr>
  );
};
