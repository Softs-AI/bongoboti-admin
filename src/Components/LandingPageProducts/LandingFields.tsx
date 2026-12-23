import {
  Button,
  Combobox,
  Field,
  FileField,
  formatTaka,
  IconButton,
  SelectField,
  TextAreaField,
  TextField,
  Thumb,
} from "@/Components/ui";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { LANDING_ICON_OPTIONS } from "@/utils/landingIconOptions";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiTrash2, FiX } from "react-icons/fi";
import { imageSrc, PickedProduct, uploadImage } from "./landingContent";

/** Image that is uploaded as soon as it is picked; the value is its key. */
export const ImageField = ({
  label,
  value,
  onChange,
  helper,
  previewClass = "h-40",
  className,
}: {
  label: string;
  value: string;
  onChange: (key: string) => void;
  helper?: string;
  /** Shape of the box. */
  previewClass?: string;
  className?: string;
}) => {
  const [isUploading, setIsUploading] = useState(false);
  return (
    <FileField
      label={label}
      helper={helper}
      value={imageSrc(value) || null}
      loading={isUploading}
      previewClass={previewClass}
      className={className}
      onChange={async (file) => {
        if (!file) {
          onChange("");
          return;
        }
        setIsUploading(true);
        try {
          onChange(await uploadImage(file));
          toast.success("Image uploaded");
        } catch {
          toast.error("Upload failed");
        } finally {
          setIsUploading(false);
        }
      }}
    />
  );
};

type FieldSpec<T> = {
  key: keyof T & string;
  label: string;
  kind?: "text" | "textarea" | "icon" | "rating";
  placeholder?: string;
};

const RATING_OPTIONS = [5, 4, 3, 2, 1].map((stars) => ({
  value: String(stars),
  label: "★".repeat(stars),
}));

/** Short fields share one row; a text area takes its own. */
const spanOf = (kind: string | undefined, shortFields: number) => {
  if (kind === "textarea" || shortFields === 1) return "md:col-span-12";
  if (shortFields > 2) return "md:col-span-4";
  return kind === "icon" ? "md:col-span-3" : "md:col-span-9";
};

/** Edits an array of small objects: add, remove, edit each field. */
export const ItemsEditor = <T extends object>({
  title,
  items,
  onChange,
  fields,
  newItem,
  addLabel,
  max,
}: {
  title: string;
  items: T[];
  onChange: (items: T[]) => void;
  fields: FieldSpec<T>[];
  newItem: () => T;
  addLabel: string;
  max?: number;
}) => {
  const update = (index: number, key: keyof T, value: unknown) =>
    onChange(
      items.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );
  // A list of single lines is already named by its heading.
  const isSingle = fields.length === 1;
  const shortFields = fields.filter(({ kind }) => kind !== "textarea").length;

  return (
    <Field label={title} group>
      {items.length ? (
        <ol className="m-0 list-none divide-y divide-line overflow-hidden rounded-lg border border-line p-0">
          {items.map((item, index) => (
            <li key={index} className="m-0 flex items-start gap-3 p-3 sm:p-4">
              <span className={`flex size-6 shrink-0 items-center justify-center rounded-md bg-gray-100 text-xs font-medium text-gray-600 tabular-nums ${isSingle ? "mt-1.5" : ""}`}>
                {index + 1}
              </span>
              <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 md:grid-cols-12">
                {fields.map(({ key, label, kind, placeholder }) => {
                  const value = item[key as keyof T] as
                    | string
                    | number
                    | undefined;
                  const shared = {
                    label: isSingle ? undefined : label,
                    "aria-label": isSingle
                      ? `${title}, item ${index + 1}`
                      : undefined,
                    className: spanOf(kind, shortFields),
                    placeholder: placeholder ?? (isSingle ? label : undefined),
                  };
                  if (kind === "icon")
                    return (
                      <SelectField
                        key={key}
                        {...shared}
                        value={String(value || "check")}
                        options={LANDING_ICON_OPTIONS}
                        onChange={(e) => update(index, key, e.target.value)}
                      />
                    );
                  if (kind === "rating")
                    return (
                      <SelectField
                        key={key}
                        {...shared}
                        value={String(value || 5)}
                        options={RATING_OPTIONS}
                        onChange={(e) =>
                          update(index, key, Number(e.target.value))
                        }
                      />
                    );
                  if (kind === "textarea")
                    return (
                      <TextAreaField
                        key={key}
                        {...shared}
                        rows={2}
                        value={value ?? ""}
                        onChange={(e) => update(index, key, e.target.value)}
                      />
                    );
                  return (
                    <TextField
                      key={key}
                      {...shared}
                      value={value ?? ""}
                      onChange={(e) => update(index, key, e.target.value)}
                    />
                  );
                })}
              </div>
              <IconButton
                label={`Remove item ${index + 1}`}
                tone="danger"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                <FiTrash2 aria-hidden className="size-4" />
              </IconButton>
            </li>
          ))}
        </ol>
      ) : (
        <p className="rounded-lg border border-dashed border-line px-4 py-5 text-center text-ui text-gray-500">
          None added yet
        </p>
      )}
      {!max || items.length < max ? (
        <Button
          size="sm"
          className="mt-3"
          icon={<FiPlus />}
          onClick={() => onChange([...items, newItem()])}
        >
          {addLabel}
        </Button>
      ) : null}
    </Field>
  );
};

