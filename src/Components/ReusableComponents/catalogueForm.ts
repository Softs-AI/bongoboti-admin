import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import toast from "react-hot-toast";

/** Slug the catalogue records are saved with. */
export const toNameSlug = (name?: string) =>
  name
    ?.replace(/ /g, "-")
    ?.replace(/[^a-zA-Z0-9-]/g, "")
    ?.toLowerCase()
    ?.replace("--", "-");

export const EMPTY_SEO = {
  metaTitle: "",
  metaDescription: "",
  imageAlt: "",
  keywords: "",
};

/** Uploads a picked image and hands its key over as soon as it is known. */
export const uploadPickedImage = async (
  file: File | null,
  onKey: (key: string) => void,
) => {
  try {
    if (!file?.name) {
      toast.error("Invalid file");
      return;
    }
    const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-one`, {
      filename: file.name,
      extension: "png",
      contentType: file.type,
    });
    onKey(res.data?.key);
    await fetch(res.data.signed_url, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    toast.success("File Uploaded");
  } catch (error) {
    console.log(error);
    toast.error("Error on file upload");
  }
};

/** Uploads into a folder of the bucket and returns the key. Throws on failure. */
export const uploadToFolder = async (file: File, folderName: string) => {
  const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, {
    folderName,
    filename: file.name,
    extension: "png",
    contentType: file.type,
  });
  await fetch(res.data.signed_url, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  return res.data?.key as string;
};
