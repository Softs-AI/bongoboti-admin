import ProductsListSkeleton from "@/Components/ReusableComponents/Loaders/ProductListSkeleton";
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
import { useLocation, useNavigate } from "react-router-dom";
import Modal from "../ReusableComponents/Modal/Modal";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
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

  return (
    <div>
      <ProductsFilterBar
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
      <div className="h-[72vh] overflow-auto 2xl:h-[74vh]">
        {!isLoading ? (
          <ProductsTable
            products={products?.results}
            handleDeleteFromCart={handleDeleteProduct}
            pageNo={Number(page)}
          />
        ) : (
          <ProductsListSkeleton />
        )}
      </div>
      <div className="grid w-full grid-cols-12 items-center">
        <div className="col-span-5">
          {products?.totalCount ? (
            <span className="text-xs">
              Showing {(Number(page) - 1) * 40 + 1}-
              {Number(page) * 40 < products?.totalCount
                ? Number(page) * 40
                : products?.totalCount}{" "}
              out of {products?.totalCount}
            </span>
          ) : (
            ""
          )}
        </div>
        <div className="col-span-7">
          <CustomPagination
            currentPage={Number(page)}
            totalPages={products?.totalPage ? products?.totalPage : 1}
            handlePageChange={(value: number) =>
              handleFilter(value.toString(), "page")
            }
          />
        </div>
      </div>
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
