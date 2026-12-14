import { BASE_URL_ADMIN } from "@/environment/environment";
import { GetHistoriesResponse } from "@/Types/historyTypes";
import axios from "axios";

interface RequestType {
  page: string;
  title?: string;
  userId?: string;
  date?: string;
}
export const getAdminHistoryListApi = ({
  page,
  title,
  userId,
  date,
}: RequestType) => {
  // const queryParams = new URLSearchParams();

  return {
    api() {
      return axios
        .get<GetHistoriesResponse>(
          `${BASE_URL_ADMIN}/history/get-all?page=${page}&title=${title ?? undefined}&userId=${userId ?? undefined}&date=${date ?? undefined}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminHistoryListApi`, page, title, userId, date];
    },
  };
};
