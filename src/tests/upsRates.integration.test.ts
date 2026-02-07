import nock from "nock";
import { ShippingError } from "../domain/errors";
import type { RateRequest } from "../domain/rate";
import { AxiosHttpClient } from "../http/axiosHttpClient";
import { UpsAuthClient } from "../carriers/ups/upsAuthClient";
import { UpsRateClient, type UpsRateConfig } from "../carriers/ups/upsRateClient";

const UPS_BASE_URL = "https://wwwcie.ups.com";
const TOKEN_PATH = "/security/v1/oauth/token";
const SHOP_PATH = "/api/rating/v2403/shop";
const RATE_PATH = "/api/rating/v2403/rate";

const baseRateRequest: RateRequest = {
  origin: {
    name: "Shipper Name",
    addressLines: ["Address Line"],
    city: "TIMONIUM",
    stateOrProvince: "MD",
    postalCode: "21093",
    countryCode: "US"
  },
  destination: {
    name: "Ship To Name",
    addressLines: ["Address Line"],
    city: "Alpharetta",
    stateOrProvince: "GA",
    postalCode: "30005",
    countryCode: "US"
  },
  packages: [
    {
      weight: {
        value: 2,
        unit: "LBS"
      },
      dimensions: {
        length: 10,
        width: 5,
        height: 3,
        unit: "IN"
      }
    }
  ]
};

const buildClients = (
  overrides?: Partial<UpsRateConfig>,
  now: () => number = () => Date.now()
): UpsRateClient => {
  const httpClient = new AxiosHttpClient();
  const authClient = new UpsAuthClient(
    httpClient,
    {
      baseUrl: UPS_BASE_URL,
      clientId: "client-id",
      clientSecret: "client-secret",
      merchantId: "merchant-id",
      timeoutMs: overrides?.timeoutMs ?? 5_000
    },
    now
  );

  return new UpsRateClient(httpClient, authClient, {
    baseUrl: UPS_BASE_URL,
    rateVersion: "v2403",
    transactionSrc: "unit-tests",
    shipperNumber: "123ABC",
    pickupTypeCode: "03",
    customerClassificationCode: "01",
    timeoutMs: 5_000,
    ...overrides
  });
};

const successBody = {
  RateResponse: {
    Response: {
      ResponseStatus: {
        Code: "1",
        Description: "Success"
      }
    },
    RatedShipment: [
      {
        Service: {
          Code: "03",
          Description: "UPS Ground"
        },
        TotalCharges: {
          CurrencyCode: "USD",
          MonetaryValue: "12.34"
        },
        GuaranteedDaysToDelivery: "3",
        ScheduledDeliveryTime: "11:00 A.M."
      },
      {
        Service: {
          Code: "01",
          Description: "UPS Next Day Air"
        },
        NegotiatedRateCharges: {
          TotalCharge: {
            CurrencyCode: "USD",
            MonetaryValue: "35.55"
          }
        },
        TimeInTransit: {
          ServiceSummary: {
            EstimatedArrival: {
              Arrival: {
                Date: "20260207",
                Time: "103000"
              },
              BusinessDaysInTransit: "1"
            }
          }
        }
      }
    ]
  }
};

const issueTokenScope = (token: string, expiresIn = "3600", issuedAt = "1700000000000"): nock.Scope =>
  nock(UPS_BASE_URL)
    .post(TOKEN_PATH, "grant_type=client_credentials")
    .matchHeader("authorization", (value: string) => value.startsWith("Basic "))
    .matchHeader("content-type", (value: string) =>
      value.startsWith("application/x-www-form-urlencoded")
    )
    .matchHeader("x-merchant-id", "merchant-id")
    .reply(200, {
      access_token: token,
      token_type: "Bearer",
      expires_in: expiresIn,
      issued_at: issuedAt,
      status: "approved"
    });

const expectShippingError = async (
  action: Promise<unknown>,
  type: ShippingError["type"],
  httpStatus?: number
): Promise<void> => {
  try {
    await action;
    throw new Error("Expected action to throw");
  } catch (error) {
    expect(error).toBeInstanceOf(ShippingError);
    const shippingError = error as ShippingError;
    expect(shippingError.type).toBe(type);
    expect(shippingError.carrier).toBe("UPS");
    if (httpStatus !== undefined) {
      expect(shippingError.httpStatus).toBe(httpStatus);
    }
  }
};

