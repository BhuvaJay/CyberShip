"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeToArray = exports.UpsRateResponseSchema = exports.UpsErrorResponseSchema = exports.UpsOAuthTokenResponseSchema = void 0;
const zod_1 = require("zod");
const singletonOrArray = (schema) => zod_1.z.union([schema, zod_1.z.array(schema)]);
exports.UpsOAuthTokenResponseSchema = zod_1.z
    .object({
    access_token: zod_1.z.string().min(1),
    token_type: zod_1.z.string().min(1).optional(),
    issued_at: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]).optional(),
    expires_in: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]),
    scope: zod_1.z.string().optional(),
    status: zod_1.z.string().optional()
})
    .passthrough();
const UpsErrorItemSchema = zod_1.z
    .object({
    code: zod_1.z.string().optional(),
    message: zod_1.z.string().optional(),
    description: zod_1.z.string().optional()
})
    .passthrough();
exports.UpsErrorResponseSchema = zod_1.z
    .object({
    response: zod_1.z
        .object({
        errors: singletonOrArray(UpsErrorItemSchema).optional()
    })
        .passthrough()
        .optional(),
    errors: singletonOrArray(UpsErrorItemSchema).optional(),
    error: zod_1.z.string().optional(),
    error_description: zod_1.z.string().optional()
})
    .passthrough();
const UpsMonetarySchema = zod_1.z.object({
    CurrencyCode: zod_1.z.string().trim().length(3),
    MonetaryValue: zod_1.z.union([zod_1.z.string(), zod_1.z.number()])
});
const UpsServiceSchema = zod_1.z
    .object({
    Code: zod_1.z.string().min(1),
    Description: zod_1.z.string().optional()
})
    .passthrough();
const UpsServiceSummarySchema = zod_1.z
    .object({
    EstimatedArrival: zod_1.z
        .object({
        Arrival: zod_1.z
            .object({
            Date: zod_1.z.string().optional(),
            Time: zod_1.z.string().optional()
        })
            .passthrough()
            .optional(),
        BusinessDaysInTransit: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]).optional()
    })
        .passthrough()
        .optional()
})
    .passthrough();
const UpsRatedShipmentSchema = zod_1.z
    .object({
    Service: UpsServiceSchema.optional(),
    TotalCharges: UpsMonetarySchema.optional(),
    TotalChargesWithTaxes: UpsMonetarySchema.optional(),
    NegotiatedRateCharges: zod_1.z
        .object({
        TotalCharge: UpsMonetarySchema.optional(),
        TotalChargesWithTaxes: UpsMonetarySchema.optional()
    })
        .passthrough()
        .optional(),
    GuaranteedDaysToDelivery: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]).optional(),
    ScheduledDeliveryDate: zod_1.z.string().optional(),
    ScheduledDeliveryTime: zod_1.z.string().optional(),
    TimeInTransit: zod_1.z
        .object({
        ServiceSummary: singletonOrArray(UpsServiceSummarySchema).optional()
    })
        .passthrough()
        .optional(),
    GuaranteedDelivery: zod_1.z
        .object({
        BusinessDaysInTransit: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]).optional(),
        DeliveryByTime: zod_1.z.string().optional()
    })
        .passthrough()
        .optional()
})
    .passthrough();
const UpsRateResponseBodySchema = zod_1.z
    .object({
    Response: zod_1.z
        .object({
        ResponseStatus: zod_1.z
            .object({
            Code: zod_1.z.string().optional(),
            Description: zod_1.z.string().optional()
        })
            .passthrough()
            .optional(),
        Alert: singletonOrArray(zod_1.z
            .object({
            Code: zod_1.z.string().optional(),
            Description: zod_1.z.string().optional()
        })
            .passthrough()).optional()
    })
        .passthrough()
        .optional(),
    RatedShipment: singletonOrArray(UpsRatedShipmentSchema)
})
    .passthrough();
exports.UpsRateResponseSchema = zod_1.z
    .object({
    RateResponse: UpsRateResponseBodySchema
})
    .passthrough();
const normalizeToArray = (value) => {
    if (value === undefined || value === null) {
        return [];
    }
    return Array.isArray(value) ? value : [value];
};
exports.normalizeToArray = normalizeToArray;
