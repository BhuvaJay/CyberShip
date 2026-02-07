import type { Carrier, CarrierCode } from "./carrier";

export class CarrierRegistry {
  private readonly carriers = new Map<CarrierCode, Carrier>();

  public register(carrier: Carrier): void {
    this.carriers.set(carrier.code, carrier);
  }

  public get(carrierCode: CarrierCode): Carrier | undefined {
    return this.carriers.get(carrierCode);
  }
}
