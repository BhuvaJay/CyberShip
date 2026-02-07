export interface AppConfig {
    nodeEnv: "development" | "test" | "production";
    httpTimeoutMs: number;
    ups: {
        clientId: string;
        clientSecret: string;
        merchantId: string;
        shipperNumber: string;
        baseUrl: string;
        rateVersion: string;
        transactionSrc: string;
        pickupTypeCode: string;
        customerClassificationCode: string;
    };
}
export declare const loadConfig: (rawEnv?: NodeJS.ProcessEnv) => AppConfig;
export declare const config: AppConfig;
