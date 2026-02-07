import axios, { type AxiosInstance, AxiosHeaders } from "axios";
import { HttpClient, HttpClientError, type HttpRequest, type HttpResponse } from "./httpClient";

const normalizeHeaders = (headers: unknown): Record<string, string> => {
  if (!headers) {
    return {};
  }

  const normalized = headers instanceof AxiosHeaders ? headers.toJSON() : headers;
  return Object.entries(normalized as Record<string, unknown>).reduce<Record<string, string>>(
    (accumulator, [key, value]) => {
      if (typeof value === "string") {
        accumulator[key.toLowerCase()] = value;
      } else if (Array.isArray(value)) {
        accumulator[key.toLowerCase()] = value.join(", ");
      } else if (value !== undefined && value !== null) {
        accumulator[key.toLowerCase()] = String(value);
      }
      return accumulator;
    },
    {}
  );
};

export class AxiosHttpClient implements HttpClient {
  public constructor(private readonly client: AxiosInstance = axios.create({ adapter: "http" })) {}

  public async request(request: HttpRequest): Promise<HttpResponse> {
    try {
      const response = await this.client.request<string>({
        method: request.method,
        url: request.url,
        headers: request.headers,
        params: request.query,
        proxy: false,
        data: request.formBody ? new URLSearchParams(request.formBody).toString() : request.jsonBody,
        timeout: request.timeoutMs,
        validateStatus: () => true,
        responseType: "text",
        transitional: {
          forcedJSONParsing: false,
          silentJSONParsing: false
        }
      });

      return {
        status: response.status,
        headers: normalizeHeaders(response.headers),
        bodyText: typeof response.data === "string" ? response.data : String(response.data ?? "")
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.code === "ECONNABORTED") {
          throw new HttpClientError("TIMEOUT", "HTTP request timed out", error);
        }

        throw new HttpClientError("NETWORK", "HTTP network error", error);
      }

      throw new HttpClientError(
        "NETWORK",
        "HTTP network error",
        error instanceof Error ? error : undefined
      );
    }
  }
}
