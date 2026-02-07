"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapUpsResponseToRateQuotes = exports.mapRateRequestToUpsPayload = void 0;
const upsSchemas_1 = require("./upsSchemas");
const asNumber = (value) => {
    if (value === undefined) {
        return undefined;
    }
    const numeric = typeof value === "number" ? value : Number(value);
    return Number.isFinite(numeric) ? numeric : undefined;
};
const stringifyAmount = (value) => value.toString();
const mapAddress = (address) => ({
    AddressLine: address.addressLines,
    City: address.city,
    StateProvinceCode: address.stateOrProvince,
    PostalCode: address.postalCode,
    CountryCode: address.countryCode
});
const mapPackage = (pkg) => ({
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
const mapRateRequestToUpsPayload = (request, config) => {
    const requestOption = request.serviceLevel ? "Rate" : "Shop";
    const payload = {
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
        requestOptionPath: requestOption.toLowerCase(),
        payload
    };
};
exports.mapRateRequestToUpsPayload = mapRateRequestToUpsPayload;
const getMonetaryCharge = (shipment) => {
    const monetary = shipment.NegotiatedRateCharges?.TotalCharge ??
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
const getDeliveryEstimate = (shipment) => {
    const summary = (0, upsSchemas_1.normalizeToArray)(shipment.TimeInTransit?.ServiceSummary)[0];
    const estimatedArrival = summary?.EstimatedArrival;
    const businessDays = asNumber(shipment.GuaranteedDelivery?.BusinessDaysInTransit) ??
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
const mapUpsResponseToRateQuotes = (response) => (0, upsSchemas_1.normalizeToArray)(response.RatedShipment)
    .map((shipment) => {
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
    .filter((quote) => quote !== undefined);
exports.mapUpsResponseToRateQuotes = mapUpsResponseToRateQuotes;
