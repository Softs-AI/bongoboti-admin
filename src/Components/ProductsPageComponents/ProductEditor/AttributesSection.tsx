import { Button, FormGrid, MultiSelect, TextField } from "@/Components/ui";
import { useRef, useState } from "react";
import { FiPlus } from "react-icons/fi";
import { useAttributes } from "./useAttributes";
import { ProductEditorState } from "./useProductEditor";

/** One picker per attribute; new names and values are saved as they are typed. */
const AttributesSection = ({ editor: { formik } }: { editor: ProductEditorState }) => {
  const { attributes, create } = useAttributes();
  const [newName, setNewName] = useState("");
  const chosen = formik.values.optionIds;
  const setChosen = (ids: string[]) => formik.setFieldValue("optionIds", ids);
  // Creating a value takes a request; picks made meanwhile must survive it.
  const latest = useRef(chosen);
  latest.current = chosen;

  const addAttribute = async () => {
    if (!newName.trim()) return;
    if (await create(newName.trim())) setNewName("");
  };

  return (
    <div className="border-t border-line pt-5">
      <h3 className="text-sm font-medium text-gray-900">Attributes</h3>
      <p className="mb-3 text-xs text-gray-500">
        What sets this product apart. Type a new value to create it here.
      </p>
      <FormGrid cols={3}>
        {attributes.map((attribute) => {
          const own = new Set(attribute.values.map((value) => value._id));
          return (
            <MultiSelect
              key={attribute._id}
              label={attribute.name}
              value={chosen.filter((id) => own.has(id))}
              options={attribute.values.map((value) => ({
                value: value._id,
                label: value.name,
              }))}
              placeholder={`Choose or type a ${attribute.name.toLowerCase()}`}
              onChange={(ids) =>
                setChosen([...chosen.filter((id) => !own.has(id)), ...ids])
              }
              onCreate={async (text) => {
                const result = await create(attribute.name, text);
                const picked = latest.current;
                if (result?.valueId && !picked.includes(result.valueId))
                  setChosen([...picked, result.valueId]);
              }}
            />
          );
        })}
      </FormGrid>
      <div className="mt-3 flex items-end gap-2">
        <TextField
          className="max-w-xs flex-1"
          label="New attribute"
          value={newName}
          placeholder="Its name"
          onChange={(event) => setNewName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            addAttribute();
          }}
        />
        <Button
          type="button"
          icon={<FiPlus />}
          disabled={!newName.trim()}
          onClick={addAttribute}
        >
          Add attribute
        </Button>
      </div>
    </div>
  );
};

export default AttributesSection;
