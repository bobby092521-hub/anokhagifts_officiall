/**
 * Provider-neutral shipping adapter interface.
 * Domain/UI code must never call Shiprocket HTTP directly.
 */

export type ShippingAuthToken = {
  token: string;
  expiresAt: Date;
};

export type ServiceabilityInput = {
  pickupPostcode: string;
  deliveryPostcode: string;
  weightKg: number;
  cod: boolean;
  orderValueInr?: number;
  lengthCm?: number;
  breadthCm?: number;
  heightCm?: number;
};

export type CourierOption = {
  courierId: string;
  courierName: string;
  rateInr: number | null;
  etdDays: number | null;
  etdText: string | null;
  codAvailable: boolean;
};

export type ServiceabilityResult = {
  serviceable: boolean;
  couriers: CourierOption[];
  estimatedDeliveryMin: Date | null;
  estimatedDeliveryMax: Date | null;
  estimatedChargeInr: number | null;
  codAvailable: boolean;
  providerMessage?: string;
};

export type CreateShipmentInput = {
  idempotencyKey: string;
  orderNumber: string;
  orderDate: string;
  paymentMethod: "Prepaid" | "COD";
  subTotalInr: number;
  shippingChargesInr?: number;
  weightKg: number;
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
  pickupLocation: string;
  billingCustomerName: string;
  billingLastName?: string;
  billingAddress: string;
  billingAddress2?: string;
  billingCity: string;
  billingPincode: string;
  billingState: string;
  billingCountry?: string;
  billingEmail?: string;
  billingPhone: string;
  shippingIsBilling?: boolean;
  shippingCustomerName?: string;
  shippingAddress?: string;
  shippingAddress2?: string;
  shippingCity?: string;
  shippingPincode?: string;
  shippingState?: string;
  shippingCountry?: string;
  shippingEmail?: string;
  shippingPhone?: string;
  channelId?: string;
  items: Array<{
    name: string;
    sku: string;
    units: number;
    sellingPriceInr: number;
    hsn?: string;
  }>;
};

export type CreateShipmentResult = {
  providerOrderId: string;
  providerShipmentId: string | null;
  status: string;
  rawSummary?: string;
};

export type AssignAwbInput = {
  providerShipmentId: string;
  courierId?: string;
};

export type AssignAwbResult = {
  awbNumber: string;
  courierId: string | null;
  courierName: string | null;
  alreadyAssigned: boolean;
};

export type DocumentResult = {
  url: string | null;
  contentType: string;
  storageHint?: string;
};

export type SchedulePickupInput = {
  providerShipmentId: string;
  pickupDate: string; // YYYY-MM-DD
};

export type SchedulePickupResult = {
  pickupReference: string;
  scheduledAt: Date | null;
};

export type TrackingEvent = {
  providerEventId: string;
  status: string;
  location: string | null;
  description: string | null;
  eventAt: Date;
};

export type TrackingResult = {
  awb: string | null;
  currentStatus: string | null;
  events: TrackingEvent[];
};

export type CancelShipmentResult = {
  cancelled: boolean;
  message?: string;
};

export interface ShippingProvider {
  readonly name: string;
  authenticate(): Promise<ShippingAuthToken>;
  checkServiceability(input: ServiceabilityInput): Promise<ServiceabilityResult>;
  createShipment(input: CreateShipmentInput): Promise<CreateShipmentResult>;
  assignAwb(input: AssignAwbInput): Promise<AssignAwbResult>;
  generateLabel(providerShipmentId: string): Promise<DocumentResult>;
  generateManifest(providerShipmentIds: string[]): Promise<DocumentResult>;
  schedulePickup(input: SchedulePickupInput): Promise<SchedulePickupResult>;
  getTracking(awb: string): Promise<TrackingResult>;
  cancelShipment(providerShipmentId: string): Promise<CancelShipmentResult>;
}
