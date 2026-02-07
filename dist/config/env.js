"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = exports.loadConfig = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const zod_1 = require("zod");
dotenv_1.default.config();
const RawEnvSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(["development", "test", "production"]).default("development"),
    HTTP_TIMEOUT_MS: zod_1.z.coerce.number().int().positive().default(10000),
    UPS_CLIENT_ID: zod_1.z.string().min(1, "UPS_CLIENT_ID is required"),
    UPS_CLIENT_SECRET: zod_1.z.string().min(1, "UPS_CLIENT_SECRET is required"),
    UPS_X_MERCHANT_ID: zod_1.z.string().min(1, "UPS_X_MERCHANT_ID is required"),
    UPS_SHIPPER_NUMBER: zod_1.z.string().min(1, "UPS_SHIPPER_NUMBER is required"),
    UPS_BASE_URL: zod_1.z.string().url().optional(),
    UPS_RATE_VERSION: zod_1.z.string().min(1).default("v2403"),
    UPS_TRANSACTION_SRC: zod_1.z.string().min(1).default("shipping-integration-service"),
    UPS_PICKUP_TYPE_CODE: zod_1.z.string().min(1).default("03"),
    UPS_CUSTOMER_CLASSIFICATION_CODE: zod_1.z.string().min(1).default("01")
});
const trimTrailingSlash = (value) => value.replace(/\/+$/, "");
const defaultUpsBaseUrlFor = (nodeEnv) => nodeEnv === "production" ? "https://onlinetools.ups.com" : "https://wwwcie.ups.com";
const loadConfig = (rawEnv = process.env) => {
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
exports.loadConfig = loadConfig;
exports.config = (0, exports.loadConfig)();
