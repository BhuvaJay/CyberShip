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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadConfig = exports.createShippingService = void 0;
const registry_1 = require("./carriers/registry");
const upsAuthClient_1 = require("./carriers/ups/upsAuthClient");
const upsCarrier_1 = require("./carriers/ups/upsCarrier");
const upsRateClient_1 = require("./carriers/ups/upsRateClient");
const env_1 = require("./config/env");
Object.defineProperty(exports, "loadConfig", { enumerable: true, get: function () { return env_1.loadConfig; } });
const axiosHttpClient_1 = require("./http/axiosHttpClient");
const shippingService_1 = require("./shippingService");
const createShippingService = (appConfig = env_1.config, httpClient = new axiosHttpClient_1.AxiosHttpClient()) => {
    const registry = new registry_1.CarrierRegistry();
    const upsAuthClient = new upsAuthClient_1.UpsAuthClient(httpClient, {
        baseUrl: appConfig.ups.baseUrl,
        clientId: appConfig.ups.clientId,
        clientSecret: appConfig.ups.clientSecret,
        merchantId: appConfig.ups.merchantId,
        timeoutMs: appConfig.httpTimeoutMs
    });
    const upsRateClient = new upsRateClient_1.UpsRateClient(httpClient, upsAuthClient, {
        baseUrl: appConfig.ups.baseUrl,
        rateVersion: appConfig.ups.rateVersion,
        transactionSrc: appConfig.ups.transactionSrc,
        shipperNumber: appConfig.ups.shipperNumber,
        pickupTypeCode: appConfig.ups.pickupTypeCode,
        customerClassificationCode: appConfig.ups.customerClassificationCode,
        timeoutMs: appConfig.httpTimeoutMs
    });
    registry.register(new upsCarrier_1.UpsCarrier(upsRateClient));
    return new shippingService_1.ShippingService(registry);
};
exports.createShippingService = createShippingService;
__exportStar(require("./carriers/carrier"), exports);
__exportStar(require("./config/env"), exports);
__exportStar(require("./domain/address"), exports);
__exportStar(require("./domain/errors"), exports);
__exportStar(require("./domain/package"), exports);
__exportStar(require("./domain/rate"), exports);
__exportStar(require("./shippingService"), exports);
