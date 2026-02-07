"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShippingService = void 0;
const errors_1 = require("./domain/errors");
const rate_1 = require("./domain/rate");
class ShippingService {
    registry;
    constructor(registry) {
        this.registry = registry;
    }
    async getRates(carrierCode, rateRequestInput) {
        const parsedRequest = rate_1.RateRequestSchema.safeParse(rateRequestInput);
        if (!parsedRequest.success) {
            throw new errors_1.ShippingError({
                type: "VALIDATION_ERROR",
                message: "Invalid rate request input",
                details: {
                    issues: parsedRequest.error.issues
                }
            });
        }
        const carrier = this.registry.get(carrierCode);
        if (!carrier) {
            throw new errors_1.ShippingError({
                type: "VALIDATION_ERROR",
                message: `Carrier '${carrierCode}' is not registered`,
                details: { carrierCode }
            });
        }
        if (!carrier.operations.rate) {
            throw new errors_1.ShippingError({
                type: "VALIDATION_ERROR",
                message: `Carrier '${carrierCode}' does not support rate shopping`,
                details: { carrierCode }
            });
        }
        return carrier.operations.rate.getRates(parsedRequest.data);
    }
}
exports.ShippingService = ShippingService;
