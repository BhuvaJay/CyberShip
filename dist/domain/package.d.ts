import { z } from "zod";
export declare const WeightUnitSchema: z.ZodEnum<["LBS", "KGS"]>;
export declare const DimensionUnitSchema: z.ZodEnum<["IN", "CM"]>;
export declare const PackageWeightSchema: z.ZodObject<{
    value: z.ZodNumber;
    unit: z.ZodEnum<["LBS", "KGS"]>;
}, "strip", z.ZodTypeAny, {
    value: number;
    unit: "LBS" | "KGS";
}, {
    value: number;
    unit: "LBS" | "KGS";
}>;
export declare const PackageDimensionsSchema: z.ZodObject<{
    length: z.ZodNumber;
    width: z.ZodNumber;
    height: z.ZodNumber;
    unit: z.ZodEnum<["IN", "CM"]>;
}, "strip", z.ZodTypeAny, {
    length: number;
    unit: "IN" | "CM";
    width: number;
    height: number;
}, {
    length: number;
    unit: "IN" | "CM";
    width: number;
    height: number;
}>;
export declare const PackageSchema: z.ZodObject<{
    weight: z.ZodObject<{
        value: z.ZodNumber;
        unit: z.ZodEnum<["LBS", "KGS"]>;
    }, "strip", z.ZodTypeAny, {
        value: number;
        unit: "LBS" | "KGS";
    }, {
        value: number;
        unit: "LBS" | "KGS";
    }>;
    dimensions: z.ZodOptional<z.ZodObject<{
        length: z.ZodNumber;
        width: z.ZodNumber;
        height: z.ZodNumber;
        unit: z.ZodEnum<["IN", "CM"]>;
    }, "strip", z.ZodTypeAny, {
        length: number;
        unit: "IN" | "CM";
        width: number;
        height: number;
    }, {
        length: number;
        unit: "IN" | "CM";
        width: number;
        height: number;
    }>>;
    packagingCode: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    weight: {
        value: number;
        unit: "LBS" | "KGS";
    };
    dimensions?: {
        length: number;
        unit: "IN" | "CM";
        width: number;
        height: number;
    } | undefined;
    packagingCode?: string | undefined;
}, {
    weight: {
        value: number;
        unit: "LBS" | "KGS";
    };
    dimensions?: {
        length: number;
        unit: "IN" | "CM";
        width: number;
        height: number;
    } | undefined;
    packagingCode?: string | undefined;
}>;
export type Package = z.infer<typeof PackageSchema>;
