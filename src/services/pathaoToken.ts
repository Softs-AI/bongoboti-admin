import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import Cookies from "js-cookie";
import { getAdminCouriersApi } from "./courierServices";

/**
 * Pathao merchant calls (fraud check, order status) need a bearer token.
 * Credentials are saved on a Pathao courier account (Integration page), so this
 * reuses the token cookie the booking form stores, or issues a new one from the
 * first saved Pathao account.
 */
export const ensurePathaoAccessToken = async () => {
  const existing = Cookies.get("pathao_access_token");
  if (existing) return existing;

  const couriers = await getAdminCouriersApi().api();
  const pathao = couriers.results?.find(
    (courier) => courier.courierType === "PATHAO",
  );

  if (!pathao?._id) {
    throw new Error("Add a Pathao courier on the Integration page first.");
  }

  const response = await axios.get(`${BASE_URL_ADMIN}/pathao/getTokens`, {
    params: { courierId: pathao._id },
  });

  const token =
    response?.data?.result?.access_token ||
    response?.data?.result?.token ||
    response?.data?.result?.data?.access_token ||
    "";

  if (!token) {
    throw new Error("Pathao access token was not returned from server.");
  }

  Cookies.set("pathao_access_token", token);
  return token;
};

/** Same, but an empty string instead of an error when Pathao is not set up. */
export const tryPathaoAccessToken = async () => {
  try {
    return await ensurePathaoAccessToken();
  } catch {
    return "";
  }
};
