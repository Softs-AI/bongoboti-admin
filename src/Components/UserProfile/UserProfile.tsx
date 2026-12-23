import {
  Button,
  FileField,
  FormFooter,
  FormGrid,
  FormSection,
  PageHeader,
  SelectField,
  Skeleton,
  TextField,
} from "@/Components/ui";
import {
  divisions,
  divisionsWithDistrict,
} from "@/Components/utils/divisionData";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import { updateUserDetailsApi } from "@/services/userServices";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { useFormik } from "formik";
import Cookies from "js-cookie";
import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";

const validationSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email"),
  phone: Yup.string().required("Phone number is required"),
  division: Yup.string().required("Division is required"),
  district: Yup.string().required("District is required"),
  zipCode: Yup.string(),
  deliveryAddress: Yup.string().required("Address is required"),
});

const toOptions = (names: readonly string[]) =>
  names.map((name) => ({ value: name, label: name }));

const UserProfile = () => {
  const accessToken = Cookies.get("GMK-ADMIN");
  const {
    userDetails,
    isUserDetailsLoading,
    refetchUserDetails,
  }: ContextDataType = useContext(DataContext);
  const [districts, setDistricts] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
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
        profilePicture = await handleUploadFilesOnAws(currentFile);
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

  const handleUploadFilesOnAws = async (file: File) => {
    setIsUploading(true);
    try {
      const data = {
        folderName: "userImages",
        filename: file.name,
        extension: "png",
        contentType: file.type,
      };
      const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, data);

      await fetch(res.data.signed_url, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });
      return res.data?.key;
    } catch {
      toast.error("Error on file upload");
    } finally {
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
      }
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
    } catch {
      toast.error("error on image delete");
    }
  };

  const bind = (name: keyof typeof formik.values) => ({
    ...formik.getFieldProps(name),
    value: formik.values[name] ?? "",
    id: name,
    error: formik.touched[name] && formik.errors[name],
  });

  if (isUserDetailsLoading || !isLoaded)
    return (
      <div role="status" aria-label="Loading">
        <Skeleton className="mb-5 h-7 w-32" />
        <Skeleton className="h-96 w-full" />
      </div>
    );

  const picture = userDetails?.profilePicture;
  const pictureUrl = !picture
    ? null
    : picture.includes("http")
      ? picture
      : `${AWS_IMAGE_URL}/${picture}`;

  return (
    <form
      onSubmit={formik.handleSubmit}
      noValidate
    >
      <PageHeader
        title="Profile"
        description={
          <span className="block first-letter:uppercase">
            {(userDetails?.role ?? "admin").replace("-", " ")} account
          </span>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[20rem_minmax(0,1fr)]">
        <FormSection
          title="Profile picture"
          description="Shown to other admins."
        >
          <FileField
            aria-label="Profile picture"
            className="w-full max-w-40"
            previewClass="aspect-square"
            fit="cover"
            value={currentFile ?? pictureUrl}
            loading={isUploading}
            helper={currentFile ? "Press Save changes to keep it." : undefined}
            onChange={(file) => {
              // Taking back a new pick shows the saved picture again.
              if (file || currentFile) setCurrentFile(file);
              else if (picture) handleDeleteProfilePicture();
            }}
          />
        </FormSection>
        <div className="flex min-w-0 flex-col gap-5">
          <FormSection title="Contact details">
            <FormGrid>
              <TextField
                {...bind("name")}
                label="Full name"
                required
                autoComplete="name"
              />
              <TextField
                {...bind("email")}
                label="Email"
                type="email"
                autoComplete="email"
              />
              <TextField
                {...bind("phone")}
                label="Phone"
                required
                inputMode="tel"
                autoComplete="tel"
              />
              <TextField
                id="emergencyPhone"
                name="emergencyPhone"
                label="Emergency phone"
                inputMode="tel"
              />
            </FormGrid>
          </FormSection>
          <FormSection title="Address">
            <FormGrid>
              <SelectField
                {...bind("division")}
                label="Division"
                required
                placeholder="Select division"
                options={toOptions(divisions)}
              />
              <SelectField
                {...bind("district")}
                label="District"
                required
                placeholder={
                  formik.values.division
                    ? "Select district"
                    : "Select a division first"
                }
                options={toOptions(districts)}
              />
              <TextField
                {...bind("deliveryAddress")}
                label="Address"
                required
                className="sm:col-span-full"
                autoComplete="street-address"
              />
              <TextField
                {...bind("zipCode")}
                label="ZIP code"
                autoComplete="postal-code"
              />
            </FormGrid>
          </FormSection>
        </div>
      </div>
      <FormFooter>
        <Button
          type="submit"
          variant="primary"
          disabled={!formik.dirty && !currentFile}
        >
          Save changes
        </Button>
      </FormFooter>
    </form>
  );
};

export default UserProfile;
