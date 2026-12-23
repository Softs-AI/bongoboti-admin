import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminReturnApi } from "@/services/generalContentServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/utils/apiError";
import CommonContentUpdateComponent from "../ReusableComponents/CommonContentUpdateComponent/CommonContentUpdateComponent";

const ReturnComponent = () => {
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const { api, getKey } = getAdminReturnApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleUpdate = async (content: string) => {
    setIsUploading(true);
    try {
      const data = {
        content,
      };

      await axios.post(`${BASE_URL_ADMIN}/content/update-return`, data);
      setIsUploading(false);
      toast.success("Return And Refund Updated successfully");
      refetch();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save the changes"));
      setIsUploading(false);
    }
  };
  return (
    <div>
      <CommonContentUpdateComponent
        label="Return & Refund"
        handleUpdate={handleUpdate}
        previousValue={data?.result?.content ?? ""}
        isLoading={isLoading || isUploading}
        isError={isError}
        onRetry={refetch}
      />
    </div>
  );
};

export default ReturnComponent;
