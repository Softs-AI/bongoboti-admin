import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export interface AwsFilesAndFoldersListResponse {
  success: boolean;
  folders: string[];
  files: any[];
  totalFolders: number;
  totalFiles: number;
}

export const getAwsFoldersAndFilesList = () => {
  return {
    api() {
      return axios
        .get<AwsFilesAndFoldersListResponse>(`${BASE_URL_ADMIN}/aws/list-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAwsFoldersAndFilesList`];
    },
  };
};

export interface FilesOfAFolderResponse {
  success: boolean;
  files: SingleFileOfAws[];
  totalImages: number;
}

export interface SingleFileOfAws {
  Key: string;
  Size: number;
  LastModified: string;
  type: "image" | "video" | "audio" | "gif" | "pdf" | "other";
}

export const getAwsFilesOfAFolder = (folderName: string) => {
  return {
    api() {
      return axios
        .get<FilesOfAFolderResponse>(
          `${BASE_URL_ADMIN}/aws/get-files/${folderName}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAwsFilesOfAFolder`];
    },
  };
};
