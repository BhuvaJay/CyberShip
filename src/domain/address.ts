import { z } from "zod";

export const AddressSchema = z
  .object({
    name: z.string().trim().min(1).max(60).optional(),
    addressLines: z.array(z.string().trim().min(1).max(35)).min(1).max(3),
    city: z.string().trim().min(1).max(30),
    stateOrProvince: z.string().trim().min(1).max(5).optional(),
    postalCode: z.string().trim().min(1).max(15),
    countryCode: z.string().trim().length(2).transform((value) => value.toUpperCase())
  })
  .superRefine((value, context) => {
    if (["US", "CA"].includes(value.countryCode) && !value.stateOrProvince) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "stateOrProvince is required for US/CA addresses",
        path: ["stateOrProvince"]
      });
    }
  });

export type Address = z.infer<typeof AddressSchema>;
