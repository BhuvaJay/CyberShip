import { z } from "zod";

export const WeightUnitSchema = z.enum(["LBS", "KGS"]);
export const DimensionUnitSchema = z.enum(["IN", "CM"]);

export const PackageWeightSchema = z.object({
  value: z.number().positive(),
  unit: WeightUnitSchema
});

export const PackageDimensionsSchema = z.object({
  length: z.number().positive(),
  width: z.number().positive(),
  height: z.number().positive(),
  unit: DimensionUnitSchema
});

export const PackageSchema = z.object({
  weight: PackageWeightSchema,
  dimensions: PackageDimensionsSchema.optional(),
  packagingCode: z.string().trim().min(1).max(5).optional()
});

export type Package = z.infer<typeof PackageSchema>;
