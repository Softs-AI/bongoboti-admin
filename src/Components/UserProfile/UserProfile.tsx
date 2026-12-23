import Avatar from "@/Components/Navbar/Avatar";
import {
  fieldErrorClass,
  fieldLabelClass,
  getFieldClass,
} from "@/Components/ReusableComponents/formFieldStyles";
import { Button, buttonClass, PageHeader, Skeleton } from "@/Components/ui";
import {
  divisions,
  divisionsWithDistrict,
} from "@/Components/utils/divisionData";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { updateUserDetailsApi } from "@/services/userServices";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { useFormik } from "formik";
import Cookies from "js-cookie";
import { ReactNode, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";
import { FiUpload } from "react-icons/fi";

const validationSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email"),
  phone: Yup.string().required("Phone number is required"),
  division: Yup.string().required("Division is required"),
  district: Yup.string().required("District is required"),
  zipCode: Yup.string(),
  deliveryAddress: Yup.string().required("Address is required"),
});

const ProfileField = ({
  id,
  label,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) => (
  <div className={className}>
    <label htmlFor={id} className={fieldLabelClass}>
      {label}
    </label>
    {children}
    {error ? <p className={fieldErrorClass}>{error}</p> : null}
  </div>
);

const UserProfile = () => {
  const accessToken = Cookies.get("GMK-ADMIN");
  const {
    userDetails,
    isUserDetailsLoading,
    refetchUserDetails,
  }: ContextDataType = useContext(DataContext);
  const [districts, setDistricts] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [currentFile, setCurrentFile] = useState<any>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);

  useEffect(() => {
    if (userDetails) {
      formik.values.name = userDetails?.name;
      formik.values.phone = userDetails?.mobileNumber;
      formik.values.email = userDetails?.email;
      formik.values.division = userDetails?.division;
      formik.values.district = userDetails?.district;
      formik.values.zipCode = userDetails?.zipCode;
      formik.values.deliveryAddress = userDetails?.deliveryAddress;
      setIsLoaded(true);
    }
  }, [userDetails]);

  const { api: updateDetailsApi } = updateUserDetailsApi();

  const { mutateAsync: updateDetailsMutateAsync } = useMutation(
    updateDetailsApi,
    {
      onSuccess: () => {
        refetchUserDetails();
      },
    },
  );

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      phone: "",
      division: "",
      district: "",
      zipCode: "",
      deliveryAddress: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      let profilePicture = "";
      if (currentFile) {
        profilePicture = await handleUploadFilesOnAws();
      }
      const userData = {
        name: values.name,
        mobileNumber: values.phone,
        division: values.division,
        district: values.district,
        zipCode: values.zipCode,
        deliveryAddress: values.deliveryAddress,
        profilePicture,
      };

      if (accessToken) {
        toast.promise(
          updateDetailsMutateAsync(userData),
          {
            success: "User details updated Successful",
            error: "Error updating details",
            loading: "Updating user details",
          },
          {
            id: "update-user-details",
          },
        );
      }
    },
  });

  useEffect(() => {
    const val = divisionsWithDistrict.find(
      (si) => si.division === formik.values.division,
    )?.districts;

    setDistricts(val || []);
  }, [formik?.values.division]);

  const handleUploadFilesOnAws = async () => {
    setIsUploading(true);
    try {
      const data = {
        folderName: "userImages",
        filename: currentFile.name,
        extension: "png",
        contentType: currentFile.type,
      };
      const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, data);

      await fetch(res.data.signed_url, {
        method: "PUT",
        headers: {
          "Content-Type": currentFile.type,
        },
        body: currentFile,
      });
      return res.data?.key;
    } catch (error) {
      toast.error("Error on file upload");
      setIsUploading(false);
    }
  };

  const handleDeleteProfilePicture = async () => {
    const userData = {
      name: userDetails.name,
      mobileNumber: userDetails.mobileNumber,
      division: userDetails.division,
      district: userDetails.district,
      zipCode: userDetails.zipCode,
      deliveryAddress: userDetails.deliveryAddress,
      profilePicture: "",
    };
    try {
      if (userDetails?.profilePicture?.includes("http")) {
        await axios.post(`${BASE_URL_ADMIN}/aws/delete`, {
          key: userDetails.profilePicture,
        });
        toast.success("image deleted successfully");
        if (accessToken) {
          toast.promise(
            updateDetailsMutateAsync(userData),
            {
              success: "User details updated Successful",
              error: "Error updating details",
              loading: "Updating user details",
            },
            {
              id: "update-user-details",
            },
          );
        }
      } else {
        if (accessToken) {
          toast.promise(
            updateDetailsMutateAsync(userData),
            {
              success: "User details updated Successful",
              error: "Error updating details",
              loading: "Updating user details",
            },
            {
              id: "update-user-details",
            },
          );
        }
      }
    } catch (error) {
      toast.error("error on image delete");
    }
  };

  const error = (name: keyof typeof formik.values) =>
    formik.touched[name] ? formik.errors[name] : undefined;

  if (isUserDetailsLoading || !isLoaded)
    return (
      <div role="status" aria-label="Loading" className="mx-auto max-w-3xl">
        <Skeleton className="mb-5 h-7 w-32" />
        <Skeleton className="h-96 w-full" />
      </div>
    );

  const hasPicture = Boolean(userDetails?.profilePicture || currentFile);

  return (
    <form onSubmit={formik.handleSubmit} className="mx-auto w-full max-w-3xl">
      <PageHeader
        title="Profile"
        description={
          <span className="block first-letter:uppercase">
            {(userDetails?.role ?? "admin").replace("-", " ")} account
          </span>
        }
        actions={
          <Button
            type="submit"
            variant="primary"
            disabled={!formik.dirty && !currentFile}
          >
            Update
          </Button>
        }
      />

      <div className="divide-y divide-line rounded-lg border border-line bg-surface">
        <section className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
          {!userDetails?.profilePicture && currentFile ? (
            <img
              src={URL?.createObjectURL(currentFile)}
              alt="New profile picture"
              className="size-16 shrink-0 rounded-full object-cover"
            />
          ) : (
            <Avatar
              name={userDetails?.name}
              picture={userDetails?.profilePicture}
              className="size-16 text-lg"
            />
          )}
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-gray-900">
              Profile picture
            </h2>
            <p className="mt-0.5 truncate text-xs text-gray-500">
              {currentFile
                ? `${currentFile.name}: press Update to save it`
                : "Shown to other admins"}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:ml-auto">
            <label
              className={buttonClass(
                "secondary",
                "sm",
                "cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-600",
              )}
            >
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setCurrentFile(e?.target?.files && e?.target?.files[0])
                }
                className="sr-only"
              />
              <FiUpload aria-hidden className="size-3.5" />
              {hasPicture ? "Change" : "Upload"}
            </label>
            {hasPicture ? (
              <Button
                size="sm"
                variant="danger-soft"
                onClick={() => {
                  if (userDetails?.profilePicture) {
                    handleDeleteProfilePicture();
                  } else {
                    setCurrentFile(null);
                  }
                }}
                disabled={isUploading}
              >
                Delete
              </Button>
            ) : null}
          </div>
        </section>

        <section className="p-4 sm:p-5">
          <h2 className="mb-4 text-sm font-semibold text-gray-900">
            Contact details
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <ProfileField id="name" label="Full name" error={error("name")}>
              <input
                type="text"
                id="name"
                name="name"
                autoComplete="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={getFieldClass(Boolean(error("name")), "px-3")}
              />
            </ProfileField>
            <ProfileField id="email" label="Email" error={error("email")}>
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={getFieldClass(Boolean(error("email")), "px-3")}
              />
            </ProfileField>
            <ProfileField id="phone" label="Phone" error={error("phone")}>
              <input
                type="text"
                inputMode="tel"
                id="phone"
                name="phone"
                autoComplete="tel"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={getFieldClass(Boolean(error("phone")), "px-3")}
              />
            </ProfileField>
            <ProfileField id="emergencyPhone" label="Emergency phone">
              <input
                type="text"
                inputMode="tel"
                id="emergencyPhone"
                name="emergencyPhone"
                className={getFieldClass(false, "px-3")}
              />
            </ProfileField>
          </div>
        </section>

        <section className="p-4 sm:p-5">
          <h2 className="mb-4 text-sm font-semibold text-gray-900">Address</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <ProfileField
              id="division"
              label="Division"
              error={error("division")}
            >
              <select
                id="division"
                name="division"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.division}
                className={getFieldClass(Boolean(error("division")), "px-2.5")}
              >
                <option value="">Select division</option>
                {divisions.map((division) => (
                  <option value={division} key={division}>
                    {division}
                  </option>
                ))}
              </select>
            </ProfileField>
            <ProfileField
              id="district"
              label="District"
              error={error("district")}
            >
              <select
                id="district"
                name="district"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.district}
                className={getFieldClass(Boolean(error("district")), "px-2.5")}
              >
                <option value="">Select district</option>
                {formik.values.division === "" && (
                  <option value="" disabled>
                    Select a division first
                  </option>
                )}
                {districts?.map((district) => (
                  <option value={district} key={district}>
                    {district}
                  </option>
                ))}
              </select>
            </ProfileField>
            <ProfileField
              id="deliveryAddress"
              label="Address"
              error={error("deliveryAddress")}
              className="sm:col-span-2"
            >
              <input
                type="text"
                id="deliveryAddress"
                name="deliveryAddress"
                autoComplete="street-address"
                value={formik.values.deliveryAddress}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={getFieldClass(
                  Boolean(error("deliveryAddress")),
                  "px-3",
                )}
              />
            </ProfileField>
            <ProfileField id="zipCode" label="ZIP code">
              <input
                type="text"
                id="zipCode"
                name="zipCode"
                autoComplete="postal-code"
                value={formik.values.zipCode}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={getFieldClass(false, "px-3")}
              />
            </ProfileField>
          </div>
        </section>
      </div>
    </form>
  );
};

export default UserProfile;
