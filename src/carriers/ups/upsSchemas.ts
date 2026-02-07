import { z } from "zod";

const singletonOrArray = <SchemaType extends z.ZodTypeAny>(schema: SchemaType) =>
  z.union([schema, z.array(schema)]);

export interface UpsOAuthTokenResponse {
  access_token: string;
  token_type?: string;
  issued_at?: string | number;
  expires_in: string | number;
  scope?: string;
  status?: string;
}

export const UpsOAuthTokenResponseSchema: z.ZodType<UpsOAuthTokenResponse> = z
  .object({
    access_token: z.string().min(1),
    token_type: z.string().min(1).optional(),
    issued_at: z.union([z.string(), z.number()]).optional(),
    expires_in: z.union([z.string(), z.number()]),
    scope: z.string().optional(),
    status: z.string().optional()
  })
  .passthrough();

export interface UpsErrorResponse {
  response?: {
    errors?:
      | Array<{
          code?: string;
          message?: string;
          description?: string;
        }>
      | {
          code?: string;
          message?: string;
          description?: string;
        };
  };
  errors?:
    | Array<{
        code?: string;
        message?: string;
        description?: string;
      }>
    | {
        code?: string;
        message?: string;
        description?: string;
      };
  error?: string;
  error_description?: string;
}

const UpsErrorItemSchema = z
  .object({
    code: z.string().optional(),
    message: z.string().optional(),
    description: z.string().optional()
  })
  .passthrough();

export const UpsErrorResponseSchema: z.ZodType<UpsErrorResponse> = z
  .object({
    response: z
      .object({
        errors: singletonOrArray(UpsErrorItemSchema).optional()
      })
      .passthrough()
      .optional(),
    errors: singletonOrArray(UpsErrorItemSchema).optional(),
    error: z.string().optional(),
    error_description: z.string().optional()
  })
  .passthrough();

export interface UpsMonetary {
  CurrencyCode: string;
  MonetaryValue: string | number;
}

export interface UpsService {
  Code: string;
  Description?: string;
}

export interface UpsServiceSummary {
  EstimatedArrival?: {
    Arrival?: {
      Date?: string;
      Time?: string;
    };
    BusinessDaysInTransit?: string | number;
  };
}

export interface UpsRatedShipment {
  Service?: UpsService;
  TotalCharges?: UpsMonetary;
  TotalChargesWithTaxes?: UpsMonetary;
  NegotiatedRateCharges?: {
    TotalCharge?: UpsMonetary;
    TotalChargesWithTaxes?: UpsMonetary;
  };
  GuaranteedDaysToDelivery?: string | number;
  ScheduledDeliveryDate?: string;
  ScheduledDeliveryTime?: string;
  TimeInTransit?: {
    ServiceSummary?: UpsServiceSummary | UpsServiceSummary[];
  };
  GuaranteedDelivery?: {
    BusinessDaysInTransit?: string | number;
    DeliveryByTime?: string;
  };
}

export interface UpsRateResponseBody {
  Response?: {
    ResponseStatus?: {
      Code?: string;
      Description?: string;
    };
    Alert?:
      | Array<{
          Code?: string;
          Description?: string;
        }>
      | {
          Code?: string;
          Description?: string;
        };
  };
  RatedShipment: UpsRatedShipment | UpsRatedShipment[];
}

export interface UpsRateResponse {
  RateResponse: UpsRateResponseBody;
}

const UpsMonetarySchema: z.ZodType<UpsMonetary> = z.object({
  CurrencyCode: z.string().trim().length(3),
  MonetaryValue: z.union([z.string(), z.number()])
});

const UpsServiceSchema: z.ZodType<UpsService> = z
  .object({
    Code: z.string().min(1),
    Description: z.string().optional()
  })
  .passthrough();

const UpsServiceSummarySchema: z.ZodType<UpsServiceSummary> = z
  .object({
    EstimatedArrival: z
      .object({
        Arrival: z
          .object({
            Date: z.string().optional(),
            Time: z.string().optional()
          })
          .passthrough()
          .optional(),
        BusinessDaysInTransit: z.union([z.string(), z.number()]).optional()
      })
      .passthrough()
      .optional()
  })
  .passthrough();

const UpsRatedShipmentSchema: z.ZodType<UpsRatedShipment> = z
  .object({
    Service: UpsServiceSchema.optional(),
    TotalCharges: UpsMonetarySchema.optional(),
    TotalChargesWithTaxes: UpsMonetarySchema.optional(),
    NegotiatedRateCharges: z
      .object({
        TotalCharge: UpsMonetarySchema.optional(),
        TotalChargesWithTaxes: UpsMonetarySchema.optional()
      })
      .passthrough()
      .optional(),
    GuaranteedDaysToDelivery: z.union([z.string(), z.number()]).optional(),
    ScheduledDeliveryDate: z.string().optional(),
    ScheduledDeliveryTime: z.string().optional(),
    TimeInTransit: z
      .object({
        ServiceSummary: singletonOrArray(UpsServiceSummarySchema).optional()
      })
      .passthrough()
      .optional(),
    GuaranteedDelivery: z
      .object({
        BusinessDaysInTransit: z.union([z.string(), z.number()]).optional(),
        DeliveryByTime: z.string().optional()
      })
      .passthrough()
      .optional()
  })
  .passthrough();

const UpsRateResponseBodySchema: z.ZodType<UpsRateResponseBody> = z
  .object({
    Response: z
      .object({
        ResponseStatus: z
          .object({
            Code: z.string().optional(),
            Description: z.string().optional()
          })
          .passthrough()
          .optional(),
        Alert: singletonOrArray(
          z
            .object({
              Code: z.string().optional(),
              Description: z.string().optional()
            })
            .passthrough()
        ).optional()
      })
      .passthrough()
      .optional(),
    RatedShipment: singletonOrArray(UpsRatedShipmentSchema)
  })
  .passthrough();

export const UpsRateResponseSchema: z.ZodType<UpsRateResponse> = z
  .object({
    RateResponse: UpsRateResponseBodySchema
  })
  .passthrough();

export const normalizeToArray = <T>(value: T | T[] | undefined | null): T[] => {
  if (value === undefined || value === null) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
};
