export interface GetHistoriesResponse {
  message: string;
  results: HistoryDetails[];
  status: boolean;
  total: number;
}

export interface HistoryDetails {
  _id: string;
  userDetails: UserDetailsOnHistory;
  title: string;
  descriptions: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface UserDetailsOnHistory {
  _id: string;
  name: string;
  email: string;
  role: string;
  mobileNumber: string;
}
