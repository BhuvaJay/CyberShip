import type { RateQuote, RateRequest } from "../../domain/rate";
import { type UpsRateResponseBody } from "./upsSchemas";
export interface UpsRateMapperConfig {
    shipperNumber: string;
    pickupTypeCode: string;
    customerClassificationCode: string;
}
export interface UpsAddress {
    AddressLine: string[];
    City: string;
    StateProvinceCode?: string;
    PostalCode: string;
    CountryCode: string;
}
export interface UpsParty {
    Name?: string;
    ShipperNumber?: string;
    Address: UpsAddress;
}
export interface UpsPackage {
    PackagingType: {
        Code: string;
        Description: string;
    };
    Dimensions?: {
        UnitOfMeasurement: {
            Code: "IN" | "CM";
            Description: string;
        };
        Length: string;
        Width: string;
        Height: string;
    };
    PackageWeight: {
        UnitOfMeasurement: {
            Code: "LBS" | "KGS";
            Description: string;
        };
        Weight: string;
    };
}
export interface UpsRateRequestPayload {
    RateRequest: {
        Request: {
            RequestOption: "Shop" | "Rate";
            TransactionReference: {
                CustomerContext: string;
            };
        };
        PickupType: {
            Code: string;
        };
        CustomerClassification: {
            Code: string;
        };
        Shipment: {
            Shipper: UpsParty;
            ShipTo: UpsParty;
            ShipFrom: UpsParty;
            PaymentDetails: {
                ShipmentCharge: Array<{
                    Type: "01";
                    BillShipper: {
                        AccountNumber: string;
                    };
                }>;
            };
            Service?: {
                Code: string;
            };
            Package: UpsPackage[];
        };
    };
}
export interface UpsMappedRequest {
    requestOptionPath: "shop" | "rate";
    payload: UpsRateRequestPayload;
}
export declare const mapRateRequestToUpsPayload: (request: RateRequest, config: UpsRateMapperConfig) => UpsMappedRequest;
export declare const mapUpsResponseToRateQuotes: (response: UpsRateResponseBody) => RateQuote[];
