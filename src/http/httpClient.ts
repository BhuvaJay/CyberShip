export interface HttpRequest {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  url: string;
  headers?: Record<string, string>;
  query?: Record<string, string | number | boolean | undefined>;
  jsonBody?: unknown;
  formBody?: Record<string, string>;
  timeoutMs?: number;
}

export interface HttpResponse {
  status: number;
  headers: Record<string, string>;
  bodyText: string;
}

export type HttpClientErrorKind = "TIMEOUT" | "NETWORK";

export class HttpClientError extends Error {
  public readonly kind: HttpClientErrorKind;

  public constructor(kind: HttpClientErrorKind, message: string, cause?: Error) {
    super(message, { cause });
    this.name = "HttpClientError";
    this.kind = kind;
  }
}

export interface HttpClient {
  request(request: HttpRequest): Promise<HttpResponse>;
}
