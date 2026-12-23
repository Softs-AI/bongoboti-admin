"use client";

import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import { readCookie } from "@/services/apiResource";
import { getUserDetailsApi } from "@/services/userServices";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie";
import { createContext, useCallback, useState } from "react";

export const DataContext = createContext<any>(null);

const DataProvider = ({ children }: { children: any }) => {
  const allData = DataProviderHook();
  return (
    <DataContext.Provider value={allData}>{children}</DataContext.Provider>
  );
};

export default DataProvider;

const DataProviderHook = () => {
  const [pathaoCities, setPathaoCities] = useState<PathaoCityType[]>([]);
  const [userDetails, setUserDetails] = useState<AdminSingleUserDetails>();
  const accessToken = readCookie();

  // Pathao credentials live on the saved courier account, so the booking
  // modal fetches a token for the chosen account and passes it in here.
  const loadPathaoCities = useCallback(async (accessTokenOverride?: string) => {
    const pathaoAccessToken =
      accessTokenOverride || Cookies.get("pathao_access_token") || "";
    if (!pathaoAccessToken) return;

    try {
      const response = await axios.post(
        `${BASE_URL_ADMIN}/pathao/getPathaoCities`,
        { access_token: pathaoAccessToken },
      );
      setPathaoCities(response?.data?.results ?? []);
    } catch {
      setPathaoCities([]);
    }
  }, []);

  const { api, getKey } = getUserDetailsApi();
  const { isLoading, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: accessToken ? true : false,
    onSuccess(data) {
      setUserDetails(data.result);
    },
  });

  /* const handleGenerateToken = async () => {
    try {
      const res = await axios.get(`${BASE_URL_ADMIN}/pathao/getTokens`);
      Cookies.set("pathao_refresh_token", res?.data?.result?.refresh_token, {
        expires: Date.now() + 1 * 24 * 60 * 60 * 1000,
        secure: true,
      });
      Cookies.set("pathao_access_token", res?.data?.result?.access_token, {
        expires: Date.now() + 1 * 24 * 60 * 60 * 1000,
        secure: true,
      });
      handleGetCities();
    } catch (error) {
      console.log(error);
    }
  }; */

  /*  const handleGetCities = async () => {
    try {
      const resp = await axios.post(
        `${BASE_URL_ADMIN}/pathao/getPathaoCities`,
        {
          access_token: Cookies.get("pathao_access_token"),
        }
      );
      setPathaoCities(resp.data?.results);
    } catch (error) {
      console.log(error);
    }
  }; */

  /* useEffect(() => {
    handleGenerateToken();
  }, []); */

  /* useEffect(() => {
    handleGetCities();
  }, []); */

  return {
    userDetails: userDetails,
    isUserDetailsLoading: isLoading,
    refetchUserDetails: refetch,
    pathaoCities,
    loadPathaoCities,
    setUserDetails,
  };
};

export interface PathaoCityType {
  city_id: number;
  city_name: string;
}
export interface ContextDataType {
  userDetails: AdminSingleUserDetails;
  isUserDetailsLoading: boolean;
  refetchUserDetails: () => void;
  pathaoCities: PathaoCityType[];
  loadPathaoCities: (accessTokenOverride?: string) => Promise<void>;
  setUserDetails: (data: AdminSingleUserDetails) => void;
}
