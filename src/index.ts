import { CarrierRegistry } from "./carriers/registry";
import { UpsAuthClient } from "./carriers/ups/upsAuthClient";
import { UpsCarrier } from "./carriers/ups/upsCarrier";
import { UpsRateClient } from "./carriers/ups/upsRateClient";
import { config as defaultConfig, loadConfig, type AppConfig } from "./config/env";
import { AxiosHttpClient } from "./http/axiosHttpClient";
import type { HttpClient } from "./http/httpClient";
import { ShippingService } from "./shippingService";

export const createShippingService = (
  appConfig: AppConfig = defaultConfig,
  httpClient: HttpClient = new AxiosHttpClient()
): ShippingService => {
  const registry = new CarrierRegistry();

  const upsAuthClient = new UpsAuthClient(httpClient, {
    baseUrl: appConfig.ups.baseUrl,
    clientId: appConfig.ups.clientId,
    clientSecret: appConfig.ups.clientSecret,
    merchantId: appConfig.ups.merchantId,
    timeoutMs: appConfig.httpTimeoutMs
  });

  const upsRateClient = new UpsRateClient(httpClient, upsAuthClient, {
    baseUrl: appConfig.ups.baseUrl,
    rateVersion: appConfig.ups.rateVersion,
    transactionSrc: appConfig.ups.transactionSrc,
    shipperNumber: appConfig.ups.shipperNumber,
    pickupTypeCode: appConfig.ups.pickupTypeCode,
    customerClassificationCode: appConfig.ups.customerClassificationCode,
    timeoutMs: appConfig.httpTimeoutMs
  });

  registry.register(new UpsCarrier(upsRateClient));

  return new ShippingService(registry);
};

export { loadConfig };
export * from "./carriers/carrier";
export * from "./config/env";
export * from "./domain/address";
export * from "./domain/errors";
export * from "./domain/package";
export * from "./domain/rate";
export * from "./shippingService";
