"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpsRateClient = void 0;
const node_crypto_1 = require("node:crypto");
const errors_1 = require("../../domain/errors");
const rate_1 = require("../../domain/rate");
const httpClient_1 = require("../../http/httpClient");
const upsMappers_1 = require("./upsMappers");
const upsSchemas_1 = require("./upsSchemas");
const trimTrailingSlash = (value) => value.replace(/\/+$/, "");
const parseJson = (payload) => JSON.parse(payload);
const extractUpsError = (body) => {
    const parsed = upsSchemas_1.UpsErrorResponseSchema.safeParse(body);
    return parsed.success ? parsed.data : undefined;
};
class UpsRateClient {
    httpClient;
    authClient;
    config;
    constructor(httpClient, authClient, config) {
        this.httpClient = httpClient;
        this.authClient = authClient;
        this.config = config;
    }
    async getRates(rateRequest) {
        const validated = rate_1.RateRequestSchema.safeParse(rateRequest);
        if (!validated.success) {
            throw new errors_1.ShippingError({
                type: "VALIDATION_ERROR",
                message: "Invalid rate request input",
                carrier: "UPS",
                details: {
                    issues: validated.error.issues
                }
            });
        }
        const mapped = (0, upsMappers_1.mapRateRequestToUpsPayload)(validated.data, {
            shipperNumber: this.config.shipperNumber,
            pickupTypeCode: this.config.pickupTypeCode,
            customerClassificationCode: this.config.customerClassificationCode
        });
        const endpoint = `${trimTrailingSlash(this.config.baseUrl)}/api/rating/${this.config.rateVersion}/${mapped.requestOptionPath}`;
        return this.executeRateRequest(endpoint, mapped.payload);
    }
    async executeRateRequest(endpoint, payload) {
        let accessToken = await this.authClient.getAccessToken();
        let retriedAfterAuthFailure = false;
        while (true) {
            let responseStatus;
            let responseBody;
            try {
                const response = await this.httpClient.request({
                    method: "POST",
                    url: endpoint,
                    timeoutMs: this.config.timeoutMs,
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json",
                        transId: (0, node_crypto_1.randomUUID)(),
                        transactionSrc: this.config.transactionSrc
                    },
                    jsonBody: payload
                });
                responseStatus = response.status;
                responseBody = response.bodyText;
            }
            catch (error) {
                if (error instanceof httpClient_1.HttpClientError) {
                    if (error.kind === "TIMEOUT") {
                        throw new errors_1.ShippingError({
                            type: "TIMEOUT",
                            message: "UPS rating request timed out",
                            carrier: "UPS"
                        });
                    }
                    throw new errors_1.ShippingError({
                        type: "NETWORK_ERROR",
                        message: "UPS rating request failed due to network error",
                        carrier: "UPS",
                        details: {
                            error: error.message
                        }
                    });
                }
                throw error;
            }
            if (responseStatus === 401 && !retriedAfterAuthFailure) {
                retriedAfterAuthFailure = true;
                accessToken = await this.authClient.getAccessToken(true);
                continue;
            }
            return this.handleRateResponse(responseStatus, responseBody);
        }
    }
    handleRateResponse(status, rawBody) {
        let jsonBody;
        try {
            jsonBody = parseJson(rawBody);
        }
        catch {
            throw new errors_1.ShippingError({
                type: "MALFORMED_RESPONSE",
                message: "UPS rating response is not valid JSON",
                carrier: "UPS",
                httpStatus: status
            });
        }
        if (status >= 400) {
            const parsedError = extractUpsError(jsonBody);
            if (status === 401 || status === 403) {
                throw new errors_1.ShippingError({
                    type: "AUTH_ERROR",
                    message: "UPS authentication failed for rating request",
                    carrier: "UPS",
                    httpStatus: status,
                    details: { upsError: parsedError }
                });
            }
            if (status === 429) {
                throw new errors_1.ShippingError({
                    type: "RATE_LIMITED",
                    message: "UPS rating endpoint rate limited",
                    carrier: "UPS",
                    httpStatus: status,
                    details: { upsError: parsedError }
                });
            }
            throw new errors_1.ShippingError({
                type: status >= 500 ? "UPSTREAM_ERROR" : "UPS_ERROR",
                message: "UPS rating request failed",
                carrier: "UPS",
                httpStatus: status,
                details: { upsError: parsedError }
            });
        }
        const parsedResponse = upsSchemas_1.UpsRateResponseSchema.safeParse(jsonBody);
        if (!parsedResponse.success) {
            throw new errors_1.ShippingError({
                type: "MALFORMED_RESPONSE",
                message: "UPS rating response schema mismatch",
                carrier: "UPS",
                httpStatus: status,
                details: {
                    issues: parsedResponse.error.issues
                }
            });
        }
        return this.parseRateQuotes(parsedResponse.data);
    }
    parseRateQuotes(response) {
        const responseStatusCode = response.RateResponse.Response?.ResponseStatus?.Code;
        if (responseStatusCode && responseStatusCode !== "1") {
            throw new errors_1.ShippingError({
                type: "UPS_ERROR",
                message: "UPS rating response indicates failure",
                carrier: "UPS",
                details: {
                    responseStatusCode,
                    responseStatusDescription: response.RateResponse.Response?.ResponseStatus?.Description
                }
            });
        }
        const quotes = (0, upsMappers_1.mapUpsResponseToRateQuotes)(response.RateResponse);
        if (quotes.length === 0) {
            throw new errors_1.ShippingError({
                type: "MALFORMED_RESPONSE",
                message: "UPS rating response did not contain any parsable rate quotes",
                carrier: "UPS"
            });
        }
        return quotes;
    }
}
exports.UpsRateClient = UpsRateClient;
