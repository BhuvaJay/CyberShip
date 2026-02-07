"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpsCarrier = void 0;
class UpsCarrier {
    rateClient;
    code = "UPS";
    constructor(rateClient) {
        this.rateClient = rateClient;
    }
    operations = {
        rate: {
            getRates: (request) => this.rateClient.getRates(request)
        }
    };
}
exports.UpsCarrier = UpsCarrier;
