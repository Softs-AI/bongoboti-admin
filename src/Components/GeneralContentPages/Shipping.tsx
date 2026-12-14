import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminShippingApi } from "@/services/generalContentServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import CommonContentUpdateComponent from "../ReusableComponents/CommonContentUpdateComponent/CommonContentUpdateComponent";

const Shipping = () => {
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const { api, getKey } = getAdminShippingApi();
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleUpdate = async (content: string) => {
    try {
      const data = {
        content,
      };

      await axios.post(`${BASE_URL_ADMIN}/content/update-shipping`, data);
      setIsUploading(false);
      toast.success("Shipping Updated successfully");
      refetch();
    } catch (error) {
      toast.error("Error on file Shipping");
      setIsUploading(false);
    }
  };
  return (
    <div>
      <CommonContentUpdateComponent
        label="Shipping & Delivery"
        handleUpdate={handleUpdate}
        previousValue={data?.result?.content ?? ""}
        isLoading={isLoading || isUploading}
      />
    </div>
  );
};

export default Shipping;
