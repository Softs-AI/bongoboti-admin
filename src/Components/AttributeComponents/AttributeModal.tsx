import {
  Button,
  Checkbox,
  FormDialog,
  FormGrid,
  FormSection,
  TextField,
} from "@/Components/ui";
import {
  Attribute,
  ATTRIBUTES_URL,
  AttributeValue,
  deleteAttributeRecord,
  errorMessage,
} from "@/services/attributeServices";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";
import { RecordDialogProps } from "../ReusableComponents/useRecordDialog";
import AttributeValueModal from "./AttributeValueModal";

const FLAGS = [
  ["showInFilters", "Show in filters", "Shoppers can filter the product list by it."],
  ["showInMenu", "Show in the menu", "Its values appear in the shop's top menu."],
  ["showOnHome", "Show on the home page", "Adds a section with its values."],
] as const;

const AttributeModal = ({
  open,
  onClose,
  onSaved,
  type,
  record,
}: RecordDialogProps<Attribute>) => {
  const isEdit = type === "edit";
  const [form, setForm] = useState({
    name: isEdit ? (record?.name ?? "") : "",
    sortOrder: String(isEdit ? (record?.sortOrder ?? 0) : 0),
    showInFilters: isEdit ? Boolean(record?.showInFilters) : true,
    showInMenu: isEdit ? Boolean(record?.showInMenu) : false,
    showOnHome: isEdit ? Boolean(record?.showOnHome) : false,
  });
  const [values, setValues] = useState<AttributeValue[]>(
    isEdit ? (record?.values ?? []) : [],
  );
  const [editing, setEditing] = useState<{ value?: AttributeValue }>();
  const [isSaving, setIsSaving] = useState(false);

  /** After a value changes: reload this attribute's values and the list. */
  const reload = async () => {
    const { data } = await axios.get<{ results: Attribute[] }>(ATTRIBUTES_URL);
    setValues(data.results.find((a) => a._id === record?._id)?.values ?? []);
    onSaved();
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    const body = { ...form, sortOrder: Number(form.sortOrder) || 0 };
    try {
      if (isEdit) await axios.patch(`${ATTRIBUTES_URL}/${record?._id}`, body);
      else await axios.post(ATTRIBUTES_URL, body);
      toast.success("Attribute saved");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(errorMessage(error, "Failed to save the attribute"));
    } finally {
      setIsSaving(false);
    }
  };

  const removeValue = async (value: AttributeValue) => {
    try {
      const url = `${ATTRIBUTES_URL}/${record?._id}/values/${value._id}`;
      if (await deleteAttributeRecord(url, value.name)) await reload();
    } catch (error) {
      toast.error(errorMessage(error, "Failed to delete the value"));
    }
  };

  return (
    <>
      <FormDialog
        open={open}
        onClose={onClose}
        size="lg"
        title={isEdit ? "Edit attribute" : "Add attribute"}
        submitLabel="Save attribute"
        onSubmit={handleSubmit}
        saving={isSaving}
        submitDisabled={!form.name.trim()}
      >
        <FormSection title="Attribute">
          <FormGrid cols={2}>
            <TextField
              label="Name"
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
            <TextField
              label="Position"
              type="number"
              value={form.sortOrder}
              onChange={(event) => setForm({ ...form, sortOrder: event.target.value })}
            />
          </FormGrid>
          <div className="mt-4 flex flex-col gap-3">
            {FLAGS.map(([key, label, description]) => (
              <Checkbox
                key={key}
                label={label}
                description={description}
                checked={form[key]}
                onChange={(event) => setForm({ ...form, [key]: event.target.checked })}
              />
            ))}
          </div>
        </FormSection>
        {isEdit ? (
          <FormSection title={`Values (${values.length})`}>
            <ul className="m-0 flex list-none flex-col divide-y divide-gray-200 p-0">
              {values.map((value) => (
                <li key={value._id} className="m-0 flex items-center gap-2 py-2">
                  <span className="min-w-0 flex-1 truncate text-sm">{value.name}</span>
                  <Button
                    type="button"
                    size="sm"
                    icon={<FiEdit2 />}
                    onClick={() => setEditing({ value })}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    icon={<FiTrash2 />}
                    onClick={() => removeValue(value)}
                  >
                    Delete
                  </Button>
                </li>
              ))}
            </ul>
            <Button type="button" icon={<FiPlus />} onClick={() => setEditing({})}>
              Add value
            </Button>
          </FormSection>
        ) : (
          <p className="text-sm text-gray-500">Save it first, then add its values.</p>
        )}
      </FormDialog>
      {editing && record ? (
        <AttributeValueModal
          attribute={record}
          value={editing.value}
          onClose={() => setEditing(undefined)}
          onSaved={reload}
        />
      ) : null}
    </>
  );
};

export default AttributeModal;
