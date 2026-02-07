import { z } from "zod";
export declare const ServiceLevelSchema: z.ZodObject<{
    code: z.ZodString;
    name: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    code: string;
    name?: string | undefined;
}, {
    code: string;
    name?: string | undefined;
}>;
export declare const RateRequestSchema: z.ZodObject<{
    origin: z.ZodEffects<z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        addressLines: z.ZodArray<z.ZodString, "many">;
        city: z.ZodString;
        stateOrProvince: z.ZodOptional<z.ZodString>;
        postalCode: z.ZodString;
        countryCode: z.ZodEffects<z.ZodString, string, string>;
    }, "strip", z.ZodTypeAny, {
        addressLines: string[];
        city: string;
        postalCode: string;
        countryCode: string;
        name?: string | undefined;
        stateOrProvince?: string | undefined;
    }, {
        addressLines: string[];
        city: string;
        postalCode: string;
        countryCode: string;
        name?: string | undefined;
        stateOrProvince?: string | undefined;
    }>, {
        addressLines: string[];
        city: string;
        postalCode: string;
        countryCode: string;
        name?: string | undefined;
        stateOrProvince?: string | undefined;
    }, {
        addressLines: string[];
        city: string;
        postalCode: string;
        countryCode: string;
        name?: string | undefined;
        stateOrProvince?: string | undefined;
    }>;
    destination: z.ZodEffects<z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        addressLines: z.ZodArray<z.ZodString, "many">;
        city: z.ZodString;
        stateOrProvince: z.ZodOptional<z.ZodString>;
        postalCode: z.ZodString;
        countryCode: z.ZodEffects<z.ZodString, string, string>;
    }, "strip", z.ZodTypeAny, {
        addressLines: string[];
        city: string;
        postalCode: string;
        countryCode: string;
        name?: string | undefined;
        stateOrProvince?: string | undefined;
    }, {
        addressLines: string[];
        city: string;
        postalCode: string;
        countryCode: string;
        name?: string | undefined;
        stateOrProvince?: string | undefined;
    }>, {
        addressLines: string[];
        city: string;
        postalCode: string;
        countryCode: string;
        name?: string | undefined;
        stateOrProvince?: string | undefined;
    }, {
        addressLines: string[];
        city: string;
        postalCode: string;
        countryCode: string;
        name?: string | undefined;
        stateOrProvince?: string | undefined;
    }>;
    packages: z.ZodArray<z.ZodObject<{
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
    }>, "many">;
    serviceLevel: z.ZodOptional<z.ZodObject<{
        code: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        code: string;
        name?: string | undefined;
    }, {
        code: string;
        name?: string | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    origin: {
        addressLines: string[];
        city: string;
        postalCode: string;
        countryCode: string;
        name?: string | undefined;
        stateOrProvince?: string | undefined;
    };
    destination: {
        addressLines: string[];
        city: string;
        postalCode: string;
        countryCode: string;
        name?: string | undefined;
        stateOrProvince?: string | undefined;
    };
    packages: {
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
    }[];
    serviceLevel?: {
        code: string;
        name?: string | undefined;
    } | undefined;
}, {
    origin: {
        addressLines: string[];
        city: string;
        postalCode: string;
        countryCode: string;
        name?: string | undefined;
        stateOrProvince?: string | undefined;
    };
    destination: {
        addressLines: string[];
        city: string;
        postalCode: string;
        countryCode: string;
        name?: string | undefined;
        stateOrProvince?: string | undefined;
    };
    packages: {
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
    }[];
    serviceLevel?: {
        code: string;
        name?: string | undefined;
    } | undefined;
}>;
export declare const DeliveryEstimateSchema: z.ZodObject<{
    date: z.ZodOptional<z.ZodString>;
    time: z.ZodOptional<z.ZodString>;
    businessDays: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    date?: string | undefined;
    time?: string | undefined;
    businessDays?: number | undefined;
}, {
    date?: string | undefined;
    time?: string | undefined;
    businessDays?: number | undefined;
}>;
export declare const RateQuoteSchema: z.ZodObject<{
    carrier: z.ZodString;
    serviceCode: z.ZodString;
    serviceName: z.ZodOptional<z.ZodString>;
    totalCharge: z.ZodNumber;
    currency: z.ZodString;
    deliveryEstimate: z.ZodOptional<z.ZodObject<{
        date: z.ZodOptional<z.ZodString>;
        time: z.ZodOptional<z.ZodString>;
        businessDays: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        date?: string | undefined;
        time?: string | undefined;
        businessDays?: number | undefined;
    }, {
        date?: string | undefined;
        time?: string | undefined;
        businessDays?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    carrier: string;
    serviceCode: string;
    totalCharge: number;
    currency: string;
    serviceName?: string | undefined;
    deliveryEstimate?: {
        date?: string | undefined;
        time?: string | undefined;
        businessDays?: number | undefined;
    } | undefined;
}, {
    carrier: string;
    serviceCode: string;
    totalCharge: number;
    currency: string;
    serviceName?: string | undefined;
    deliveryEstimate?: {
        date?: string | undefined;
        time?: string | undefined;
        businessDays?: number | undefined;
    } | undefined;
}>;
export type ServiceLevel = z.infer<typeof ServiceLevelSchema>;
export type RateRequest = z.infer<typeof RateRequestSchema>;
export type DeliveryEstimate = z.infer<typeof DeliveryEstimateSchema>;
export type RateQuote = z.infer<typeof RateQuoteSchema>;
