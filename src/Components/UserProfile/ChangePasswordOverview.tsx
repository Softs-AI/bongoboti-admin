import {
  fieldErrorClass,
  fieldLabelClass,
  getFieldClass,
} from "@/Components/ReusableComponents/formFieldStyles";
import { Button, IconButton, PageHeader } from "@/Components/ui";
import { updatePasswordApi } from "@/services/userServices";
import { useMutation } from "@tanstack/react-query";
import { FormikProps, useFormik } from "formik";
import Cookies from "js-cookie";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiEye, FiEyeOff } from "react-icons/fi";
import * as Yup from "yup";

const validationSchema = Yup.object().shape({
  email: Yup.string().required("Email is required"),
  oldPassword: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Current password is required"),
  newPassword: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("New password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "Passwords must match")
    .required("Please confirm your password"),
});

type PasswordForm = {
  email: string;
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

const PasswordFormField = ({
  name,
  label,
  placeholder,
  autoComplete,
  formik,
  isVisible = true,
  onToggleVisible,
}: {
  name: keyof PasswordForm;
  label: string;
  placeholder: string;
  autoComplete: string;
  formik: FormikProps<PasswordForm>;
  isVisible?: boolean;
  /** Present on password fields only. */
  onToggleVisible?: () => void;
}) => {
  const error = formik.touched[name] ? formik.errors[name] : undefined;
  return (
    <div>
      <label htmlFor={name} className={fieldLabelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          type={isVisible ? "text" : "password"}
          id={name}
          name={name}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={formik.values[name]}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          className={getFieldClass(
            Boolean(error),
            onToggleVisible ? "pr-10 pl-3" : "px-3",
          )}
        />
        {onToggleVisible ? (
          <IconButton
            label={`${isVisible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            onClick={onToggleVisible}
            className="absolute top-0.5 right-0.5"
          >
            {isVisible ? (
              <FiEyeOff aria-hidden className="size-4" />
            ) : (
              <FiEye aria-hidden className="size-4" />
            )}
          </IconButton>
        ) : null}
      </div>
      {error ? (
        <p id={`${name}-error`} className={fieldErrorClass}>
          {error}
        </p>
      ) : null}
    </div>
  );
};

const ChangePasswordOverview = () => {
  const accessToken = Cookies.get("GMK-ADMIN");

  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { api: updateDetailsApi } = updatePasswordApi();

  const { mutateAsync: updateDetailsMutateAsync, isLoading: isPending } = useMutation(
    updateDetailsApi,
    {
      onSuccess: () => {
        window.location.reload();
      },
    },
  );

  const formik = useFormik({
    initialValues: {
      email: "",
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      const userData = {
        email: values.email,
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      };

      if (accessToken) {
        toast.promise(
          updateDetailsMutateAsync(userData),
          {
            success: "Password updated successfully",
            error: "Error updating password",
            loading: "Updating password...",
          },
          {
            id: "update-user-password",
          },
        );
      }
    },
  });

  const isPasswordValid = formik.isValid && formik.dirty;
  console.log(formik.errors);

  return (
    <div className="mx-auto w-full max-w-lg">
      <PageHeader
        title="Update password"
        description="Use at least 6 characters. Mix letters, numbers and symbols, and don't reuse a password from another site."
      />
      <form
        onSubmit={formik.handleSubmit}
        className="rounded-lg border border-line bg-surface"
      >
        <div className="flex flex-col gap-4 p-4 sm:p-5">
          <PasswordFormField
            name="email"
            label="Email address"
            placeholder="Enter your email"
            autoComplete="username"
            formik={formik}
          />
          <PasswordFormField
            name="oldPassword"
            label="Current password"
            placeholder="Enter your current password"
            autoComplete="current-password"
            formik={formik}
            isVisible={showOldPassword}
            onToggleVisible={() => setShowOldPassword(!showOldPassword)}
          />
          <PasswordFormField
            name="newPassword"
            label="New password"
            placeholder="Enter your new password"
            autoComplete="new-password"
            formik={formik}
            isVisible={showNewPassword}
            onToggleVisible={() => setShowNewPassword(!showNewPassword)}
          />
          <PasswordFormField
            name="confirmPassword"
            label="Confirm new password"
            placeholder="Repeat your new password"
            autoComplete="new-password"
            formik={formik}
            isVisible={showConfirmPassword}
            onToggleVisible={() => setShowConfirmPassword(!showConfirmPassword)}
          />
        </div>
        <footer className="flex justify-end border-t border-line px-4 py-3 sm:px-5">
          <Button
            type="submit"
            variant="primary"
            disabled={!isPasswordValid}
            loading={isPending}
          >
            {isPending ? "Updating…" : "Update password"}
          </Button>
        </footer>
      </form>
    </div>
  );
};

export default ChangePasswordOverview;
