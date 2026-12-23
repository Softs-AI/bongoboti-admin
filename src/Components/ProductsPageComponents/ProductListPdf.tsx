import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { getAdminProductListForExportApi } from "@/services/adminProductsServices";
import { useQuery } from "@tanstack/react-query";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  PDFViewer,
  PDFDownloadLink,
  Image,
} from "@react-pdf/renderer";
import { useLocation } from "react-router-dom";

import {
  buttonClass,
  Dialog,
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "../ui";
import logo from "@/images/bongoboti_logo.png";
interface Props {
  totalSize?: number;
  handleClose: () => void;
}

// PDF styles
const styles = StyleSheet.create({
  page: { padding: 16, fontSize: 10 },
  title: { fontSize: 16, marginBottom: 12, fontWeight: "bold" },
  filters: { fontSize: 12, marginBottom: 8, color: "#333" },
  table: { display: "flex", width: "auto", marginVertical: 8 },
  tableRow: { flexDirection: "row" },
  tableHeader: {
    backgroundColor: "#2980b9",
    color: "#fff",
    fontWeight: "bold",
    padding: 4,
  },
  tableCell: { padding: 4, border: "1px solid #ddd", flex: 1 },
  tableCellName: { padding: 4, border: "1px solid #ddd", flex: 2 }, // wider name column
  tableCellSmall: { padding: 4, border: "1px solid #ddd", flex: 0.7 }, // reduced width for TP, Regular, Discount
  tableCellSerial: { padding: 4, border: "1px solid #ddd", flex: 0.3 }, // further reduced width for serial no column
  sectionRight: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "4px",
  },
  companyLogo: {
    width: 100,
    height: 30,
    marginBottom: 2,
  },
});

type ExportedProduct = Pick<
  AdminSingleProductType,
  | "id"
  | "name"
  | "brand"
  | "productCategory"
  | "buyingPrice"
  | "price"
  | "discountPrice"
>;

// PDF Document component
const ProductListPdfDocument = ({
  products,
  category,
  brand,
}: {
  products: ExportedProduct[];
  category?: string;
  brand?: string;
}) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.sectionRight}>
        <Image
          src={logo}
          style={styles.companyLogo}
        />
      </View>
      <Text style={{ ...styles.title, textAlign: "center" }}>Product List</Text>
      {(category || brand) && (
        <View style={styles.filters}>
          {category && <Text>Category: {category}</Text>}
          {brand && <Text>Brand: {brand}</Text>}
        </View>
      )}
      <View style={styles.table}>
        {/* Table Header */}
        <View style={styles.tableRow}>
          <Text style={[styles.tableCellSerial, styles.tableHeader]}>#</Text>
          <Text style={[styles.tableCell, styles.tableHeader]}>ID</Text>
          <Text style={[styles.tableCellName, styles.tableHeader]}>Name</Text>
          <Text style={[styles.tableCell, styles.tableHeader]}>Brand</Text>
          <Text style={[styles.tableCell, styles.tableHeader]}>Category</Text>
          <Text style={[styles.tableCellSmall, styles.tableHeader]}>TP</Text>
          <Text style={[styles.tableCellSmall, styles.tableHeader]}>
            Regular
          </Text>
          <Text style={[styles.tableCellSmall, styles.tableHeader]}>
            Discount
          </Text>
        </View>
        {/* Table Rows */}
        {products.map((item, idx) => (
          <View style={styles.tableRow} key={item.id || idx}>
            <Text style={styles.tableCellSerial}>{idx + 1}</Text>
            <Text style={styles.tableCell}>{item.id}</Text>
            <Text style={styles.tableCellName}>{item.name}</Text>
            <Text style={styles.tableCell}>{item.brand}</Text>
            <Text style={styles.tableCell}>{item.productCategory}</Text>
            <Text style={styles.tableCellSmall}>{item.buyingPrice}</Text>
            <Text style={styles.tableCellSmall}>{item.price}</Text>
            <Text style={styles.tableCellSmall}>{item.discountPrice}</Text>
          </View>
        ))}
      </View>
    </Page>
  </Document>
);

const ProductListPdf = ({ totalSize, handleClose }: Props) => {
  const searchParams = new URLSearchParams(useLocation().search);
  const id = searchParams.get("id") ?? "";
  const name = searchParams.get("name") ?? "";
  const brand = searchParams.get("brand") ?? "";
  const category = searchParams.get("category") ?? "";
  const productType = searchParams.get("productType") ?? "";
  const showInHome = searchParams.get("showInHome") ?? "";
  const stock = searchParams.get("stock") ?? "";
  const page = searchParams.get("page") ?? 1;

  const { api, getKey } = getAdminProductListForExportApi({
    id: id ? id : "",
    name: name ? name : "",
    productCategory: category ? category : "",
    productType: productType ? productType : "",
    brand: brand ? brand : "",
    showInHome: showInHome ? showInHome : "",
    size: totalSize ?? 20,
    page: page ? Number(page) : 1,
    stock: stock ? stock : "",
  });
  const { data: products, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const productRows = products?.results ?? [];

  const document = (
    <ProductListPdfDocument
      products={productRows}
      category={category}
      brand={brand}
    />
  );

  return (
    <Dialog
      open
      flush
      onClose={handleClose}
      size="xl"
      title="Product list PDF"
      description="The products that match the current filters."
      footer={
        productRows.length ? (
          <PDFDownloadLink
            document={document}
            fileName="product-list.pdf"
            className={buttonClass("primary")}
          >
            {({ loading }) => (loading ? "Preparing PDF" : "Download PDF")}
          </PDFDownloadLink>
        ) : undefined
      }
    >
      {isLoading ? (
        <TableSkeleton rows={8} />
      ) : isError ? (
        <ErrorState
          message="The products could not be loaded."
          onRetry={() => refetch()}
        />
      ) : productRows.length ? (
        <div className="h-[65dvh]">
          <PDFViewer width="100%" height="100%">
            {document}
          </PDFViewer>
        </div>
      ) : (
        <EmptyState title="No products found" />
      )}
    </Dialog>
  );
};

export default ProductListPdf;
