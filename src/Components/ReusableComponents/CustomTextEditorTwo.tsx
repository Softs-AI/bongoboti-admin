import JoditEditor from "jodit-react";
import { useMemo, useRef } from "react";
import { FormikProps } from "formik";
import * as Yup from "yup";
import { fieldLabelClass } from "./formFieldStyles";

interface Props {
  value: string;
  placeholder?: string;
  label: string;
  height?: number;
  handleChange: (value: string) => void;
  isRequired?: boolean;
  formik?: FormikProps<any>;
  name?: string;
}

// Helper function to check if a field is required in Yup schema
const isFieldRequired = (
  formik: FormikProps<any> | undefined,
  fieldName: string | undefined
): boolean => {
  if (!formik || !fieldName) return false;

  try {
    // Access validationSchema from formik's internal state
    const schema = (formik as any).validationSchema as
      | Yup.ObjectSchema<any>
      | undefined;
    if (!schema) return false;

    const fieldSchema = schema.fields[fieldName];
    if (!fieldSchema) return false;

    // Check if the field has a required test
    // Yup stores required tests in the tests array
    const tests = (fieldSchema as any).tests || [];
    const hasRequired = tests.some((test: any) => {
      const testName = test?.OPTIONS?.name || test?.name;
      return testName === "required";
    });

    // Also check _exclusive for required
    const exclusive = (fieldSchema as any)._exclusive;
    if (exclusive?.required) return true;

    // Check the spec for required flag
    const spec = (fieldSchema as any).spec;
    if (spec?.presence === "required") return true;

    return hasRequired;
  } catch {
    return false;
  }
};

const CustomTextEditorTwo = ({
  placeholder,
  value,
  handleChange,
  label,
  isRequired,
  formik,
  name,
}: Props) => {
  // Determine if field is required: use isRequired prop if provided, otherwise check formik schema
  const fieldIsRequired =
    isRequired !== undefined ? isRequired : isFieldRequired(formik, name);
  const editor = useRef(null);

  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: placeholder || "Start typing…",
    }),
    [placeholder]
  );

  return (
    <div className="[&_.jodit-container]:!rounded-md [&_.jodit-container]:!border-gray-300">
      {label ? (
        <p className={fieldLabelClass}>
          {label}
          {fieldIsRequired ? <span className="text-red-600">*</span> : null}
        </p>
      ) : null}
      <JoditEditor
        ref={editor}
        value={value}
        config={config}
        tabIndex={1} // tabIndex of textarea
        onBlur={(newContent) => handleChange(newContent)} // preferred to use only this option to update the content for performance reasons
        onChange={(newContent) => handleChange(newContent)}
      />
    </div>
  );
};
export default CustomTextEditorTwo;
