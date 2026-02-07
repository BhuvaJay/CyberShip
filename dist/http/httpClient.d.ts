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
export declare class HttpClientError extends Error {
    readonly kind: HttpClientErrorKind;
    constructor(kind: HttpClientErrorKind, message: string, cause?: Error);
}
export interface HttpClient {
    request(request: HttpRequest): Promise<HttpResponse>;
}
