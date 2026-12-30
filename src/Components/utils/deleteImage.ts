import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import toast from "react-hot-toast";

export const handleDeleteImageFromAws = async (imageUrl?: string) => {
  try {
    if (imageUrl) {
      await axios.post(`${BASE_URL_ADMIN}/aws/delete`, {
        key: imageUrl,
      });
    }
  } catch {
    toast.error("The image could not be deleted");
  }
};
