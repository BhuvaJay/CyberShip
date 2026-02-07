export type ShippingErrorType = "AUTH_ERROR" | "RATE_LIMITED" | "VALIDATION_ERROR" | "NETWORK_ERROR" | "TIMEOUT" | "UPS_ERROR" | "UPSTREAM_ERROR" | "MALFORMED_RESPONSE";
export interface ShippingErrorParams {
    type: ShippingErrorType;
    message: string;
    carrier?: string;
    httpStatus?: number;
    details?: Record<string, unknown>;
    cause?: Error;
}
export declare class ShippingError extends Error {
    readonly type: ShippingErrorType;
    readonly carrier?: string;
    readonly httpStatus?: number;
    readonly details?: Record<string, unknown>;
    constructor(params: ShippingErrorParams);
}
export declare const isShippingError: (error: unknown) => error is ShippingError;
