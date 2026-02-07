"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CarrierRegistry = void 0;
class CarrierRegistry {
    carriers = new Map();
    register(carrier) {
        this.carriers.set(carrier.code, carrier);
    }
    get(carrierCode) {
        return this.carriers.get(carrierCode);
    }
}
exports.CarrierRegistry = CarrierRegistry;
