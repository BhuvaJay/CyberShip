"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PackageSchema = exports.PackageDimensionsSchema = exports.PackageWeightSchema = exports.DimensionUnitSchema = exports.WeightUnitSchema = void 0;
const zod_1 = require("zod");
exports.WeightUnitSchema = zod_1.z.enum(["LBS", "KGS"]);
exports.DimensionUnitSchema = zod_1.z.enum(["IN", "CM"]);
exports.PackageWeightSchema = zod_1.z.object({
    value: zod_1.z.number().positive(),
    unit: exports.WeightUnitSchema
});
exports.PackageDimensionsSchema = zod_1.z.object({
    length: zod_1.z.number().positive(),
    width: zod_1.z.number().positive(),
    height: zod_1.z.number().positive(),
    unit: exports.DimensionUnitSchema
});
exports.PackageSchema = zod_1.z.object({
    weight: exports.PackageWeightSchema,
    dimensions: exports.PackageDimensionsSchema.optional(),
    packagingCode: zod_1.z.string().trim().min(1).max(5).optional()
});
