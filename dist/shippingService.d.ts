import type { CarrierCode } from "./carriers/carrier";
import { CarrierRegistry } from "./carriers/registry";
import { type RateQuote } from "./domain/rate";
export declare class ShippingService {
    private readonly registry;
    constructor(registry: CarrierRegistry);
    getRates(carrierCode: CarrierCode, rateRequestInput: unknown): Promise<RateQuote[]>;
}
