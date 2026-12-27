import {
  Badge,
  Button,
  CellMain,
  Column,
  DataTable,
  EmptyState,
  FilterBar,
  Segmented,
} from "@/Components/ui";
import { useMediaQuery } from "@/Layouts/useMediaQuery";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { KnowledgeSummary } from "@/Types/messengerTypes";
import { UseQueryResult, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { errorText } from "../Assistant/settings/errorText";

interface Row {
  _id: string;
  name: string;
  mainImageUrl: string;
}

const photoCount = (count: number) => `${count} ${count === 1 ? "photo" : "photos"}`;

/** Every product, with what the AI has been told about it. */
const KnowledgeList = ({
  saved,
  onOpen,
}: {
  saved: UseQueryResult<KnowledgeSummary[]>;
  onOpen: (productId: string) => void;
}) => {
  const [show, setShow] = useState<"all" | "added">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const isPhone = useMediaQuery("(max-width: 39.99rem)");

  const { api, getKey } = getAdminProductListApi({
    name: search, productCategory: "", productType: "", showInHome: "", brand: "", isTopSelling: "",
    isFeatured: "", isCombo: "", isOnSale: "", isAvailable: "", stock: "", size: pageSize, page,
  });
  const products = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    keepPreviousData: true,
    enabled: show === "all",
  });

  const added = (saved.data ?? []).filter(({ product }) => product.name.toLowerCase().includes(search.toLowerCase()));
  const byProduct = new Map((saved.data ?? []).map((summary) => [summary.product._id, summary]));
  const source = show === "all" ? products : saved;
  const rows: Row[] = show === "all" ? (products.data?.results ?? []) : added.map(({ product }) => product);

  const knowledgeOf = (row: Row) => {
    const summary = byProduct.get(row._id);
    if (summary)
      return (
        <Badge tone="success" dot>
          {[summary.text ? "Details" : "", summary.photos ? photoCount(summary.photos) : ""].filter(Boolean).join(", ")}
        </Badge>
      );
    return saved.data ? <span className="text-gray-500">Product page only</span> : null;
  };

  const columns: Column<Row>[] = [
    {
      key: "name",
      header: "Product",
      cell: (row) => (
        <CellMain
          title={row.name}
          image={row.mainImageUrl || null}
          onClick={() => onOpen(row._id)}
          meta={isPhone ? knowledgeOf(row) : undefined}
          className="max-w-44 sm:max-w-md"
        />
      ),
    },
    {
      key: "knowledge",
      header: "AI knows",
      cell: knowledgeOf,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      sticky: "right",
      width: 96,
      cell: (row) => (
        <Button size="sm" aria-label={`${byProduct.has(row._id) ? "Edit" : "Add"} knowledge of ${row.name}`} onClick={() => onOpen(row._id)}>
          {byProduct.has(row._id) ? "Edit" : "Add"}
        </Button>
      ),
    },
  ];

  return (
    <>
      <FilterBar
        search={{
          value: search,
          onSubmit: (value) => {
            setSearch(value);
            setPage(1);
          },
          placeholder: "Product name",
          "aria-label": "Search products",
        }}
      >
        <Segmented
          label="Show products"
          value={show}
          options={[
            { value: "all", label: "All products" },
            { value: "added", label: "With knowledge", count: saved.data?.length },
          ]}
          onChange={setShow}
        />
      </FilterBar>
      <DataTable
        fill
        label="Products"
        rows={rows}
        rowKey={(row) => row._id}
        columns={isPhone ? columns.filter(({ key }) => key !== "knowledge") : columns}
        loading={source.isLoading}
        fetching={source.isFetching}
        error={source.isError ? errorText(source.error) : undefined}
        onRetry={() => void source.refetch()}
        onRowClick={(row) => onOpen(row._id)}
        empty={
          search ? (
            <EmptyState title="No product with this name" message="Try a shorter part of the name." />
          ) : (
            <EmptyState title="No knowledge yet" message="Open All products and add it to the one customers ask about most." />
          )
        }
        pagination={
          show === "all"
            ? {
                page,
                pageSize,
                total: products.data?.totalCount,
                onPageChange: setPage,
                onPageSizeChange: (size) => {
                  setPageSize(size);
                  setPage(1);
                },
              }
            : undefined
        }
      />
    </>
  );
};

export default KnowledgeList;