/** Search the catalogue by name or SKU and pick a product. */
export const ProductSearch = ({
  label,
  placeholder,
  required,
  onPick,
}: {
  label: string;
  placeholder: string;
  required?: boolean;
  onPick: (product: AdminSingleProductType) => void;
}) => {
  const [query, setQuery] = useState("");
  const isLongEnough = query.length >= 2;
  const isCode = /^gmk-|^\d+$/i.test(query);
  const { api, getKey } = getAdminProductListApi({
    name: isCode ? "" : query,
    id: isCode ? query : "",
    size: 8,
    page: 1,
  } as Parameters<typeof getAdminProductListApi>[0]);
  const { data, isFetching } = useQuery(getKey(), api, {
    enabled: isLongEnough,
    refetchOnWindowFocus: false,
  });
  const results = isLongEnough ? (data?.results ?? []) : [];

  return (
    <Combobox
      label={label}
      required={required}
      placeholder={placeholder}
      value=""
      options={results.map((product) => ({
        value: product._id,
        label: product.name,
        description: `${product.id}, ${formatTaka(
          Number(product.discountPrice || product.price),
          2,
        )}${product.isAvailable === false ? ", out of stock" : ""}`,
      }))}
      onSearch={(term) => setQuery(term.trim())}
      loading={isFetching}
      emptyText={
        isLongEnough ? "No products found" : "Type at least 2 characters"
      }
      onChange={(id) => {
        const picked = results.find((product) => product._id === id);
        if (picked) onPick(picked);
      }}
    />
  );
};

export const ProductRow = ({
  product,
  onRemove,
}: {
  product: PickedProduct;
  onRemove?: () => void;
}) => (
  <div className="flex items-center gap-3">
    <Thumb src={product.mainImageUrl} className="size-10" />
    <div className="min-w-0 flex-1">
      <p
        title={product.name}
        className="truncate text-ui font-medium text-gray-900"
      >
        {product.name}
      </p>
      <p className="text-xs text-gray-500">
        {product.id}, {formatTaka(product.discountPrice || product.price, 2)}
        {product.isAvailable === false ? (
          <span className="text-red-700">, out of stock</span>
        ) : null}
      </p>
      {product.variantCount ? (
        <p className="text-xs text-gray-500">
          {product.variantCount} other variant
          {product.variantCount === 1 ? "" : "s"} will be selectable
        </p>
      ) : null}
    </div>
    {onRemove ? (
      <IconButton label={`Remove ${product.name}`} onClick={onRemove}>
        <FiX aria-hidden className="size-4" />
      </IconButton>
    ) : null}
  </div>
);
