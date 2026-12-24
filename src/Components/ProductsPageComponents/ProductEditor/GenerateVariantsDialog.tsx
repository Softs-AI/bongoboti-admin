import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import { Button, FormDialog, SelectField, TextField } from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { adminGenerateVariantsApi } from "@/services/adminProductsServices";
import axios, { isAxiosError } from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiX } from "react-icons/fi";
import { PRODUCT_IMAGE_CLASS } from "./productImage";
import { useAttributes } from "./useAttributes";
import { useProductImageCrop } from "./useProductImageCrop";

interface Row {
  valueId: string;
  availableQuantity: string;
  /** Storage key of the uploaded photo; empty keeps the original's photos. */
  imageUrl: string;
  isUploading?: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  /** Public id of the saved product, e.g. BB-P0042. */
  productId: string;
  productName: string;
  /** The values the product has, as it is saved today. */
  optionIds: string[];
  /** Called once variants were created, so the editor can reload. */
  onGenerated: () => void;
}

const GenerateVariantsDialog = ({
  open,
  onClose,
  productId,
  productName,
  optionIds,
  onGenerated,
}: Props) => {
  const { attributes, create } = useAttributes();
  const [pickedAttribute, setAttributeId] = useState("");
  const [pickedBase, setBaseValueId] = useState<string>();
  const [rows, setRows] = useState<Row[]>([]);
  const [newAttribute, setNewAttribute] = useState("");
  const [custom, setCustom] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { cropFiles, cropDialog } = useProductImageCrop();

  const attribute = attributes.find((a) => a._id === pickedAttribute);
  const values = attribute?.values ?? [];
  const nameOf = (id: string) => values.find((v) => v._id === id)?.name ?? "";
  const baseValueId =
    pickedBase ?? values.find((v) => optionIds.includes(v._id))?._id ?? "";

  const patchRow = (valueId: string, patch: Partial<Row>) =>
    setRows((current) =>
      current.map((row) => (row.valueId === valueId ? { ...row, ...patch } : row)),
    );

  /** Uploads the picked photo; null means it was deleted. */
  const changeImage = async (valueId: string, file: File | null) => {
    if (!file) {
      patchRow(valueId, { imageUrl: "" });
      return;
    }
    patchRow(valueId, { isUploading: true });
    try {
      const { data } = await axios.post(`${BASE_URL_ADMIN}/aws/upload-one`, {
        filename: file.name,
        extension: "png",
        contentType: file.type,
      });
      await fetch(data.signed_url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      patchRow(valueId, { imageUrl: data.key, isUploading: false });
    } catch {
      toast.error(`The ${nameOf(valueId)} photo could not be uploaded`);
      patchRow(valueId, { isUploading: false });
    }
  };

  const isUploading = rows.some((row) => row.isUploading);
  const has = (valueId: string) => rows.some((row) => row.valueId === valueId);

  const toggle = (valueId: string) =>
    setRows((current) =>
      current.some((row) => row.valueId === valueId)
        ? current.filter((row) => row.valueId !== valueId)
        : [...current, { valueId, availableQuantity: "0", imageUrl: "" }],
    );

  const pickAttribute = (id: string) => {
    setAttributeId(id);
    setBaseValueId(undefined);
    setRows([]);
  };

  const addAttribute = async () => {
    const result = await create(newAttribute.trim());
    if (!result) return;
    setNewAttribute("");
    pickAttribute(result.attribute._id);
  };

  const addValue = async () => {
    if (!attribute || !custom.trim()) return;
    const result = await create(attribute.name, custom.trim());
    if (!result?.valueId) return;
    setCustom("");
    if (result.valueId !== baseValueId && !has(result.valueId)) toggle(result.valueId);
  };

  const submit = async () => {
    setIsSaving(true);
    try {
      const response = await adminGenerateVariantsApi(productId).api({
        attributeId: pickedAttribute,
        baseValueId: baseValueId || undefined,
        variants: rows.map((row) => ({
          valueId: row.valueId,
          availableQuantity: Number(row.availableQuantity) || 0,
          imageUrl: row.imageUrl || undefined,
        })),
      });
      const { created, skipped } = response.result;
      toast.success(
        `${created.length} variant${created.length === 1 ? "" : "s"} created` +
          (skipped.length ? `, ${skipped.join(", ")} already existed` : ""),
      );
      onGenerated();
      onClose();
    } catch (error) {
      toast.error(
        (isAxiosError(error) && error.response?.data?.message) ||
          "The variants could not be created",
      );
      // A partial run may still have created some; refresh so they show.
      onGenerated();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      size="md"
      dismissible={false}
      title="Generate variants"
      description={`Makes a copy of “${productName}” for each value and links them, so the product page shows one picker.`}
      submitLabel={
        rows.length > 1 ? `Create ${rows.length} variants` : "Create variant"
      }
      submitDisabled={!rows.length || isUploading}
      saving={isSaving}
      onSubmit={submit}
    >
      <div className="flex flex-col gap-5">
        <SelectField
          label="What differs between them"
          value={pickedAttribute}
          onChange={(event) => pickAttribute(event.target.value)}
          options={attributes.map((a) => ({ value: a._id, label: a.name }))}
          placeholder="Choose an attribute"
        />
        <div className="flex items-end gap-2">
          <TextField
            className="flex-1"
            label="Or a new attribute"
            value={newAttribute}
            placeholder="Its name"
            onChange={(event) => setNewAttribute(event.target.value)}
          />
          <Button type="button" onClick={addAttribute} disabled={!newAttribute.trim()}>
            <FiPlus aria-hidden />
            Add
          </Button>
        </div>

        {attribute ? (
          <>
            <SelectField
              label={`This product's own ${attribute.name.toLowerCase()}`}
              value={baseValueId}
              onChange={(event) => {
                setBaseValueId(event.target.value);
                setRows((current) =>
                  current.filter((row) => row.valueId !== event.target.value),
                );
              }}
              options={values.map((v) => ({ value: v._id, label: v.name }))}
              placeholder="Choose its value"
              helper="Shown on this product's button in the picker."
            />

            <div>
              <p className="mb-2 text-sm font-medium text-gray-900">Other values</p>
              <div className="flex flex-wrap gap-2">
                {values
                  .filter((v) => v._id !== baseValueId)
                  .map((v) => (
                    <button
                      key={v._id}
                      type="button"
                      aria-pressed={has(v._id)}
                      onClick={() => toggle(v._id)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                        has(v._id)
                          ? "border-gray-900 bg-gray-900 text-white"
                          : "border-gray-300 bg-white text-gray-700 hover:border-gray-500"
                      }`}
                    >
                      {v.name}
                    </button>
                  ))}
              </div>
              <div className="mt-3 flex items-end gap-2">
                <TextField
                  className="flex-1"
                  label="Another value"
                  value={custom}
                  onChange={(event) => setCustom(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter") return;
                    event.preventDefault();
                    addValue();
                  }}
                />
                <Button type="button" onClick={addValue} disabled={!custom.trim()}>
                  <FiPlus aria-hidden />
                  Add
                </Button>
              </div>
            </div>
          </>
        ) : null}

        {rows.length ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-gray-900">
              Photo and stock for each value
            </p>
            {rows.map((row) => (
              <div
                key={row.valueId}
                className="flex items-start gap-3 rounded-lg border border-gray-200 p-3"
              >
                <AdminImageSelector
                  label=""
                  className="w-16 shrink-0"
                  previewClass={PRODUCT_IMAGE_CLASS}
                  newImage={row.imageUrl}
                  loading={row.isUploading}
                  setNewImage={(file: File | null) => changeImage(row.valueId, file)}
                  prepare={async (file) => (await cropFiles([file]))[0]}
                />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className="truncate text-sm font-medium text-gray-900">
                    {productName} - {nameOf(row.valueId)}
                  </span>
                  <label className="flex items-center gap-2 text-xs text-gray-600">
                    Stock
                    <input
                      type="number"
                      min={0}
                      aria-label={`${nameOf(row.valueId)} stock`}
                      value={row.availableQuantity}
                      onChange={(event) =>
                        patchRow(row.valueId, {
                          availableQuantity: event.target.value,
                        })
                      }
                      className="h-9 w-24 rounded-md border border-gray-300 px-2 text-sm"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${nameOf(row.valueId)}`}
                  onClick={() => toggle(row.valueId)}
                  className="text-gray-500 hover:text-gray-900"
                >
                  <FiX aria-hidden />
                </button>
              </div>
            ))}
            <p className="text-xs text-gray-500">
              Each copy keeps this product&apos;s price and descriptions. A value
              without a photo here keeps this product&apos;s photos. A value with
              0 stock is saved as not taking orders.
            </p>
          </div>
        ) : null}
      </div>
      {cropDialog}
    </FormDialog>
  );
};

export default GenerateVariantsDialog;
