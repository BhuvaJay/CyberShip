import { randomUUID } from "node:crypto";
import { ShippingError } from "../../domain/errors";
import { RateRequestSchema, type RateQuote, type RateRequest } from "../../domain/rate";
import { HttpClientError, type HttpClient } from "../../http/httpClient";
import type { RateOperation } from "../carrier";
import { mapRateRequestToUpsPayload, mapUpsResponseToRateQuotes } from "./upsMappers";
import { UpsAuthClient } from "./upsAuthClient";
import {
  UpsErrorResponseSchema,
  UpsRateResponseSchema,
  type UpsErrorResponse,
  type UpsRateResponse
} from "./upsSchemas";

export interface UpsRateConfig {
  baseUrl: string;
  rateVersion: string;
  transactionSrc: string;
  shipperNumber: string;
  pickupTypeCode: string;
  customerClassificationCode: string;
  timeoutMs: number;
}

const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, "");

const parseJson = (payload: string): unknown => JSON.parse(payload);

const extractUpsError = (body: unknown): UpsErrorResponse | undefined => {
  const parsed = UpsErrorResponseSchema.safeParse(body);
  return parsed.success ? parsed.data : undefined;
};

export class UpsRateClient implements RateOperation {
  public constructor(
    private readonly httpClient: HttpClient,
    private readonly authClient: UpsAuthClient,
    private readonly config: UpsRateConfig
  ) {}

  public async getRates(rateRequest: RateRequest): Promise<RateQuote[]> {
    const validated = RateRequestSchema.safeParse(rateRequest);
    if (!validated.success) {
      throw new ShippingError({
        type: "VALIDATION_ERROR",
        message: "Invalid rate request input",
        carrier: "UPS",
        details: {
          issues: validated.error.issues
        }
      });
    }

    const mapped = mapRateRequestToUpsPayload(validated.data, {
      shipperNumber: this.config.shipperNumber,
      pickupTypeCode: this.config.pickupTypeCode,
      customerClassificationCode: this.config.customerClassificationCode
    });

    const endpoint = `${trimTrailingSlash(this.config.baseUrl)}/api/rating/${
      this.config.rateVersion
    }/${mapped.requestOptionPath}`;

    return this.executeRateRequest(endpoint, mapped.payload);
  }

  private async executeRateRequest(endpoint: string, payload: unknown): Promise<RateQuote[]> {
    let accessToken = await this.authClient.getAccessToken();
    let retriedAfterAuthFailure = false;

    while (true) {
      let responseStatus: number;
      let responseBody: string;

      try {
        const response = await this.httpClient.request({
          method: "POST",
          url: endpoint,
          timeoutMs: this.config.timeoutMs,
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            transId: randomUUID(),
            transactionSrc: this.config.transactionSrc
          },
          jsonBody: payload
        });
        responseStatus = response.status;
        responseBody = response.bodyText;
      } catch (error) {
        if (error instanceof HttpClientError) {
          if (error.kind === "TIMEOUT") {
            throw new ShippingError({
              type: "TIMEOUT",
              message: "UPS rating request timed out",
              carrier: "UPS"
            });
          }

          throw new ShippingError({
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

  private handleRateResponse(status: number, rawBody: string): RateQuote[] {
    let jsonBody: unknown;
    try {
      jsonBody = parseJson(rawBody);
    } catch {
      throw new ShippingError({
        type: "MALFORMED_RESPONSE",
        message: "UPS rating response is not valid JSON",
        carrier: "UPS",
        httpStatus: status
      });
    }

    if (status >= 400) {
      const parsedError = extractUpsError(jsonBody);

      if (status === 401 || status === 403) {
        throw new ShippingError({
          type: "AUTH_ERROR",
          message: "UPS authentication failed for rating request",
          carrier: "UPS",
          httpStatus: status,
          details: { upsError: parsedError }
        });
      }

      if (status === 429) {
        throw new ShippingError({
          type: "RATE_LIMITED",
          message: "UPS rating endpoint rate limited",
          carrier: "UPS",
          httpStatus: status,
          details: { upsError: parsedError }
        });
      }

      throw new ShippingError({
        type: status >= 500 ? "UPSTREAM_ERROR" : "UPS_ERROR",
        message: "UPS rating request failed",
        carrier: "UPS",
        httpStatus: status,
        details: { upsError: parsedError }
      });
    }

    const parsedResponse = UpsRateResponseSchema.safeParse(jsonBody);
    if (!parsedResponse.success) {
      throw new ShippingError({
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

  private parseRateQuotes(response: UpsRateResponse): RateQuote[] {
    const responseStatusCode = response.RateResponse.Response?.ResponseStatus?.Code;
    if (responseStatusCode && responseStatusCode !== "1") {
      throw new ShippingError({
        type: "UPS_ERROR",
        message: "UPS rating response indicates failure",
        carrier: "UPS",
        details: {
          responseStatusCode,
          responseStatusDescription: response.RateResponse.Response?.ResponseStatus?.Description
        }
      });
    }

    const quotes = mapUpsResponseToRateQuotes(response.RateResponse);
    if (quotes.length === 0) {
      throw new ShippingError({
        type: "MALFORMED_RESPONSE",
        message: "UPS rating response did not contain any parsable rate quotes",
        carrier: "UPS"
      });
    }

    return quotes;
  }
}
