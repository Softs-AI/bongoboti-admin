import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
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
import { BiUser } from "react-icons/bi";
import { MdMailOutline, MdPhone, MdDelete } from "react-icons/md";
import { FiUpload } from "react-icons/fi";
import { BiLock } from "react-icons/bi";

const validationSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email"),
  phone: Yup.string().required("Phone number is required"),
  division: Yup.string().required("Division is required"),
  district: Yup.string().required("District is required"),
  zipCode: Yup.string(),
  deliveryAddress: Yup.string().required("Address is required"),
});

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      {!isUserDetailsLoading && isLoaded ? (
        <div className="max-w-2xl mx-auto">
          <form onSubmit={formik.handleSubmit}>
            {/* Compact Card */}
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
              {/* Button Header */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 sm:px-8 flex items-center justify-between">
                <h1 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                  <BiUser className="w-6 h-6" />
                  User Profile
                </h1>
                <button
                  type="submit"
                  disabled={!formik.dirty && !currentFile}
                  className={`py-2 px-4 rounded-lg font-semibold text-sm transition-all duration-200 flex items-center gap-2
                    ${
                      formik.dirty || currentFile
                        ? "bg-white text-blue-600 hover:bg-gray-100 cursor-pointer"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                    }
                  `}
                >
                  <BiLock className="w-4 h-4" />
                  Update
                </button>
              </div>

              {/* Content */}
              <div className="px-6 py-6 sm:px-8">
                {/* Profile Picture Section */}
                <div className="flex flex-col sm:flex-row items-center gap-6 mb-6 pb-6 border-b border-gray-200">
                  {/* Profile Picture */}
                  <div className="flex-shrink-0">
                    {userDetails?.profilePicture ? (
                      <img
                        src={
                          userDetails?.profilePicture.includes("http")
                            ? userDetails?.profilePicture
                            : `${AWS_IMAGE_URL}/${userDetails?.profilePicture}`
                        }
                        alt="profile picture"
                        className="h-24 w-24 rounded-lg object-cover border-3 border-blue-200"
                      />
                    ) : currentFile ? (
                      <img
                        src={URL?.createObjectURL(currentFile)}
                        alt="preview"
                        className="h-24 w-24 rounded-lg object-cover border-3 border-blue-200"
                      />
                    ) : (
                      <div className="h-24 w-24 rounded-lg bg-gray-200 border-3 border-gray-300 flex items-center justify-center">
                        <BiUser className="w-10 h-10 text-gray-400" />
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex-grow flex flex-col gap-2 w-full sm:w-auto">
                    {!userDetails?.profilePicture && !currentFile ? (
                      <label className="block">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            setCurrentFile(
                              e?.target?.files && e?.target?.files[0],
                            )
                          }
                          className="hidden"
                        />
                        <div className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 font-medium text-sm">
                          <FiUpload className="w-4 h-4" />
                          Upload
                        </div>
                      </label>
                    ) : (
                      <>
                        <label className="block">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              setCurrentFile(
                                e?.target?.files && e?.target?.files[0],
                              )
                            }
                            className="hidden"
                          />
                          <div className="cursor-pointer w-full py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors duration-200 font-medium text-sm text-center flex items-center justify-center gap-2">
                            <FiUpload className="w-4 h-4" />
                            Change
                          </div>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            if (userDetails?.profilePicture) {
                              handleDeleteProfilePicture();
                            } else {
                              setCurrentFile(null);
                            }
                          }}
                          disabled={isUploading}
                          className="w-full py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors duration-200 font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          <MdDelete className="w-4 h-4" />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Form Fields Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide"
                    >
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formik.values.name}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className={`w-full px-3 py-2 rounded border-2 transition-all duration-200 text-xs
                        ${
                          formik.touched.name && formik.errors.name
                            ? "border-red-400 bg-red-50"
                            : "border-gray-200 bg-gray-50 focus:border-blue-400 focus:outline-none"
                        }
                      `}
                      placeholder="Full name"
                    />
                    {formik.touched.name && formik.errors.name && (
                      <p className="text-xs text-red-600 mt-1">
                        {formik.errors.name}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide"
                    >
                      Email
                    </label>
                    <div className="relative">
                      <MdMailOutline className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formik.values.email}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        className={`w-full px-3 py-2 rounded border-2 transition-all duration-200 text-xs pl-8
                          ${
                            formik.touched.email && formik.errors.email
                              ? "border-red-400 bg-red-50"
                              : "border-gray-200 bg-gray-50 focus:border-blue-400 focus:outline-none"
                          }
                        `}
                        placeholder="Email"
                      />
                    </div>
                    {formik.touched.email && formik.errors.email && (
                      <p className="text-xs text-red-600 mt-1">
                        {formik.errors.email}
                      </p>
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide"
                    >
                      Phone
                    </label>
                    <div className="relative">
                      <MdPhone className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        id="phone"
                        name="phone"
                        value={formik.values.phone}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        className={`w-full px-3 py-2 rounded border-2 transition-all duration-200 text-xs pl-8
                          ${
                            formik.touched.phone && formik.errors.phone
                              ? "border-red-400 bg-red-50"
                              : "border-gray-200 bg-gray-50 focus:border-blue-400 focus:outline-none"
                          }
                        `}
                        placeholder="Phone"
                      />
                    </div>
                    {formik.touched.phone && formik.errors.phone && (
                      <p className="text-xs text-red-600 mt-1">
                        {formik.errors.phone}
                      </p>
                    )}
                  </div>

                  {/* Emergency Phone */}
                  <div>
                    <label
                      htmlFor="emergencyPhone"
                      className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide"
                    >
                      Emergency Phone
                    </label>
                    <div className="relative">
                      <MdPhone className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        id="emergencyPhone"
                        name="emergencyPhone"
                        className="w-full px-3 py-2 rounded border-2 border-gray-200 bg-gray-50 focus:border-blue-400 focus:outline-none transition-all duration-200 text-xs pl-8"
                        placeholder="Emergency phone"
                      />
                    </div>
                  </div>

                  {/* Division */}
                  <div>
                    <label
                      htmlFor="division"
                      className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide"
                    >
                      Division
                    </label>
                    <select
                      id="division"
                      name="division"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.division}
                      className={`w-full px-3 py-2 rounded border-2 transition-all duration-200 text-xs appearance-none bg-no-repeat bg-right
                        ${
                          formik.touched.division && formik.errors.division
                            ? "border-red-400 bg-red-50"
                            : "border-gray-200 bg-gray-50 focus:border-blue-400 focus:outline-none"
                        }
                      `}
                    >
                      <option value="">Select Division</option>
                      {divisions.map((division) => (
                        <option value={division} key={division}>
                          {division}
                        </option>
                      ))}
                    </select>
                    {formik.touched.division && formik.errors.division && (
                      <p className="text-xs text-red-600 mt-1">
                        {formik.errors.division}
                      </p>
                    )}
                  </div>

                  {/* District */}
                  <div>
                    <label
                      htmlFor="district"
                      className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide"
                    >
                      District
                    </label>
                    <select
                      id="district"
                      name="district"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.district}
                      className={`w-full px-3 py-2 rounded border-2 transition-all duration-200 text-xs appearance-none bg-no-repeat bg-right
                        ${
                          formik.touched.district && formik.errors.district
                            ? "border-red-400 bg-red-50"
                            : "border-gray-200 bg-gray-50 focus:border-blue-400 focus:outline-none"
                        }
                      `}
                    >
                      <option value="">Select District</option>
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
                    {formik.touched.district && formik.errors.district && (
                      <p className="text-xs text-red-600 mt-1">
                        {formik.errors.district}
                      </p>
                    )}
                  </div>

                  {/* ZIP Code */}
                  <div>
                    <label
                      htmlFor="zipCode"
                      className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide"
                    >
                      ZIP Code
                    </label>
                    <input
                      type="text"
                      id="zipCode"
                      name="zipCode"
                      value={formik.values.zipCode}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className="w-full px-3 py-2 rounded border-2 border-gray-200 bg-gray-50 focus:border-blue-400 focus:outline-none transition-all duration-200 text-xs"
                      placeholder="ZIP code"
                    />
                  </div>

                  {/* Address */}
                  <div>
                    <label
                      htmlFor="deliveryAddress"
                      className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide"
                    >
                      Address
                    </label>
                    <input
                      type="text"
                      id="deliveryAddress"
                      name="deliveryAddress"
                      value={formik.values.deliveryAddress}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className={`w-full px-3 py-2 rounded border-2 transition-all duration-200 text-xs
                        ${
                          formik.touched.deliveryAddress &&
                          formik.errors.deliveryAddress
                            ? "border-red-400 bg-red-50"
                            : "border-gray-200 bg-gray-50 focus:border-blue-400 focus:outline-none"
                        }
                      `}
                      placeholder="Address"
                    />
                    {formik.touched.deliveryAddress &&
                      formik.errors.deliveryAddress && (
                        <p className="text-xs text-red-600 mt-1">
                          {formik.errors.deliveryAddress}
                        </p>
                      )}
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      ) : (
        <SpinnerLoader />
      )}
    </div>
  );
};

export default UserProfile;
