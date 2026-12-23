import { FORM_PAGE_CLASS } from "@/Components/SettingsUI/SettingsUI";
import {
  Button,
  PageHeader,
  Panel,
  PasswordField,
  TextField,
} from "@/Components/ui";
import { updatePasswordApi } from "@/services/userServices";
import { useMutation } from "@tanstack/react-query";
import { useFormik } from "formik";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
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

const ChangePasswordOverview = () => {
  const accessToken = Cookies.get("GMK-ADMIN");

  const { api: updateDetailsApi } = updatePasswordApi();

  const { mutateAsync: updateDetailsMutateAsync, isLoading: isPending } = useMutation(
    updateDetailsApi,
    {
      onSuccess: () => {
        window.location.reload();
      },
    },
  );

  const formik = useFormik<PasswordForm>({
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

  const bind = (name: keyof PasswordForm) => ({
    ...formik.getFieldProps(name),
    id: name,
    required: true,
    error: formik.touched[name] && formik.errors[name],
  });

  return (
    <div className={FORM_PAGE_CLASS}>
      <PageHeader
        title="Update password"
        description="Use at least 6 characters. Mix letters, numbers and symbols, and don't reuse a password from another site."
      />
      <form
        onSubmit={formik.handleSubmit}
        noValidate
        className="max-w-xl"
      >
        <Panel
          footer={
            <Button
              type="submit"
              variant="primary"
              disabled={!isPasswordValid}
              loading={isPending}
            >
              Update password
            </Button>
          }
        >
          <div className="flex flex-col gap-5">
            <TextField
              {...bind("email")}
              label="Email address"
              placeholder="Enter your email"
              autoComplete="username"
            />
            <PasswordField
              {...bind("oldPassword")}
              label="Current password"
              placeholder="Enter your current password"
            />
            <PasswordField
              {...bind("newPassword")}
              label="New password"
              placeholder="Enter your new password"
              autoComplete="new-password"
            />
            <PasswordField
              {...bind("confirmPassword")}
              label="Confirm new password"
              placeholder="Repeat your new password"
              autoComplete="new-password"
            />
          </div>
        </Panel>
      </form>
    </div>
  );
};

export default ChangePasswordOverview;
