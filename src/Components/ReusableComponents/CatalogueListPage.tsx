import {
  Button,
  CellMain,
  Column,
  DataTable,
  EmptyState,
  FilterBar,
  PageHeader,
} from "@/Components/ui";
import { ReactNode, useState } from "react";
import { FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";
import { deleteModal } from "../utils/commonModal";
import ImageViewer from "./ImageViewer/ImageViewer";
import RowActionMenu from "./RowActionMenu/RowActionMenu";
import { RecordDialogProps, useRecordDialog } from "./useRecordDialog";

interface Props<T> {
  title: string;
  /** "brand" and "brands", for buttons, messages and the search box. */
  singular: string;
  plural: string;
  rows?: T[];
  rowKey: (row: T) => string | number;
  loading: boolean;
  isError: boolean;
  refetch: () => void;
  nameOf: (row: T) => string;
  /** Quiet line under the name, e.g. the slug. */
  metaOf?: (row: T) => ReactNode;
  /** Adds a thumbnail that opens the picture. */
  imageOf?: (row: T) => string | undefined;
  nameHeader?: string;
  /** Columns after the name. */
  columns: Column<T>[];
  /** Text a row is searched by. */
  searchText: (row: T) => string;
  minWidth?: number;
  emptyMessage: string;
  onDelete: (row: T) => void;
  /** The add/edit dialog. */
  form: (props: RecordDialogProps<T>) => ReactNode;
}

/**
 * List page for the small catalogue records (brands, attributes, coupons…): they
 * all load at once, are searched in the browser and edited in a dialog.
 */
const CatalogueListPage = <T,>({
  title,
  singular,
  plural,
  rows = [],
  rowKey,
  loading,
  isError,
  refetch,
  nameOf,
  metaOf,
  imageOf,
  nameHeader = "Name",
  columns,
  searchText,
  minWidth = 640,
  emptyMessage,
  onDelete,
  form,
}: Props<T>) => {
  const [search, setSearch] = useState("");
  const dialog = useRecordDialog<T>();

  const term = search.trim().toLowerCase();
  const visible = term
    ? rows.filter((row) => searchText(row).toLowerCase().includes(term))
    : rows;

  const allColumns: Column<T>[] = [
    {
      key: "name",
      header: nameHeader,
      sortable: true,
      sortValue: (row) => nameOf(row) ?? "",
      cell: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          {imageOf ? (
            <ImageViewer
              imageUrl={imageOf(row)}
              alt={nameOf(row)}
              size="size-9"
            />
          ) : null}
          <CellMain
            title={nameOf(row)}
            meta={metaOf?.(row)}
            onClick={() => dialog.openEdit(row)}
          />
        </div>
      ),
    },
    ...columns,
    {
      key: "actions",
      header: "",
      align: "right",
      sticky: "right",
      width: 56,
      cell: (row) => (
        <RowActionMenu
          label={`Actions for ${nameOf(row)}`}
          groups={[
            [
              {
                key: "edit",
                label: `Edit ${singular}`,
                icon: <FiEdit2 />,
                onClick: () => dialog.openEdit(row),
              },
            ],
            [
              {
                key: "delete",
                label: `Delete ${singular}`,
                icon: <FiTrash2 />,
                danger: true,
                onClick: () => deleteModal(singular, () => onDelete(row)),
              },
            ],
          ]}
        />
      ),
    },
  ];

  const isReady = !loading && !isError;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader
        title={title}
        count={
          !isReady
            ? undefined
            : term
              ? `${visible.length} of ${rows.length}`
              : rows.length
        }
        actions={
          <Button variant="primary" icon={<FiPlus />} onClick={dialog.openNew}>
            Add {singular}
          </Button>
        }
      />
      <FilterBar
        search={{
          live: true,
          value: search,
          onSubmit: setSearch,
          placeholder: `Search ${plural}`,
        }}
      />
      <DataTable
        fill
        label={title}
        rows={visible}
        rowKey={rowKey}
        columns={allColumns}
        minWidth={minWidth}
        loading={loading}
        error={isError ? `The ${plural} could not be loaded.` : undefined}
        onRetry={refetch}
        empty={
          term ? (
            <EmptyState
              title={`No ${plural} match “${search.trim()}”`}
              message="Check the spelling or try fewer words."
              action={
                <Button size="sm" onClick={() => setSearch("")}>
                  Clear search
                </Button>
              }
            />
          ) : (
            <EmptyState
              title={`No ${plural} yet`}
              message={emptyMessage}
              action={
                <Button size="sm" onClick={dialog.openNew}>
                  Add {singular}
                </Button>
              }
            />
          )
        }
      />
      {dialog.wasOpened ? (
        <div key={dialog.key} className="contents">
          {form({
            open: dialog.open,
            type: dialog.type,
            record: dialog.record,
            onClose: dialog.close,
            onSaved: refetch,
          })}
        </div>
      ) : null}
    </div>
  );
};

export default CatalogueListPage;
