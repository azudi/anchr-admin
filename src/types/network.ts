export interface Network {
  id?: string;
  _id?: string;
  name: string;
  provider: string;
  isDataActive: boolean;
  isAirtimeActive: boolean;
  networkLogo: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface NetworkListResponse {
  data: Network[];
}
