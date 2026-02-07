"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateQuoteSchema = exports.DeliveryEstimateSchema = exports.RateRequestSchema = exports.ServiceLevelSchema = void 0;
const zod_1 = require("zod");
const address_1 = require("./address");
const package_1 = require("./package");
exports.ServiceLevelSchema = zod_1.z.object({
    code: zod_1.z.string().trim().min(1),
    name: zod_1.z.string().trim().min(1).optional()
});
exports.RateRequestSchema = zod_1.z.object({
    origin: address_1.AddressSchema,
    destination: address_1.AddressSchema,
    packages: zod_1.z.array(package_1.PackageSchema).min(1),
    serviceLevel: exports.ServiceLevelSchema.optional()
});
exports.DeliveryEstimateSchema = zod_1.z.object({
    date: zod_1.z.string().trim().min(1).optional(),
    time: zod_1.z.string().trim().min(1).optional(),
    businessDays: zod_1.z.number().int().nonnegative().optional()
});
exports.RateQuoteSchema = zod_1.z.object({
    carrier: zod_1.z.string().trim().min(1),
    serviceCode: zod_1.z.string().trim().min(1),
    serviceName: zod_1.z.string().trim().min(1).optional(),
    totalCharge: zod_1.z.number().nonnegative(),
    currency: zod_1.z.string().trim().length(3),
    deliveryEstimate: exports.DeliveryEstimateSchema.optional()
});
