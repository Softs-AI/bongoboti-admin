import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

interface DeliveryCharge {
  label: string;
  amount: number;
}

export interface ShopSettings {
  _id: string;
  logoUrl: string;
  logoAltText: string;
  footerLogoUrl: string;
  footerLogoAltText: string;
  footerSloganText: string;
  upperNavbarScrollText: string[];

  isFreeDeliveryOn: boolean;
  /** Storefront seasonal effect; "none" keeps the default look. */
  seasonalTheme?: "none" | "winter" | "monsoon" | "summer";
  deliveryCharges: DeliveryCharge[];
  /** Wallet points a customer must hold before redeeming (default 100). */
  minRedeemPoints?: number;

  // Meta catalog
  metaCatalogId?: string;
  metaCatalogAutoSync?: boolean;
  /** Only sent when saving a new token; the server never returns it. */
  metaCatalogAccessToken?: string;
  /** Set by the API: a catalog token is saved. */
  hasMetaCatalogToken?: boolean;

  facebook?: string;
  messenger?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
  linkedin?: string;
  tiktok?: string;
  address: string;
  phoneNumber: string;
  email: string;
  whatsAppNumber: string;

  gtmIds?: string[];
  googleTagManagerIds?: string[];
  facebookDomainVerification?: string;
  googleSiteVerification?: string;

  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  openGraphImages?: string[];
  openGraphUrl?: string;
  openGraphSiteName?: string;
}
export interface AdminGetShopSettingsResponse {
  success: string;
  result: ShopSettings;
  message: string;
}

export const getShopSettingsApi = () => {
  return {
    api() {
      return axios
        .get<AdminGetShopSettingsResponse>(`${BASE_URL_ADMIN}/settings/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getShopSettingsApi`];
    },
  };
};

export const adminUpdateShopSettingsApi = () => {
  return {
    api(data: any) {
      return axios
        .put(`${BASE_URL_ADMIN}/settings/update`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminUpdateShopSettingsApi"];
    },
  };
};
