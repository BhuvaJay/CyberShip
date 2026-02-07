"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AxiosHttpClient = void 0;
const axios_1 = __importStar(require("axios"));
const httpClient_1 = require("./httpClient");
const normalizeHeaders = (headers) => {
    if (!headers) {
        return {};
    }
    const normalized = headers instanceof axios_1.AxiosHeaders ? headers.toJSON() : headers;
    return Object.entries(normalized).reduce((accumulator, [key, value]) => {
        if (typeof value === "string") {
            accumulator[key.toLowerCase()] = value;
        }
        else if (Array.isArray(value)) {
            accumulator[key.toLowerCase()] = value.join(", ");
        }
        else if (value !== undefined && value !== null) {
            accumulator[key.toLowerCase()] = String(value);
        }
        return accumulator;
    }, {});
};
class AxiosHttpClient {
    client;
    constructor(client = axios_1.default.create({ adapter: "http" })) {
        this.client = client;
    }
    async request(request) {
        try {
            const response = await this.client.request({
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
        }
        catch (error) {
            if (axios_1.default.isAxiosError(error)) {
                if (error.code === "ECONNABORTED") {
                    throw new httpClient_1.HttpClientError("TIMEOUT", "HTTP request timed out", error);
                }
                throw new httpClient_1.HttpClientError("NETWORK", "HTTP network error", error);
            }
            throw new httpClient_1.HttpClientError("NETWORK", "HTTP network error", error instanceof Error ? error : undefined);
        }
    }
}
exports.AxiosHttpClient = AxiosHttpClient;
