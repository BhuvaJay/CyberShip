import type { Carrier, CarrierCode } from "./carrier";
export declare class CarrierRegistry {
    private readonly carriers;
    register(carrier: Carrier): void;
    get(carrierCode: CarrierCode): Carrier | undefined;
}
