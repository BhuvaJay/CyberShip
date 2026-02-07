import { Buffer } from "node:buffer";
import { ShippingError } from "../../domain/errors";
import { HttpClientError, type HttpClient } from "../../http/httpClient";
import {
  UpsErrorResponseSchema,
  UpsOAuthTokenResponseSchema,
  type UpsErrorResponse,
  type UpsOAuthTokenResponse
} from "./upsSchemas";

export interface UpsAuthConfig {
  baseUrl: string;
  clientId: string;
  clientSecret: string;
  merchantId: string;
  timeoutMs: number;
}

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
}

const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, "");

const parseJson = (payload: string): unknown => JSON.parse(payload);

const parseNumber = (value: string | number | undefined): number | undefined => {
  if (value === undefined) {
    return undefined;
  }
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const extractUpsErrors = (body: unknown): UpsErrorResponse | undefined => {
  const parsed = UpsErrorResponseSchema.safeParse(body);
  return parsed.success ? parsed.data : undefined;
};

const toAuthError = (
  message: string,
  httpStatus?: number,
  details?: Record<string, unknown>
): ShippingError =>
  new ShippingError({
    type: "AUTH_ERROR",
    message,
    carrier: "UPS",
    httpStatus,
    details
  });

export class UpsAuthClient {
  private tokenCache?: CachedToken;
  private inflightTokenRequest?: Promise<CachedToken>;

  public constructor(
    private readonly httpClient: HttpClient,
    private readonly config: UpsAuthConfig,
    private readonly now: () => number = () => Date.now()
  ) {}

  public clearTokenCache(): void {
    this.tokenCache = undefined;
  }

  public async getAccessToken(forceRefresh = false): Promise<string> {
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
    } finally {
      this.inflightTokenRequest = undefined;
    }
  }

  private async requestNewToken(): Promise<CachedToken> {
    const endpoint = `${trimTrailingSlash(this.config.baseUrl)}/security/v1/oauth/token`;
    const basicAuth = Buffer.from(`${this.config.clientId}:${this.config.clientSecret}`).toString(
      "base64"
    );

    let responseStatus: number;
    let responseBody: string;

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
    } catch (error) {
      if (error instanceof HttpClientError) {
        if (error.kind === "TIMEOUT") {
          throw new ShippingError({
            type: "TIMEOUT",
            message: "UPS OAuth token request timed out",
            carrier: "UPS"
          });
        }

        throw new ShippingError({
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

    let jsonBody: unknown;
    try {
      jsonBody = parseJson(responseBody);
    } catch {
      throw new ShippingError({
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
        throw new ShippingError({
          type: "RATE_LIMITED",
          message: "UPS OAuth token endpoint rate limited",
          carrier: "UPS",
          httpStatus: responseStatus,
          details: { upsError: parsedError }
        });
      }

      throw new ShippingError({
        type: responseStatus >= 500 ? "UPSTREAM_ERROR" : "UPS_ERROR",
        message: "UPS OAuth token request failed",
        carrier: "UPS",
        httpStatus: responseStatus,
        details: { upsError: parsedError }
      });
    }

    const parsedToken = UpsOAuthTokenResponseSchema.safeParse(jsonBody);
    if (!parsedToken.success) {
      throw new ShippingError({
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

  private toCachedToken(token: UpsOAuthTokenResponse): CachedToken {
    const nowMs = this.now();
    const issuedAtRaw = parseNumber(token.issued_at);
    const expiresInSeconds = parseNumber(token.expires_in);

    if (!expiresInSeconds || expiresInSeconds <= 0) {
      throw new ShippingError({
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
