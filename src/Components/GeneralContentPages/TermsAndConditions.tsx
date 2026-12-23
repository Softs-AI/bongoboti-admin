import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminTermsApi } from "@/services/generalContentServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/utils/apiError";
import CommonContentUpdateComponent from "../ReusableComponents/CommonContentUpdateComponent/CommonContentUpdateComponent";

const TermsAndConditions = () => {
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const { api, getKey } = getAdminTermsApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleUpdate = async (content: string) => {
    setIsUploading(true);
    try {
      const data = {
        content,
      };

      await axios.post(`${BASE_URL_ADMIN}/content/update-terms`, data);
      setIsUploading(false);
      toast.success("Terms And Conditions Updated successfully");
      refetch();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save the changes"));
      setIsUploading(false);
    }
  };
  return (
    <div>
      <CommonContentUpdateComponent
        label="Terms & Conditions"
        handleUpdate={handleUpdate}
        previousValue={data?.result?.content ?? ""}
        isLoading={isLoading || isUploading}
        isError={isError}
        onRetry={refetch}
      />
    </div>
  );
};

export default TermsAndConditions;
