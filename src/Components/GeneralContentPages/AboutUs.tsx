import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminAboutApi } from "@/services/generalContentServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import CommonContentUpdateComponent from "../ReusableComponents/CommonContentUpdateComponent/CommonContentUpdateComponent";

const AboutUs = () => {
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const { api, getKey } = getAdminAboutApi();
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleUpdate = async (content: string) => {
    try {
      const data = {
        content,
      };

      await axios.post(`${BASE_URL_ADMIN}/content/update-about`, data);
      setIsUploading(false);
      toast.success("About Us Updated successfully");
      refetch();
    } catch (error) {
      toast.error("Error on file banner");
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
      />
    </div>
  );
};

export default AboutUs;
