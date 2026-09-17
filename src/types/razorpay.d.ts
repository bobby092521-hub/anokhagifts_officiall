declare module "razorpay" {
  export default class Razorpay {
    constructor(options: { key_id: string; key_secret: string });
    orders: {
      create: (options: {
        amount: number;
        currency: string;
        receipt?: string;
        notes?: Record<string, string>;
      }) => Promise<{
        id: string;
        amount: number | string;
        currency: string;
        receipt?: string;
        status?: string;
      }>;
      fetch: (id: string) => Promise<{
        id: string;
        amount?: number | string;
        currency?: string;
        status?: string;
      }>;
    };
  }
}
