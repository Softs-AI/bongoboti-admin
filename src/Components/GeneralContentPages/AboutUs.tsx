import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminAboutApi } from "@/services/generalContentServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/utils/apiError";
import CommonContentUpdateComponent from "../ReusableComponents/CommonContentUpdateComponent/CommonContentUpdateComponent";

const AboutUs = () => {
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const { api, getKey } = getAdminAboutApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleUpdate = async (content: string) => {
    setIsUploading(true);
    try {
      const data = {
        content,
      };

      await axios.post(`${BASE_URL_ADMIN}/content/update-about`, data);
      setIsUploading(false);
      toast.success("About Us Updated successfully");
      refetch();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save the changes"));
      setIsUploading(false);
    }
  };
  return (
    <div>
      <CommonContentUpdateComponent
        label="About Us"
        handleUpdate={handleUpdate}
        previousValue={data?.result?.content ?? ""}
        isLoading={isLoading || isUploading}
        isError={isError}
        onRetry={refetch}
      />
    </div>
  );
};

export default AboutUs;
