import { type HttpClient } from "../../http/httpClient";
export interface UpsAuthConfig {
    baseUrl: string;
    clientId: string;
    clientSecret: string;
    merchantId: string;
    timeoutMs: number;
}
export declare class UpsAuthClient {
    private readonly httpClient;
    private readonly config;
    private readonly now;
    private tokenCache?;
    private inflightTokenRequest?;
    constructor(httpClient: HttpClient, config: UpsAuthConfig, now?: () => number);
    clearTokenCache(): void;
    getAccessToken(forceRefresh?: boolean): Promise<string>;
    private requestNewToken;
    private toCachedToken;
}
