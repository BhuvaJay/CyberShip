"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isShippingError = exports.ShippingError = void 0;
class ShippingError extends Error {
    type;
    carrier;
    httpStatus;
    details;
    constructor(params) {
        super(params.message, { cause: params.cause });
        this.name = "ShippingError";
        this.type = params.type;
        this.carrier = params.carrier;
        this.httpStatus = params.httpStatus;
        this.details = params.details;
    }
}
exports.ShippingError = ShippingError;
const isShippingError = (error) => error instanceof ShippingError;
exports.isShippingError = isShippingError;
