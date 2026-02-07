import { z } from "zod";
export interface UpsOAuthTokenResponse {
    access_token: string;
    token_type?: string;
    issued_at?: string | number;
    expires_in: string | number;
    scope?: string;
    status?: string;
}
export declare const UpsOAuthTokenResponseSchema: z.ZodType<UpsOAuthTokenResponse>;
export interface UpsErrorResponse {
    response?: {
        errors?: Array<{
            code?: string;
            message?: string;
            description?: string;
        }> | {
            code?: string;
            message?: string;
            description?: string;
        };
    };
    errors?: Array<{
        code?: string;
        message?: string;
        description?: string;
    }> | {
        code?: string;
        message?: string;
        description?: string;
    };
    error?: string;
    error_description?: string;
}
export declare const UpsErrorResponseSchema: z.ZodType<UpsErrorResponse>;
export interface UpsMonetary {
    CurrencyCode: string;
    MonetaryValue: string | number;
}
export interface UpsService {
    Code: string;
    Description?: string;
}
export interface UpsServiceSummary {
    EstimatedArrival?: {
        Arrival?: {
            Date?: string;
            Time?: string;
        };
        BusinessDaysInTransit?: string | number;
    };
}
export interface UpsRatedShipment {
    Service?: UpsService;
    TotalCharges?: UpsMonetary;
    TotalChargesWithTaxes?: UpsMonetary;
    NegotiatedRateCharges?: {
        TotalCharge?: UpsMonetary;
        TotalChargesWithTaxes?: UpsMonetary;
    };
    GuaranteedDaysToDelivery?: string | number;
    ScheduledDeliveryDate?: string;
    ScheduledDeliveryTime?: string;
    TimeInTransit?: {
        ServiceSummary?: UpsServiceSummary | UpsServiceSummary[];
    };
    GuaranteedDelivery?: {
        BusinessDaysInTransit?: string | number;
        DeliveryByTime?: string;
    };
}
export interface UpsRateResponseBody {
    Response?: {
        ResponseStatus?: {
            Code?: string;
            Description?: string;
        };
        Alert?: Array<{
            Code?: string;
            Description?: string;
        }> | {
            Code?: string;
            Description?: string;
        };
    };
    RatedShipment: UpsRatedShipment | UpsRatedShipment[];
}
export interface UpsRateResponse {
    RateResponse: UpsRateResponseBody;
}
export declare const UpsRateResponseSchema: z.ZodType<UpsRateResponse>;
export declare const normalizeToArray: <T>(value: T | T[] | undefined | null) => T[];
