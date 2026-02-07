import { z } from "zod";
export declare const AddressSchema: z.ZodEffects<z.ZodObject<{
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
export type Address = z.infer<typeof AddressSchema>;
