import { BASE_URL_ADMIN } from "@/environment/environment";
import { SingleStoreLocation } from "@/services/storeLocationServices";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BiX } from "react-icons/bi";

import { handleDeleteImageFromAws } from "../utils/deleteImage";
interface Props {
  handleUpdateBanners: () => void;
  handleClose: () => void;
  type: string;
  editData?: SingleStoreLocation;
}

const AddOrEditShopLocationModal = ({
  handleUpdateBanners,
  handleClose,
  type,
  editData,
}: Props) => {
  const [currentFile, setCurrentFile] = useState<any>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [branchName, setBranchName] = useState("");
  const [address, setAddress] = useState<string>();
  const [mapLink, setMapLink] = useState("");

  const handleUploadFilesOnAws = async () => {
    if (currentFile) {
      setIsUploading(true);
      try {
        const data = {
          folderName: "storeLocation",
          filename: currentFile.name,
          extension: "png",
          contentType: currentFile.type,
        };
        const res = await axios.post(
          `${BASE_URL_ADMIN}/aws/upload-others`,
          data
        );

        await fetch(res.data.signed_url, {
          method: "PUT",
          headers: {
            "Content-Type": currentFile.type,
          },
          body: currentFile,
        });
        type === "new"
          ? handleSaveBannerOnDatabase(res.data?.key)
          : handleUpdateBannerOnDatabase(res.data?.key);
      } catch (error) {
        toast.error("Error on file upload");
        setIsUploading(false);
      }
    } else {
      type === "new"
        ? handleSaveBannerOnDatabase(null)
        : handleUpdateBannerOnDatabase(editData?.imageUrl ?? null);
    }
  };

  const handleSaveBannerOnDatabase = async (imageUrl: string | null) => {
    try {
      const data = {
        imageUrl,
        branchName,
        address,
        mapLink,
      };

      await axios.post(`${BASE_URL_ADMIN}/shop-location/add-new`, data);
      setIsUploading(false);
      toast.success("Image uploaded successfully");
      handleUpdateBanners();
      handleClose();
    } catch (error) {
      toast.error("Error on file banner");
      setIsUploading(false);
    }
  };

  const handleUpdateBannerOnDatabase = async (imageUrl: string | null) => {
    try {
      if (
        type === "edit" &&
        imageUrl !== null &&
        editData?.imageUrl !== imageUrl
      ) {
        await handleDeleteImageFromAws(editData?.imageUrl);
      }

      const data = {
        imageUrl,
        branchName,
        address,
        mapLink,
      };

      await axios.patch(
        `${BASE_URL_ADMIN}/shop-location/update/${editData?._id}`,
        data
      );
      setIsUploading(false);
      toast.success("Image uploaded successfully");
      handleUpdateBanners();
      handleClose();
    } catch (error) {
      toast.error("Error on file banner");
      setIsUploading(false);
    }
  };

  useEffect(() => {
    if (type === "edit" && editData) {
      setBranchName(editData?.branchName);
      setMapLink(editData?.mapLink);
      setAddress(editData?.address);
    }
  }, [type, editData]);

  return (
    <div className="flex w-[500px] flex-col  gap-4 rounded-xl bg-white p-4 lg:w-[600px]">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Add New Shop Location</h2>
        <button onClick={handleClose}>
          <BiX size={30} />
        </button>
      </div>
      {currentFile ? (
        <>
          <img
            src={URL?.createObjectURL(currentFile)}
            alt=""
            className="h-[200px] w-full"
          />
          <button
            disabled={isUploading}
            onClick={() => setCurrentFile(null)}
            className="w-full rounded-lg bg-red-600 py-2 text-white disabled:bg-slate-300"
          >
            Delete
          </button>
        </>
      ) : (
        <div className="flex items-center justify-center">
          <input
            type="file"
            accept="image/*"
            name=""
            id=""
            onChange={(e) =>
              setCurrentFile(e?.target?.files && e?.target?.files[0])
            }
          />
        </div>
      )}
      <div className="w-full">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Branch Name
        </label>
        <input
          type="text"
          value={branchName}
          className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
          placeholder="Enter Category name"
          onChange={(e) => setBranchName(e.target.value)}
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Address
        </label>
        <textarea
          className="focus:shadow-outline h-[100px] w-full appearance-none rounded border border-slate-300 px-3 py-2 text-sm font-normal leading-tight focus:outline-none"
          value={address}
          placeholder="Enter Brand Brief descriptions"
          onChange={(e) => setAddress(e.target.value)}
        />
      </div>
      <div className="w-full">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Map Link
        </label>
        <input
          type="text"
          value={mapLink}
          className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-normal focus:ring focus:ring-blue-300"
          placeholder="Enter Category name"
          onChange={(e) => setMapLink(e.target.value)}
        />
      </div>
      <button
        disabled={
          isUploading || branchName.length === 0 || address?.length === 0
        }
        onClick={handleUploadFilesOnAws}
        className="bg-primary w-full rounded-lg py-2 text-white disabled:bg-slate-300"
      >
        {isUploading ? (
          <div className="flex h-8 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-blue-500"></div>
          </div>
        ) : type === "new" ? (
          "Save"
        ) : (
          "Update"
        )}
      </button>
    </div>
  );
};

export default AddOrEditShopLocationModal;
