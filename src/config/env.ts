import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const RawEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  HTTP_TIMEOUT_MS: z.coerce.number().int().positive().default(10000),
  UPS_CLIENT_ID: z.string().min(1, "UPS_CLIENT_ID is required"),
  UPS_CLIENT_SECRET: z.string().min(1, "UPS_CLIENT_SECRET is required"),
  UPS_X_MERCHANT_ID: z.string().min(1, "UPS_X_MERCHANT_ID is required"),
  UPS_SHIPPER_NUMBER: z.string().min(1, "UPS_SHIPPER_NUMBER is required"),
  UPS_BASE_URL: z.string().url().optional(),
  UPS_RATE_VERSION: z.string().min(1).default("v2403"),
  UPS_TRANSACTION_SRC: z.string().min(1).default("shipping-integration-service"),
  UPS_PICKUP_TYPE_CODE: z.string().min(1).default("03"),
  UPS_CUSTOMER_CLASSIFICATION_CODE: z.string().min(1).default("01")
});

export interface AppConfig {
  nodeEnv: "development" | "test" | "production";
  httpTimeoutMs: number;
  ups: {
    clientId: string;
    clientSecret: string;
    merchantId: string;
    shipperNumber: string;
    baseUrl: string;
    rateVersion: string;
    transactionSrc: string;
    pickupTypeCode: string;
    customerClassificationCode: string;
  };
}

const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, "");

const defaultUpsBaseUrlFor = (nodeEnv: AppConfig["nodeEnv"]): string =>
  nodeEnv === "production" ? "https://onlinetools.ups.com" : "https://wwwcie.ups.com";

export const loadConfig = (rawEnv: NodeJS.ProcessEnv = process.env): AppConfig => {
  const parsed = RawEnvSchema.parse(rawEnv);
  const baseUrl = trimTrailingSlash(parsed.UPS_BASE_URL ?? defaultUpsBaseUrlFor(parsed.NODE_ENV));

  return {
    nodeEnv: parsed.NODE_ENV,
    httpTimeoutMs: parsed.HTTP_TIMEOUT_MS,
    ups: {
      clientId: parsed.UPS_CLIENT_ID,
      clientSecret: parsed.UPS_CLIENT_SECRET,
      merchantId: parsed.UPS_X_MERCHANT_ID,
      shipperNumber: parsed.UPS_SHIPPER_NUMBER,
      baseUrl,
      rateVersion: parsed.UPS_RATE_VERSION,
      transactionSrc: parsed.UPS_TRANSACTION_SRC,
      pickupTypeCode: parsed.UPS_PICKUP_TYPE_CODE,
      customerClassificationCode: parsed.UPS_CUSTOMER_CLASSIFICATION_CODE
    }
  };
};

export const config = loadConfig();
