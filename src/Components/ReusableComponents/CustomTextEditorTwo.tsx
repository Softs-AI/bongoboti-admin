import { Field } from "@/Components/ui";
import { FormikProps } from "formik";
import JoditEditor from "jodit-react";
import { useEffect, useMemo, useRef } from "react";
import * as Yup from "yup";

interface Props {
  value: string;
  placeholder?: string;
  label: string;
  /** Kept for existing callers; the editor grows with its content. */
  height?: number;
  handleChange: (value: string) => void;
  isRequired?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- any form can hold the editor
  formik?: FormikProps<any>;
  name?: string;
}

/** Whether the Yup schema behind a formik form requires the field. */
const isFieldRequired = (formik: Props["formik"], name?: string) => {
  if (!formik || !name) return false;
  try {
    const { validationSchema } = formik as unknown as {
      validationSchema?: Yup.ObjectSchema<Yup.AnyObject>;
    };
    const field = validationSchema?.fields[name];
    if (!field) return false;
    const { tests, _exclusive, spec } = field as unknown as {
      tests?: { name?: string; OPTIONS?: { name?: string } }[];
      _exclusive?: { required?: boolean };
      spec?: { presence?: string };
    };
    return Boolean(
      _exclusive?.required ||
        spec?.presence === "required" ||
        tests?.some((test) => (test?.OPTIONS?.name || test?.name) === "required"),
    );
  } catch {
    return false;
  }
};

/** Jodit names the wrapper of a tool, not the button a screen reader lands on. */
const nameToolbarButtons = (root: HTMLElement) =>
  root
    .querySelectorAll<HTMLButtonElement>(
      "[aria-label] > button:not([aria-label])",
    )
    .forEach((button) =>
      button.setAttribute(
        "aria-label",
        button.parentElement?.getAttribute("aria-label") ?? "",
      ),
    );

/** Rich text editor under the same label and border as the other fields. */
const CustomTextEditorTwo = ({
  placeholder,
  value,
  handleChange,
  label,
  isRequired,
  formik,
  name,
}: Props) => {
  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: placeholder || "Start typing…",
      hidePoweredByJodit: true,
      showXPathInStatusbar: false,
      tabIndex: 0,
    }),
    [placeholder],
  );

  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    nameToolbarButtons(root);
    // The toolbar is rebuilt when its width changes.
    const observer = new MutationObserver(() => nameToolbarButtons(root));
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return (
    <Field
      group
      label={label || undefined}
      required={isRequired ?? isFieldRequired(formik, name)}
    >
      <div
        ref={rootRef}
        // Jodit doesn't notice text that is set from outside.
        className={value ? "[&_.jodit-placeholder]:hidden!" : ""}
      >
        <JoditEditor
          value={value}
          config={config}
          // Its place in the page; a positive one breaks the focus trap of dialogs.
          tabIndex={0}
          onBlur={handleChange}
          onChange={handleChange}
        />
      </div>
    </Field>
  );
};

export default CustomTextEditorTwo;
