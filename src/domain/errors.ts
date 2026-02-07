export type ShippingErrorType =
  | "AUTH_ERROR"
  | "RATE_LIMITED"
  | "VALIDATION_ERROR"
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "UPS_ERROR"
  | "UPSTREAM_ERROR"
  | "MALFORMED_RESPONSE";

export interface ShippingErrorParams {
  type: ShippingErrorType;
  message: string;
  carrier?: string;
  httpStatus?: number;
  details?: Record<string, unknown>;
  cause?: Error;
}

export class ShippingError extends Error {
  public readonly type: ShippingErrorType;
  public readonly carrier?: string;
  public readonly httpStatus?: number;
  public readonly details?: Record<string, unknown>;

  public constructor(params: ShippingErrorParams) {
    super(params.message, { cause: params.cause });
    this.name = "ShippingError";
    this.type = params.type;
    this.carrier = params.carrier;
    this.httpStatus = params.httpStatus;
    this.details = params.details;
  }
}

export const isShippingError = (error: unknown): error is ShippingError => error instanceof ShippingError;
