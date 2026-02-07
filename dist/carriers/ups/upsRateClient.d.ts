import { type RateQuote, type RateRequest } from "../../domain/rate";
import { type HttpClient } from "../../http/httpClient";
import type { RateOperation } from "../carrier";
import { UpsAuthClient } from "./upsAuthClient";
export interface UpsRateConfig {
    baseUrl: string;
    rateVersion: string;
    transactionSrc: string;
    shipperNumber: string;
    pickupTypeCode: string;
    customerClassificationCode: string;
    timeoutMs: number;
}
export declare class UpsRateClient implements RateOperation {
    private readonly httpClient;
    private readonly authClient;
    private readonly config;
    constructor(httpClient: HttpClient, authClient: UpsAuthClient, config: UpsRateConfig);
    getRates(rateRequest: RateRequest): Promise<RateQuote[]>;
    private executeRateRequest;
    private handleRateResponse;
    private parseRateQuotes;
}