describe("UPS Rate integration", () => {
  beforeAll(() => {
    nock.disableNetConnect();
  });

  afterEach(() => {
    expect(nock.isDone()).toBe(true);
    nock.cleanAll();
  });

  afterAll(() => {
    nock.enableNetConnect();
  });

  it("builds the expected UPS payload for a normalized request", async () => {
    const client = buildClients();

    issueTokenScope("token-1");

    const expectedPayload = {
      RateRequest: {
        Request: {
          RequestOption: "Shop",
          TransactionReference: {
            CustomerContext: "Rate Shopping"
          }
        },
        PickupType: {
          Code: "03"
        },
        CustomerClassification: {
          Code: "01"
        },
        Shipment: {
          Shipper: {
            Name: "Shipper Name",
            ShipperNumber: "123ABC",
            Address: {
              AddressLine: ["Address Line"],
              City: "TIMONIUM",
              StateProvinceCode: "MD",
              PostalCode: "21093",
              CountryCode: "US"
            }
          },
          ShipTo: {
            Name: "Ship To Name",
            Address: {
              AddressLine: ["Address Line"],
              City: "Alpharetta",
              StateProvinceCode: "GA",
              PostalCode: "30005",
              CountryCode: "US"
            }
          },
          ShipFrom: {
            Name: "Shipper Name",
            Address: {
              AddressLine: ["Address Line"],
              City: "TIMONIUM",
              StateProvinceCode: "MD",
              PostalCode: "21093",
              CountryCode: "US"
            }
          },
          PaymentDetails: {
            ShipmentCharge: [
              {
                Type: "01",
                BillShipper: {
                  AccountNumber: "123ABC"
                }
              }
            ]
          },
          Package: [
            {
              PackagingType: {
                Code: "02",
                Description: "Package"
              },
              Dimensions: {
                UnitOfMeasurement: {
                  Code: "IN",
                  Description: "Inches"
                },
                Length: "10",
                Width: "5",
                Height: "3"
              },
              PackageWeight: {
                UnitOfMeasurement: {
                  Code: "LBS",
                  Description: "Pounds"
                },
                Weight: "2"
              }
            }
          ]
        }
      }
    };

    nock(UPS_BASE_URL)
      .post(SHOP_PATH, expectedPayload)
      .matchHeader("authorization", "Bearer token-1")
      .matchHeader("transactionsrc", "unit-tests")
      .matchHeader("transid", (value: string) => value.length > 0)
      .reply(200, successBody);

    await client.getRates(baseRateRequest);
  });

  it("parses a realistic UPS success response into normalized quotes", async () => {
    const client = buildClients();

    issueTokenScope("token-1");

    nock(UPS_BASE_URL)
      .post(SHOP_PATH)
      .matchHeader("authorization", "Bearer token-1")
      .reply(200, successBody);

    const quotes = await client.getRates(baseRateRequest);

    expect(quotes).toEqual([
      {
        carrier: "UPS",
        serviceCode: "03",
        serviceName: "UPS Ground",
        totalCharge: 12.34,
        currency: "USD",
        deliveryEstimate: {
          businessDays: 3,
          time: "11:00 A.M."
        }
      },
      {
        carrier: "UPS",
        serviceCode: "01",
        serviceName: "UPS Next Day Air",
        totalCharge: 35.55,
        currency: "USD",
        deliveryEstimate: {
          businessDays: 1,
          date: "20260207",
          time: "103000"
        }
      }
    ]);
  });

  it("reuses cached OAuth token across requests until expiry", async () => {
    const client = buildClients();

    issueTokenScope("token-1");
    nock(UPS_BASE_URL).post(SHOP_PATH).matchHeader("authorization", "Bearer token-1").twice().reply(200, successBody);

    await client.getRates(baseRateRequest);
    await client.getRates(baseRateRequest);
  });

  it("refreshes token after expiry", async () => {
    let nowMs = 1_700_000_000_000;
    const client = buildClients(undefined, () => nowMs);

    issueTokenScope("token-1", "1", String(nowMs));
    nock(UPS_BASE_URL).post(SHOP_PATH).matchHeader("authorization", "Bearer token-1").reply(200, successBody);

    await client.getRates(baseRateRequest);

    nowMs += 2_500;

    issueTokenScope("token-2", "3600", String(nowMs));
    nock(UPS_BASE_URL).post(SHOP_PATH).matchHeader("authorization", "Bearer token-2").reply(200, successBody);

    await client.getRates(baseRateRequest);
  });

  it("refreshes token once and retries once when rating call returns 401", async () => {
    const client = buildClients();

    issueTokenScope("token-1");
    issueTokenScope("token-2");

    nock(UPS_BASE_URL)
      .post(SHOP_PATH)
      .matchHeader("authorization", "Bearer token-1")
      .reply(401, { response: { errors: [{ code: "250003", message: "Invalid token" }] } });

    nock(UPS_BASE_URL)
      .post(SHOP_PATH)
      .matchHeader("authorization", "Bearer token-2")
      .reply(200, successBody);

    const quotes = await client.getRates(baseRateRequest);
    expect(quotes).toHaveLength(2);
  });

  it("returns UPS_ERROR for 400 responses with details", async () => {
    const client = buildClients();

    issueTokenScope("token-1");
    nock(UPS_BASE_URL)
      .post(SHOP_PATH)
      .matchHeader("authorization", "Bearer token-1")
      .reply(400, { response: { errors: [{ code: "111057", message: "Invalid shipment data" }] } });

    await expectShippingError(client.getRates(baseRateRequest), "UPS_ERROR", 400);
  });

  it("returns AUTH_ERROR when auth fails even after one refresh retry", async () => {
    const client = buildClients();

    issueTokenScope("token-1");
    issueTokenScope("token-2");

    nock(UPS_BASE_URL)
      .post(SHOP_PATH)
      .matchHeader("authorization", "Bearer token-1")
      .reply(401, { response: { errors: [{ code: "250002", message: "Unauthorized" }] } });

    nock(UPS_BASE_URL)
      .post(SHOP_PATH)
      .matchHeader("authorization", "Bearer token-2")
      .reply(401, { response: { errors: [{ code: "250002", message: "Unauthorized" }] } });

    await expectShippingError(client.getRates(baseRateRequest), "AUTH_ERROR", 401);
  });

  it("returns RATE_LIMITED for 429 responses", async () => {
    const client = buildClients();

    issueTokenScope("token-1");
    nock(UPS_BASE_URL)
      .post(SHOP_PATH)
      .matchHeader("authorization", "Bearer token-1")
      .reply(429, { response: { errors: [{ code: "429001", message: "Rate limited" }] } });

    await expectShippingError(client.getRates(baseRateRequest), "RATE_LIMITED", 429);
  });

  it("returns UPSTREAM_ERROR for 5xx responses", async () => {
    const client = buildClients();

    issueTokenScope("token-1");
    nock(UPS_BASE_URL)
      .post(SHOP_PATH)
      .matchHeader("authorization", "Bearer token-1")
      .reply(500, { response: { errors: [{ code: "500000", message: "UPS internal error" }] } });

    await expectShippingError(client.getRates(baseRateRequest), "UPSTREAM_ERROR", 500);
  });

  it("returns TIMEOUT when request exceeds configured timeout", async () => {
    const client = buildClients({ timeoutMs: 25 });

    issueTokenScope("token-1");
    nock(UPS_BASE_URL)
      .post(SHOP_PATH)
      .matchHeader("authorization", "Bearer token-1")
      .delay(50)
      .reply(200, successBody);

    await expectShippingError(client.getRates(baseRateRequest), "TIMEOUT");
  });

  it("returns MALFORMED_RESPONSE for malformed JSON payloads", async () => {
    const client = buildClients();

    issueTokenScope("token-1");
    nock(UPS_BASE_URL)
      .post(SHOP_PATH)
      .matchHeader("authorization", "Bearer token-1")
      .reply(200, "{not-valid-json", { "Content-Type": "application/json" });

    await expectShippingError(client.getRates(baseRateRequest), "MALFORMED_RESPONSE", 200);
  });

  it("returns MALFORMED_RESPONSE for schema mismatches", async () => {
    const client = buildClients();

    issueTokenScope("token-1");
    nock(UPS_BASE_URL)
      .post(SHOP_PATH)
      .matchHeader("authorization", "Bearer token-1")
      .reply(200, {
        RateResponse: {
          Response: {
            ResponseStatus: {
              Code: "1",
              Description: "Success"
            }
          }
        }
      });

    await expectShippingError(client.getRates(baseRateRequest), "MALFORMED_RESPONSE", 200);
  });

  it("uses /rate endpoint when a specific service level is requested", async () => {
    const client = buildClients();

    issueTokenScope("token-1");
    nock(UPS_BASE_URL)
      .post(RATE_PATH, (payload: Record<string, unknown>) => {
        const shipment = (
          payload.RateRequest as { Shipment?: { Service?: { Code?: string } } } | undefined
        )?.Shipment;
        return shipment?.Service?.Code === "03";
      })
      .matchHeader("authorization", "Bearer token-1")
      .reply(200, successBody);

    await client.getRates({
      ...baseRateRequest,
      serviceLevel: {
        code: "03"
      }
    });
  });
});
