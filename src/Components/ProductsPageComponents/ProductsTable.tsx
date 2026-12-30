import { formatDayTime } from "@/Components/ui/format";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { canOpenPage } from "@/Layouts/pageAccess";
import { useMediaQuery } from "@/Layouts/useMediaQuery";
import { ROUTES } from "@/Routes";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { CLIENT_SIDE_URL } from "@/environment/environment";
import { useContext, useState } from "react";
import {
  FiBarChart2,
  FiDollarSign,
  FiEdit2,
  FiExternalLink,
  FiFilePlus,
  FiHash,
  FiList,
  FiPrinter,
  FiToggleRight,
  FiTrash2,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import {
  Badge,
  buttonClass,
  CellFigure,
  CellMain,
  Column,
  DataTable,
  DataTableProps,
  formatNumber,
  formatTaka,
} from "../ui";
import ProductQuickEdits, { ProductQuickEdit } from "./ProductQuickEdits";
import { getPriceFigures, marginClass } from "./productPricing";

const STATUS_TAGS: [
  string,
  (product: AdminSingleProductType) => boolean | undefined,
][] = [
  ["Pre-order", (product) => product.isPreOrder],
  ["New arrival", (product) => product.isNewArrival],
  ["Best seller", (product) => product.isBestSeller],
  ["Featured", (product) => product.isFeatured],
  ["Top selling", (product) => product.isTopSelling],
  ["Combo", (product) => product.isCombo],
  ["In home", (product) => product.showInHome],
];

const getStock = (quantity: number) =>
  quantity >= 5
    ? { label: "", className: "" }
    : quantity > 0
      ? { label: "Running low", className: "text-amber-700" }
      : { label: "Out of stock", className: "text-red-700" };

/** Id, name and price for the barcode page, safe for a URL segment. */
const encodeBarcode = (product: AdminSingleProductType) =>
  btoa(
    encodeURIComponent(
      JSON.stringify({
        id: product.id,
        name: product.name
          .toUpperCase()
          .replace((product.brand ?? "").toUpperCase(), ""),
        price: product.price,
      }),
    ).replace(/%([0-9A-F]{2})/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16)),
    ),
  );

const ProductPrice = ({ product }: { product: AdminSingleProductType }) => {
  const { sellingPrice, hasDiscount, discountPercent } =
    getPriceFigures(product);
  return (
    <CellFigure
      strong
      value={formatTaka(sellingPrice, 2)}
      meta={
        hasDiscount ? (
          <>
            <s>{formatTaka(product.price, 2)}</s> −{discountPercent.toFixed(0)}%
          </>
        ) : undefined
      }
    />
  );
};

const ProductStock = ({ product }: { product: AdminSingleProductType }) => {
  const { label, className } = getStock(product.availableQuantity);
  return (
    <CellFigure
      value={
        <span className={className}>
          {formatNumber(product.availableQuantity)} pcs
        </span>
      }
      meta={label ? <span className={className}>{label}</span> : undefined}
    />
  );
};

const Availability = ({ product }: { product: AdminSingleProductType }) => (
  <Badge tone={product.isAvailable ? "success" : "danger"} dot>
    {product.isAvailable ? "Available" : "Not taking orders"}
  </Badge>
);

type TableProps = Pick<
  DataTableProps<AdminSingleProductType>,
  "loading" | "fetching" | "error" | "onRetry" | "empty" | "pagination"
>;

interface Props extends TableProps {
  products: AdminSingleProductType[];
  onDelete: (id: string) => void;
  /** Number of products before this page. */
  firstIndex: number;
}

