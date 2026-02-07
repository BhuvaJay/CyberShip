import type { Address } from "../../domain/address";
import type { RateQuote, RateRequest } from "../../domain/rate";
import type { Package as DomainPackage } from "../../domain/package";
import { normalizeToArray, type UpsRateResponseBody, type UpsRatedShipment } from "./upsSchemas";

export interface UpsRateMapperConfig {
  shipperNumber: string;
  pickupTypeCode: string;
  customerClassificationCode: string;
}

export interface UpsAddress {
  AddressLine: string[];
  City: string;
  StateProvinceCode?: string;
  PostalCode: string;
  CountryCode: string;
}

export interface UpsParty {
  Name?: string;
  ShipperNumber?: string;
  Address: UpsAddress;
}

export interface UpsPackage {
  PackagingType: {
    Code: string;
    Description: string;
  };
  Dimensions?: {
    UnitOfMeasurement: {
      Code: "IN" | "CM";
      Description: string;
    };
    Length: string;
    Width: string;
    Height: string;
  };
  PackageWeight: {
    UnitOfMeasurement: {
      Code: "LBS" | "KGS";
      Description: string;
    };
    Weight: string;
  };
}

export interface UpsRateRequestPayload {
  RateRequest: {
    Request: {
      RequestOption: "Shop" | "Rate";
      TransactionReference: {
        CustomerContext: string;
      };
    };
    PickupType: {
      Code: string;
    };
    CustomerClassification: {
      Code: string;
    };
    Shipment: {
      Shipper: UpsParty;
      ShipTo: UpsParty;
      ShipFrom: UpsParty;
      PaymentDetails: {
        ShipmentCharge: Array<{
          Type: "01";
          BillShipper: {
            AccountNumber: string;
          };
        }>;
      };
      Service?: {
        Code: string;
      };
      Package: UpsPackage[];
    };
  };
}

const asNumber = (value: string | number | undefined): number | undefined => {
  if (value === undefined) {
    return undefined;
  }

  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : undefined;
};

const stringifyAmount = (value: number): string => value.toString();

const mapAddress = (address: Address): UpsAddress => ({
  AddressLine: address.addressLines,
  City: address.city,
  StateProvinceCode: address.stateOrProvince,
  PostalCode: address.postalCode,
  CountryCode: address.countryCode
});

const mapPackage = (pkg: DomainPackage): UpsPackage => ({
  PackagingType: {
    Code: pkg.packagingCode ?? "02",
    Description: "Package"
  },
  Dimensions: pkg.dimensions
    ? {
        UnitOfMeasurement: {
          Code: pkg.dimensions.unit,
          Description: pkg.dimensions.unit === "IN" ? "Inches" : "Centimeters"
        },
        Length: stringifyAmount(pkg.dimensions.length),
        Width: stringifyAmount(pkg.dimensions.width),
        Height: stringifyAmount(pkg.dimensions.height)
      }
    : undefined,
  PackageWeight: {
    UnitOfMeasurement: {
      Code: pkg.weight.unit,
      Description: pkg.weight.unit === "LBS" ? "Pounds" : "Kilograms"
    },
    Weight: stringifyAmount(pkg.weight.value)
  }
});

export interface UpsMappedRequest {
  requestOptionPath: "shop" | "rate";
  payload: UpsRateRequestPayload;
}

export const mapRateRequestToUpsPayload = (
  request: RateRequest,
  config: UpsRateMapperConfig
): UpsMappedRequest => {
  const requestOption: "Shop" | "Rate" = request.serviceLevel ? "Rate" : "Shop";
  const payload: UpsRateRequestPayload = {
    RateRequest: {
      Request: {
        RequestOption: requestOption,
        TransactionReference: {
          CustomerContext: "Rate Shopping"
        }
      },
      PickupType: {
        Code: config.pickupTypeCode
      },
      CustomerClassification: {
        Code: config.customerClassificationCode
      },
      Shipment: {
        Shipper: {
          Name: request.origin.name,
          ShipperNumber: config.shipperNumber,
          Address: mapAddress(request.origin)
        },
        ShipTo: {
          Name: request.destination.name,
          Address: mapAddress(request.destination)
        },
        ShipFrom: {
          Name: request.origin.name,
          Address: mapAddress(request.origin)
        },
        PaymentDetails: {
          ShipmentCharge: [
            {
              Type: "01",
              BillShipper: {
                AccountNumber: config.shipperNumber
              }
            }
          ]
        },
        Service: request.serviceLevel
          ? {
              Code: request.serviceLevel.code
            }
          : undefined,
        Package: request.packages.map(mapPackage)
      }
    }
  };

  return {
    requestOptionPath: requestOption.toLowerCase() as "shop" | "rate",
    payload
  };
};

const getMonetaryCharge = (
  shipment: UpsRatedShipment
): { currency: string; amount: number } | undefined => {
  const monetary =
    shipment.NegotiatedRateCharges?.TotalCharge ??
    shipment.NegotiatedRateCharges?.TotalChargesWithTaxes ??
    shipment.TotalChargesWithTaxes ??
    shipment.TotalCharges;

  if (!monetary) {
    return undefined;
  }

  const amount = asNumber(monetary.MonetaryValue);
  if (amount === undefined) {
    return undefined;
  }

  return {
    currency: monetary.CurrencyCode,
    amount
  };
};

const getDeliveryEstimate = (
  shipment: UpsRatedShipment
): RateQuote["deliveryEstimate"] | undefined => {
  const summary = normalizeToArray(shipment.TimeInTransit?.ServiceSummary)[0];
  const estimatedArrival = summary?.EstimatedArrival;
  const businessDays =
    asNumber(shipment.GuaranteedDelivery?.BusinessDaysInTransit) ??
    asNumber(estimatedArrival?.BusinessDaysInTransit) ??
    asNumber(shipment.GuaranteedDaysToDelivery);
  const date = estimatedArrival?.Arrival?.Date ?? shipment.ScheduledDeliveryDate;
  const time = estimatedArrival?.Arrival?.Time ?? shipment.GuaranteedDelivery?.DeliveryByTime ?? shipment.ScheduledDeliveryTime;

  if (businessDays === undefined && !date && !time) {
    return undefined;
  }

  return {
    businessDays,
    date,
    time
  };
};

export const mapUpsResponseToRateQuotes = (response: UpsRateResponseBody): RateQuote[] =>
  normalizeToArray(response.RatedShipment)
    .map((shipment): RateQuote | undefined => {
      const serviceCode = shipment.Service?.Code;
      if (!serviceCode) {
        return undefined;
      }

      const charge = getMonetaryCharge(shipment);
      if (!charge) {
        return undefined;
      }

      return {
        carrier: "UPS",
        serviceCode,
        serviceName: shipment.Service?.Description,
        totalCharge: charge.amount,
        currency: charge.currency,
        deliveryEstimate: getDeliveryEstimate(shipment)
      };
    })
    .filter((quote): quote is RateQuote => quote !== undefined);
