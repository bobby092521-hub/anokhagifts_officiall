/** Raw Shiprocket API shapes — keep out of domain/UI. */

export type ShiprocketLoginResponse = {
  token?: string;
  company_id?: number;
  [key: string]: unknown;
};

export type ShiprocketCourierCompany = {
  courier_company_id?: number | string;
  courier_name?: string;
  rate?: number | string;
  etd?: string;
  etd_hours?: number;
  cod?: number | boolean;
  freight_charge?: number;
  [key: string]: unknown;
};

export type ShiprocketServiceabilityResponse = {
  status?: number | string;
  data?: {
    available_courier_companies?: ShiprocketCourierCompany[];
    [key: string]: unknown;
  };
  message?: string;
  [key: string]: unknown;
};

export type ShiprocketCreateOrderResponse = {
  order_id?: number | string;
  shipment_id?: number | string;
  status?: string;
  status_code?: number;
  onboarding_completed_now?: number;
  awb_code?: string | null;
  courier_company_id?: string | number | null;
  courier_name?: string | null;
  [key: string]: unknown;
};

export type ShiprocketAwbResponse = {
  awb_assign_status?: number;
  response?: {
    data?: {
      awb_code?: string;
      courier_company_id?: number | string;
      courier_name?: string;
      [key: string]: unknown;
    };
    [key: string]: unknown;
  };
  message?: string;
  [key: string]: unknown;
};

export type ShiprocketLabelResponse = {
  label_created?: number;
  label_url?: string;
  response?: string;
  [key: string]: unknown;
};

export type ShiprocketManifestResponse = {
  manifest_url?: string;
  [key: string]: unknown;
};

export type ShiprocketPickupResponse = {
  pickup_status?: number;
  response?: {
    pickup_token_number?: string | number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

export type ShiprocketTrackingScan = {
  date?: string;
  activity?: string;
  location?: string;
  status?: string;
  sr_status?: string;
  sr_status_label?: string;
  [key: string]: unknown;
};

export type ShiprocketTrackingResponse = {
  tracking_data?: {
    track_status?: number;
    shipment_status?: number | string;
    shipment_track?: Array<{
      awb_code?: string;
      current_status?: string;
      [key: string]: unknown;
    }>;
    shipment_track_activities?: ShiprocketTrackingScan[];
    [key: string]: unknown;
  };
  [key: string]: unknown;
};
