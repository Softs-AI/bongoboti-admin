export interface AddressParseResponse {
  message: string;
  result: ParsedAddress;
  success: boolean;
}

export interface ParsedAddress {
  hub_id: number;
  hub_name: string;
  area_id: number;
  area_name: string;
  zone_id: number;
  zone_name: string;
  is_implicit: boolean;
  district_id: number;
  district_name: string;
  score: number;
  debug_info: any;
}