const ProductsTable = ({
  products,
  onDelete,
  firstIndex,
  ...table
}: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const isPhone = useMediaQuery("(max-width: 39.99rem)");
  // Beside the menu a tablet has no room for the columns either.
  const isCompact = useMediaQuery("(max-width: 63.99rem)");
  const isSuperAdmin = userDetails?.role === "super-admin";
  const role = userDetails?.role ?? "";
  // Billers and managers look products up here but do not change them.
  const canEdit = canOpenPage(ROUTES.PRODUCTS.ADD_NEW, "", role);
  const editPath = (product: AdminSingleProductType) =>
    canEdit ? ROUTES.PRODUCTS.EDIT(product.id) : undefined;
  const [recentClick, setRecentClick] = useState<string>();
  const [edit, setEdit] = useState<{ kind: ProductQuickEdit; id: string }>();
  const editedProduct = products.find((product) => product._id === edit?.id);

  const openEdit = (kind: ProductQuickEdit, product: AdminSingleProductType) =>
    setEdit({ kind, id: product._id });

  const markOpened = (product: AdminSingleProductType) => () =>
    setRecentClick(product.id);
  const productMeta = (product: AdminSingleProductType) =>
    [
      `#${product.id.replace("GMK-", "")}`,
      product.brand,
      product.productCategory,
    ]
      .filter(Boolean)
      .join(", ");

  const actionColumn: Column<AdminSingleProductType> = {
    key: "actions",
    header: "",
    align: "right",
    sticky: "right",
    cell: (product) => (
      <div className="flex items-center justify-end gap-1">
      {canEdit ? (
        <Link
          to={ROUTES.PRODUCTS.EDIT(product.id)}
          onClick={() => setRecentClick(product.id)}
          aria-label={`Edit ${product.name}`}
          className={buttonClass("ghost", "sm", "max-sm:hidden")}
        >
          Edit
        </Link>
      ) : null}
      <RowActionMenu
        label="Product actions"
        title={product.id}
        groups={[
          [
            {
              key: "edit",
              label: "Edit product",
              hidden: !canEdit,
              icon: <FiEdit2 />,
              to: ROUTES.PRODUCTS.EDIT(product.id),
              onClick: () => setRecentClick(product.id),
            },
            {
              key: "pricing",
              label: "Edit price",
              hidden: !canEdit,
              icon: <FiDollarSign />,
              onClick: () => openEdit("pricing", product),
            },
            {
              key: "status",
              label: "Edit status and stock",
              hidden: !canEdit,
              icon: <FiToggleRight />,
              onClick: () => openEdit("status", product),
            },
            {
              key: "serials",
              label: "Edit sort order",
              hidden: !canEdit,
              icon: <FiList />,
              onClick: () => openEdit("serials", product),
            },
            {
              key: "pos",
              label: product.posProductId ? "Edit POS ID" : "Add POS ID",
              icon: <FiHash />,
              hidden: !canEdit,
              onClick: () => openEdit("pos", product),
            },
          ],
          [
            {
              key: "sales-report",
              label: "Sales report",
              icon: <FiBarChart2 />,
              hidden: !canOpenPage(ROUTES.PRODUCT_WISE_SALES, "", role),
              to: ROUTES.SINGLE_PRODUCT_WISE_SALES(product.id),
            },
            {
              key: "landing",
              label: "Create landing page",
              icon: <FiFilePlus />,
              hidden: !canOpenPage(ROUTES.PRODUCTS.LANDING_ADD_NEW(product.id), "", role),
              to: ROUTES.PRODUCTS.LANDING_ADD_NEW(product.id),
            },
            {
              key: "view",
              label: "View on site",
              icon: <FiExternalLink />,
              to: CLIENT_SIDE_URL
                ? `${CLIENT_SIDE_URL}/product/${product.slug}`
                : ROUTES.HOME,
              newTab: true,
            },
            {
              key: "barcode",
              label: "View barcode",
              icon: <FiPrinter />,
              to: ROUTES.PRODUCTS.BARCODE(encodeBarcode(product)),
              newTab: true,
            },
          ],
          [
            {
              key: "delete",
              label: "Delete product",
              icon: <FiTrash2 />,
              danger: true,
              hidden: !isSuperAdmin,
              onClick: () => onDelete(product.id),
            },
          ],
        ]}
      />
      </div>
    ),
  };

  const phoneColumns: Column<AdminSingleProductType>[] = [
    {
      key: "product",
      header: "Product",
      // Takes the row's width and truncates inside it.
      className: "w-full max-w-0",
      cell: (product) => (
        <div className="flex items-start gap-3 py-1">
          <ImageViewer
            imageUrl={product.mainImageUrl}
            alt={product.name}
            size="size-14"
          />
          <div className="min-w-0 flex-1">
            <CellMain
              className="max-w-full"
              title={product.name}
              meta={productMeta(product)}
              to={editPath(product)}
              onClick={canEdit ? markOpened(product) : undefined}
            />
            <div className="mt-1.5 flex items-start justify-between gap-3 sm:grid sm:grid-cols-[8rem_6rem]">
              <ProductPrice product={product} />
              <div className="text-right">
                <ProductStock product={product} />
              </div>
            </div>
            {product.isAvailable ? null : (
              <div className="mt-1.5">
                <Availability product={product} />
              </div>
            )}
          </div>
        </div>
      ),
    },
    actionColumn,
  ];

  const wideColumns: Column<AdminSingleProductType>[] = [
    {
      key: "number",
      header: "No.",
      align: "right",
      width: 48,
      cell: (_, index) => (
        <span className="text-xs text-gray-500">{firstIndex + index + 1}</span>
      ),
    },
    {
      key: "product",
      header: "Product",
      cell: (product) => (
        <div className="flex items-center gap-3">
          <ImageViewer
            imageUrl={product.mainImageUrl}
            alt={product.name}
            size="size-10"
          />
          <CellMain
            className="max-w-64"
            title={product.name}
            meta={productMeta(product)}
            to={editPath(product)}
            onClick={canEdit ? markOpened(product) : undefined}
          />
        </div>
      ),
    },
    {
      key: "price",
      header: "Price",
      align: "right",
      cell: (product) => <ProductPrice product={product} />,
    },
    {
      key: "stock",
      header: "Stock",
      align: "right",
      cell: (product) => <ProductStock product={product} />,
    },
    {
      key: "status",
      header: "Status",
      cell: (product) => {
        const tags = STATUS_TAGS.filter(([, isOn]) => isOn(product))
          .map(([label]) => label)
          .join(", ");
        return (
          <div className="whitespace-nowrap">
            <Availability product={product} />
            {tags ? (
              <p
                title={tags}
                className="max-w-32 truncate text-xs text-gray-500"
              >
                {tags}
              </p>
            ) : null}
          </div>
        );
      },
    },
    ...(isSuperAdmin
      ? ([
          {
            key: "cost",
            header: "Cost",
            align: "right",
            cell: (product) =>
              product.buyingPrice === undefined ? null : (
                <CellFigure value={formatTaka(product.buyingPrice, 2)} />
              ),
          },
          {
            key: "profit",
            header: "Profit",
            align: "right",
            cell: (product) => {
              const { profit, margin } = getPriceFigures({
                ...product,
                buyingPrice: product.buyingPrice ?? 0,
              });
              return (
                <CellFigure
                  value={
                    <span className={profit < 0 ? "text-red-700" : undefined}>
                      {formatTaka(profit, 2)}
                    </span>
                  }
                  meta={
                    <span
                      title="Profit margin on the selling price"
                      className={marginClass(margin)}
                    >
                      {margin === null
                        ? "No margin"
                        : `${margin.toFixed(1)}% margin`}
                    </span>
                  }
                />
              );
            },
          },
        ] satisfies Column<AdminSingleProductType>[])
      : []),
    {
      key: "sold",
      header: "Sold",
      align: "right",
      cell: (product) => formatNumber(product.totalSold),
    },
    actionColumn,
  ];

  return (
    <>
      <DataTable
        {...table}
        fill
        label="Products"
        rows={products}
        rowKey={(product) => product._id}
        minWidth={isCompact ? undefined : isSuperAdmin ? 980 : 820}
        rowClassName={(product) =>
          recentClick === product.id ? "!bg-brand-50" : ""
        }
        columns={isCompact ? phoneColumns : wideColumns}
        expandedRow={
          isPhone
            ? undefined
            : (product) => <ProductRowDetails product={product} />
        }
      />
      {edit && editedProduct ? (
        <ProductQuickEdits
          kind={edit.kind}
          product={editedProduct}
          canEditCost={isSuperAdmin}
          onClose={() => setEdit(undefined)}
        />
      ) : null}
    </>
  );
};

export default ProductsTable;

/** What is looked up now and then: the serials, the POS link, the last change. */
const ProductRowDetails = ({
  product,
}: {
  product: AdminSingleProductType;
}) => (
  <dl className="flex flex-wrap gap-x-8 gap-y-2">
    {[
      ["Product serial", product.productWiseSerial ?? 0],
      ["Brand serial", product.brandWiseSerial ?? 0],
      ["Category serial", product.categoryWiseSerial ?? 0],
      ["POS ID", product.posProductId || "Not set"],
      ["Updated", formatDayTime(product.updatedAt)],
    ].map(([label, value]) => (
      <div key={label}>
        <dt className="text-xs text-gray-500">{label}</dt>
        <dd className="text-gray-900 tabular-nums">{value}</dd>
      </div>
    ))}
  </dl>
);
