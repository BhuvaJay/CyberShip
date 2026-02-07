"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpClientError = void 0;
class HttpClientError extends Error {
    kind;
    constructor(kind, message, cause) {
        super(message, { cause });
        this.name = "HttpClientError";
        this.kind = kind;
    }
}
exports.HttpClientError = HttpClientError;
