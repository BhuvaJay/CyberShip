import { type AxiosInstance } from "axios";
import { HttpClient, type HttpRequest, type HttpResponse } from "./httpClient";
export declare class AxiosHttpClient implements HttpClient {
    private readonly client;
    constructor(client?: AxiosInstance);
    request(request: HttpRequest): Promise<HttpResponse>;
}
