import type { CarrierCode } from "./carriers/carrier";
import { CarrierRegistry } from "./carriers/registry";
import { ShippingError } from "./domain/errors";
import { RateRequestSchema, type RateQuote } from "./domain/rate";

export class ShippingService {
  public constructor(private readonly registry: CarrierRegistry) {}

  public async getRates(carrierCode: CarrierCode, rateRequestInput: unknown): Promise<RateQuote[]> {
    const parsedRequest = RateRequestSchema.safeParse(rateRequestInput);
    if (!parsedRequest.success) {
      throw new ShippingError({
        type: "VALIDATION_ERROR",
        message: "Invalid rate request input",
        details: {
          issues: parsedRequest.error.issues
        }
      });
    }

    const carrier = this.registry.get(carrierCode);
    if (!carrier) {
      throw new ShippingError({
        type: "VALIDATION_ERROR",
        message: `Carrier '${carrierCode}' is not registered`,
        details: { carrierCode }
      });
    }

    if (!carrier.operations.rate) {
      throw new ShippingError({
        type: "VALIDATION_ERROR",
        message: `Carrier '${carrierCode}' does not support rate shopping`,
        details: { carrierCode }
      });
    }

    return carrier.operations.rate.getRates(parsedRequest.data);
  }
}
