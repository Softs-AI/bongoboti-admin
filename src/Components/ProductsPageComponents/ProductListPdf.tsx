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

import logo from "@/images/bongoboti_logo.png";
interface Props {
  totalSize?: number;
  handleClose?: () => void;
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

// PDF Document component
const ProductListPdfDocument = ({
  products,
  category,
  brand,
}: {
  products: any[];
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
        {products.map((item: any, idx: number) => (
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

const ProductListPdf = ({ totalSize }: Props) => {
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
  const { data: products, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const productRows = products?.results ?? [];

  return (
    <div className="w-[80vw] rounded bg-white p-6 shadow-lg">
      <div className="clear-left mb-4 flex gap-4">
        <PDFDownloadLink
          document={
            <ProductListPdfDocument
              products={productRows}
              category={category}
              brand={brand}
            />
          }
          fileName="product-list.pdf"
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          {({ loading }) => (loading ? "Preparing PDF..." : "Download PDF")}
        </PDFDownloadLink>
      </div>
      {isLoading && <div>Loading...</div>}
      {!isLoading && !productRows.length && <div>No products found.</div>}
      {!isLoading && productRows.length > 0 && (
        <div style={{ height: 600 }}>
          <PDFViewer width="100%" height="100%">
            <ProductListPdfDocument
              products={productRows}
              category={category}
              brand={brand}
            />
          </PDFViewer>
        </div>
      )}
    </div>
  );
};

export default ProductListPdf;
