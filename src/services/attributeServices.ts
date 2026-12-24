import { confirmDialog } from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export interface AttributeValue {
  _id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  brief?: string;
  description?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  sortOrder: number;
}

export interface Attribute {
  _id: string;
  name: string;
  slug: string;
  sortOrder: number;
  showInFilters: boolean;
  showInMenu: boolean;
  showOnHome: boolean;
  values: AttributeValue[];
  createdAt?: string;
  updatedAt?: string;
}

/** A product's chosen values, as the product APIs describe them. */
export interface ProductAttribute {
  name: string;
  slug: string;
  values: { _id: string; name: string; slug: string }[];
}

export const ATTRIBUTES_URL = `${BASE_URL_ADMIN}/attributes`;

export const getAttributesApi = () => ({
  api() {
    return axios
      .get<{ results: Attribute[] }>(ATTRIBUTES_URL)
      .then(({ data }) => data);
  },
  getKey() {
    return ["getAttributesApi"];
  },
});

/** Creates the attribute and value if they are new, else returns the old ones. */
export const quickCreateAttributeApi = (body: {
  attributeName: string;
  valueName?: string;
}) =>
  axios
    .post<{ result: { attribute: Attribute; valueId?: string } }>(
      `${ATTRIBUTES_URL}/quick`,
      body,
    )
    .then(({ data }) => data.result);

export const errorMessage = (error: unknown, fallback: string) =>
  (axios.isAxiosError(error) && error.response?.data?.message) || fallback;

/**
 * Deletes an attribute or a value. When products use it the server says how
 * many, and it goes only after a second yes. False means it was kept.
 */
export const deleteAttributeRecord = async (url: string, what: string) => {
  try {
    await axios.delete(url);
    return true;
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 409) throw error;
    const confirmed = await confirmDialog({
      title: `Delete ${what}?`,
      description: `It is used on ${error.response.data.inUse} product(s) and will be removed from them.`,
      confirmLabel: "Delete anyway",
      danger: true,
    });
    if (!confirmed) return false;
    await axios.delete(`${url}?force=true`);
    return true;
  }
};
