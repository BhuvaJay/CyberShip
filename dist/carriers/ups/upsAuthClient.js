"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpsAuthClient = void 0;
const node_buffer_1 = require("node:buffer");
const errors_1 = require("../../domain/errors");
const httpClient_1 = require("../../http/httpClient");
const upsSchemas_1 = require("./upsSchemas");
const trimTrailingSlash = (value) => value.replace(/\/+$/, "");
const parseJson = (payload) => JSON.parse(payload);
const parseNumber = (value) => {
    if (value === undefined) {
        return undefined;
    }
    const parsed = typeof value === "number" ? value : Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
};
const extractUpsErrors = (body) => {
    const parsed = upsSchemas_1.UpsErrorResponseSchema.safeParse(body);
    return parsed.success ? parsed.data : undefined;
};
const toAuthError = (message, httpStatus, details) => new errors_1.ShippingError({
    type: "AUTH_ERROR",
    message,
    carrier: "UPS",
    httpStatus,
    details
});
class UpsAuthClient {
    httpClient;
    config;
    now;
    tokenCache;
    inflightTokenRequest;
    constructor(httpClient, config, now = () => Date.now()) {
        this.httpClient = httpClient;
        this.config = config;
        this.now = now;
    }
    clearTokenCache() {
        this.tokenCache = undefined;
    }
    async getAccessToken(forceRefresh = false) {
        if (!forceRefresh && this.tokenCache && this.tokenCache.expiresAtMs > this.now()) {
            return this.tokenCache.accessToken;
        }
        if (this.inflightTokenRequest) {
            const cached = await this.inflightTokenRequest;
            return cached.accessToken;
        }
        this.inflightTokenRequest = this.requestNewToken();
        try {
            const cached = await this.inflightTokenRequest;
            this.tokenCache = cached;
            return cached.accessToken;
        }
        finally {
            this.inflightTokenRequest = undefined;
        }
    }
    async requestNewToken() {
        const endpoint = `${trimTrailingSlash(this.config.baseUrl)}/security/v1/oauth/token`;
        const basicAuth = node_buffer_1.Buffer.from(`${this.config.clientId}:${this.config.clientSecret}`).toString("base64");
        let responseStatus;
        let responseBody;
        try {
            const response = await this.httpClient.request({
                method: "POST",
                url: endpoint,
                timeoutMs: this.config.timeoutMs,
                headers: {
                    Authorization: `Basic ${basicAuth}`,
                    "Content-Type": "application/x-www-form-urlencoded",
                    "x-merchant-id": this.config.merchantId
                },
                formBody: {
                    grant_type: "client_credentials"
                }
            });
            responseStatus = response.status;
            responseBody = response.bodyText;
        }
        catch (error) {
            if (error instanceof httpClient_1.HttpClientError) {
                if (error.kind === "TIMEOUT") {
                    throw new errors_1.ShippingError({
                        type: "TIMEOUT",
                        message: "UPS OAuth token request timed out",
                        carrier: "UPS"
                    });
                }
                throw new errors_1.ShippingError({
                    type: "NETWORK_ERROR",
                    message: "UPS OAuth token request failed due to network error",
                    carrier: "UPS",
                    details: {
                        error: error.message
                    }
                });
            }
            throw error;
        }
        let jsonBody;
        try {
            jsonBody = parseJson(responseBody);
        }
        catch {
            throw new errors_1.ShippingError({
                type: "MALFORMED_RESPONSE",
                message: "UPS OAuth token response is not valid JSON",
                carrier: "UPS",
                httpStatus: responseStatus
            });
        }
        if (responseStatus >= 400) {
            const parsedError = extractUpsErrors(jsonBody);
            if (responseStatus === 401 || responseStatus === 403) {
                throw toAuthError("UPS OAuth authentication failed", responseStatus, {
                    upsError: parsedError
                });
            }
            if (responseStatus === 429) {
                throw new errors_1.ShippingError({
                    type: "RATE_LIMITED",
                    message: "UPS OAuth token endpoint rate limited",
                    carrier: "UPS",
                    httpStatus: responseStatus,
                    details: { upsError: parsedError }
                });
            }
            throw new errors_1.ShippingError({
                type: responseStatus >= 500 ? "UPSTREAM_ERROR" : "UPS_ERROR",
                message: "UPS OAuth token request failed",
                carrier: "UPS",
                httpStatus: responseStatus,
                details: { upsError: parsedError }
            });
        }
        const parsedToken = upsSchemas_1.UpsOAuthTokenResponseSchema.safeParse(jsonBody);
        if (!parsedToken.success) {
            throw new errors_1.ShippingError({
                type: "MALFORMED_RESPONSE",
                message: "UPS OAuth token response schema mismatch",
                carrier: "UPS",
                httpStatus: responseStatus,
                details: {
                    issues: parsedToken.error.issues
                }
            });
        }
        return this.toCachedToken(parsedToken.data);
    }
    toCachedToken(token) {
        const nowMs = this.now();
        const issuedAtRaw = parseNumber(token.issued_at);
        const expiresInSeconds = parseNumber(token.expires_in);
        if (!expiresInSeconds || expiresInSeconds <= 0) {
            throw new errors_1.ShippingError({
                type: "MALFORMED_RESPONSE",
                message: "UPS OAuth token response has invalid expires_in",
                carrier: "UPS",
                details: { expiresIn: token.expires_in }
            });
        }
        const issuedAtMs = issuedAtRaw
            ? issuedAtRaw > 10_000_000_000 ? issuedAtRaw : issuedAtRaw * 1000
            : nowMs;
        // Refresh 30 seconds early to avoid near-expiry token use.
        const expiresAtMs = Math.max(issuedAtMs + expiresInSeconds * 1000 - 30_000, nowMs + 1_000);
        return {
            accessToken: token.access_token,
            expiresAtMs
        };
    }
}
exports.UpsAuthClient = UpsAuthClient;
