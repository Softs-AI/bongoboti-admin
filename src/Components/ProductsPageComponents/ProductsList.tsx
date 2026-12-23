import { deleteModal } from "@/Components/utils/commonModal";
import {
  productTypeList,
  stockFilterList,
  trueFalseList,
} from "@/Components/utils/filterOptionData";
import { ROUTES } from "@/Routes";
import {
  getAdminBrandsListApi,
  getAdminCategoryListApi,
} from "@/services/adminBannerBrandAndXategoryServices";
import {
  adminDeleteProductApi,
  getAdminProductListApi,
  getAdminProductOverviewApi,
} from "@/services/adminProductsServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiPackage } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import Modal from "../ReusableComponents/Modal/Modal";
import {
  AdminListFooter,
  adminListPageClass,
  adminTableWrapClass,
} from "../ReusableComponents/AdminTable/AdminTable";
import { Button, EmptyState, ErrorState, TableSkeleton } from "../ui";
import ProductListPdf from "./ProductListPdf";
import ProductsFilterBar from "./ProductsFilterBar";
import ProductsTable from "./ProductsTable";

const toSelectOptions = (list: { value: any; label: any }[] = []) =>
  list.map((o) => ({ value: String(o.value), label: String(o.label) }));

const ProductsList = () => {
  const navigate = useNavigate();
  const [isDownloadPdfModalOpen, setIsDownloadPdfModalOpen] =
    useState<boolean>(false);

  const searchParams = new URLSearchParams(useLocation().search);
  const id = searchParams.get("id") ?? "";
  const name = searchParams.get("name") ?? "";
  const brand = searchParams.get("brand") ?? "";
  const category = searchParams.get("category") ?? "";
  const productType = searchParams.get("productType") ?? "";
  const showInHome = searchParams.get("showInHome") ?? "";
  const stock = searchParams.get("stock") ?? "";
  const page = searchParams.get("page") ?? 1;

  const { api: getBrandsApi, getKey: getBrandsKey } = getAdminBrandsListApi();
  const { data: brands } = useQuery(getBrandsKey(), getBrandsApi, {
    refetchOnWindowFocus: false,
  });

  const { api: getCategoriesApi, getKey: getCategoriesKey } =
    getAdminCategoryListApi({
      categoryType: "product",
    });
  const { data: categories } = useQuery(getCategoriesKey(), getCategoriesApi, {
    refetchOnWindowFocus: false,
  });

  const { api, getKey } = getAdminProductListApi({
    id: id ? id : "",
    name: name ? name : "",
    productCategory: category ? category : "",
    productType: productType ? productType : "",
    brand: brand ? brand : "",
    showInHome: showInHome ? showInHome : "",
    size: 40,
    page: page ? Number(page) : 1,
    stock: stock ? stock : "",
  });
  const {
    data: products,
    isLoading,
    isError,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const overviewQuery = getAdminProductOverviewApi({
    id,
    name,
    productCategory: category,
    productType,
    showInHome,
    brand,
  });
  const { data: overviewData, refetch: refetchOverview } = useQuery(
    overviewQuery.getKey(),
    overviewQuery.api,
    { refetchOnWindowFocus: false, keepPreviousData: true }
  );

  const { api: DeleteProductApi } = adminDeleteProductApi();

  const { mutateAsync: removeProductFromListMutateAsync } = useMutation(
    DeleteProductApi,
    {
      onSuccess: () => {
        refetch();
        refetchOverview();
      },
    }
  );
  const handleDeleteProduct = (id: string) => {
    deleteModal("Products", () =>
      toast.promise(
        removeProductFromListMutateAsync(id),
        {
          success: "Product removed  Successful",
          error: "Error removing Product ",
          loading: "Removing Product ",
        },
        {
          id: "remove-from-products",
        }
      )
    );
  };

  const handleFilter = (value: string, type: string) => {
    navigate(
      ROUTES.PRODUCTS.FILTER({
        id: type === "id" ? value : id,
        name: type === "name" ? value : name,
        brand: type === "brand" ? value : brand,
        productType: type === "productType" ? value : productType,
        category: type === "category" ? value : category,
        showInHome: type === "showInHome" ? value : showInHome,
        stock: type === "stock" ? value : stock,
        page: type === "page" ? Number(value) : 1,
      })
    );
  };

  const handleClearFilters = () => {
    navigate(
      ROUTES.PRODUCTS.FILTER({
        id: "",
        name: "",
        brand: "",
        productType: "",
        category: "",
        showInHome: "",
        stock: "",
        page: 1,
      }),
    );
  };

  const hasFilters = Boolean(
    id || name || brand || productType || category || showInHome || stock,
  );

  return (
    <div className={`${adminListPageClass} max-lg:h-auto`}>
      <ProductsFilterBar
        totalCount={products?.totalCount}
        values={{ id, name, brand, productType, category, showInHome, stock }}
        brandOptions={
          brands?.results?.map((single) => ({
            label: single.name,
            value: single.slug,
          })) ?? []
        }
        typeOptions={toSelectOptions(productTypeList)}
        categoryOptions={
          categories?.results?.map((single) => ({
            label: single.name,
            value: single.slug,
          })) ?? []
        }
        showInHomeOptions={toSelectOptions(trueFalseList)}
        stockOptions={toSelectOptions(stockFilterList)}
        overview={overviewData?.result}
        onChange={(key, value) => handleFilter(value, key)}
        onClear={handleClearFilters}
        onDownloadPdf={() => setIsDownloadPdfModalOpen(true)}
      />
      <div className={`@container ${adminTableWrapClass}`}>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState
            message="Products could not be loaded."
            onRetry={() => refetch()}
          />
        ) : products?.results?.length ? (
          <ProductsTable
            products={products?.results}
            handleDeleteFromCart={handleDeleteProduct}
            pageNo={Number(page)}
          />
        ) : (
          <EmptyState
            icon={<FiPackage />}
            title={hasFilters ? "No matching products" : "No products yet"}
            message={
              hasFilters
                ? "Try fewer or different filters."
                : "Products you add appear here."
            }
            action={
              hasFilters ? (
                <Button onClick={handleClearFilters}>Clear filters</Button>
              ) : undefined
            }
          />
        )}
      </div>
      <AdminListFooter
        totalCount={products?.totalCount ?? 0}
        page={Number(page)}
        pageSize={40}
        totalPages={products?.totalPage ? products?.totalPage : 1}
        onPageChange={(value: number) => handleFilter(value.toString(), "page")}
        emptyLabel="No products"
      />
      <Modal
        showModal={isDownloadPdfModalOpen}
        setShowModal={setIsDownloadPdfModalOpen}
      >
        <ProductListPdf
          totalSize={products?.totalCount}
          handleClose={() => setIsDownloadPdfModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default ProductsList;
