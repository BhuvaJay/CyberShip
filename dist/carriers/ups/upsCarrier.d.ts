import type { Carrier } from "../carrier";
import type { UpsRateClient } from "./upsRateClient";
export declare class UpsCarrier implements Carrier {
    private readonly rateClient;
    readonly code: "UPS";
    constructor(rateClient: UpsRateClient);
    readonly operations: {
        rate: {
            getRates: (request: Parameters<UpsRateClient["getRates"]>[0]) => Promise<{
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
            }[]>;
        };
    };
}
