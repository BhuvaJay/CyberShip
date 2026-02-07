import { z } from "zod";
import { AddressSchema } from "./address";
import { PackageSchema } from "./package";

export const ServiceLevelSchema = z.object({
  code: z.string().trim().min(1),
  name: z.string().trim().min(1).optional()
});

export const RateRequestSchema = z.object({
  origin: AddressSchema,
  destination: AddressSchema,
  packages: z.array(PackageSchema).min(1),
  serviceLevel: ServiceLevelSchema.optional()
});

export const DeliveryEstimateSchema = z.object({
  date: z.string().trim().min(1).optional(),
  time: z.string().trim().min(1).optional(),
  businessDays: z.number().int().nonnegative().optional()
});

export const RateQuoteSchema = z.object({
  carrier: z.string().trim().min(1),
  serviceCode: z.string().trim().min(1),
  serviceName: z.string().trim().min(1).optional(),
  totalCharge: z.number().nonnegative(),
  currency: z.string().trim().length(3),
  deliveryEstimate: DeliveryEstimateSchema.optional()
});

export type ServiceLevel = z.infer<typeof ServiceLevelSchema>;
export type RateRequest = z.infer<typeof RateRequestSchema>;
export type DeliveryEstimate = z.infer<typeof DeliveryEstimateSchema>;
export type RateQuote = z.infer<typeof RateQuoteSchema>;
