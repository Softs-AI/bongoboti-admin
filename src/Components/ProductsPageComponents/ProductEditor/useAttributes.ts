import {
  errorMessage,
  getAttributesApi,
  quickCreateAttributeApi,
} from "@/services/attributeServices";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

/** The managed attributes, and creating one without leaving the page. */
export const useAttributes = () => {
  const { api, getKey } = getAttributesApi();
  const { data, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  /** Null when it could not be created; the toast has said why. */
  const create = async (attributeName: string, valueName?: string) => {
    try {
      const result = await quickCreateAttributeApi({ attributeName, valueName });
      await refetch();
      return result;
    } catch (error) {
      toast.error(errorMessage(error, "It could not be created"));
      return null;
    }
  };

  return { attributes: data?.results ?? [], create };
};
