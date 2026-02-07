import type { Carrier } from "../carrier";
import type { UpsRateClient } from "./upsRateClient";

export class UpsCarrier implements Carrier {
  public readonly code = "UPS" as const;

  public constructor(private readonly rateClient: UpsRateClient) {}

  public readonly operations = {
    rate: {
      getRates: (request: Parameters<UpsRateClient["getRates"]>[0]) => this.rateClient.getRates(request)
    }
  };
}
