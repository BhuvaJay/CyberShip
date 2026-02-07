"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddressSchema = void 0;
const zod_1 = require("zod");
exports.AddressSchema = zod_1.z
    .object({
    name: zod_1.z.string().trim().min(1).max(60).optional(),
    addressLines: zod_1.z.array(zod_1.z.string().trim().min(1).max(35)).min(1).max(3),
    city: zod_1.z.string().trim().min(1).max(30),
    stateOrProvince: zod_1.z.string().trim().min(1).max(5).optional(),
    postalCode: zod_1.z.string().trim().min(1).max(15),
    countryCode: zod_1.z.string().trim().length(2).transform((value) => value.toUpperCase())
})
    .superRefine((value, context) => {
    if (["US", "CA"].includes(value.countryCode) && !value.stateOrProvince) {
        context.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: "stateOrProvince is required for US/CA addresses",
            path: ["stateOrProvince"]
        });
    }
});
