import type { RateRequest, RateQuote } from "../domain/rate";
export type CarrierCode = "UPS" | "FEDEX" | "USPS" | "DHL" | (string & {});
export interface RateOperation {
    getRates(request: RateRequest): Promise<RateQuote[]>;
}
export interface LabelOperation {
    createLabel(input: unknown): Promise<unknown>;
}
export interface TrackingOperation {
    track(input: unknown): Promise<unknown>;
}
export interface AddressValidationOperation {
    validateAddress(input: unknown): Promise<unknown>;
}
export interface CarrierOperations {
    rate?: RateOperation;
    label?: LabelOperation;
    tracking?: TrackingOperation;
    addressValidation?: AddressValidationOperation;
}
export interface Carrier {
    code: CarrierCode;
    operations: CarrierOperations;
}
