# Shipping Integration Service (UPS Rating API)

Production-oriented TypeScript shipping integration module with:
- carrier-agnostic domain contracts
- extensible carrier operation interfaces
- UPS OAuth 2.0 client credentials token lifecycle
- UPS Rating API rate shopping
- runtime validation via `zod`
- structured errors
- integration tests using `jest` + `nock`

## Reference Sources Used

- UPS Rating docs: <https://developer.ups.com/tag/Rating?loc=en_US>
- UPS OAuth client credentials docs: <https://developer.ups.com/tag/OAuth-Client-Credentials?loc=en_US>
- UPS OpenAPI OAuth spec: <https://github.com/UPS-API/api-documentation/blob/main/OAuthClientCredentials.yaml>
- UPS OpenAPI Rating spec: <https://github.com/UPS-API/api-documentation/blob/main/Rating.yaml>
- UPS Postman rate examples: <https://www.postman.com/ups-api/ups-apis/documentation/ho2wiue/ups-rating>

## Architecture

### 1) Domain-first, carrier-agnostic contracts
- `src/domain/address.ts`
- `src/domain/package.ts`
- `src/domain/rate.ts`
- `src/domain/errors.ts`

All user input is validated with `zod` before any outbound API call.

### 2) Extensible carrier operation model
- `src/carriers/carrier.ts`
- `src/carriers/registry.ts`
- `src/shippingService.ts`

`Carrier` has operation slots (`rate`, `label`, `tracking`, `addressValidation`) so adding FedEx/USPS/DHL does not require UPS rewrites.

### 3) UPS module boundaries
- `src/carriers/ups/upsAuthClient.ts`
  - OAuth token acquisition (`/security/v1/oauth/token`)
  - in-memory cache with expiry
  - refresh-on-expiry
- `src/carriers/ups/upsRateClient.ts`
  - rating call (`/api/rating/{version}/{requestoption}`)
  - transparent `401` refresh + one retry
  - structured error mapping
- `src/carriers/ups/upsMappers.ts`
  - internal request -> UPS payload
  - UPS response -> normalized `RateQuote[]`
- `src/carriers/ups/upsSchemas.ts`
  - zod validation for UPS OAuth + Rating responses
  - defensive support for object-or-array fields

### 4) Config
- `src/config/env.ts`
- `.env.example`

Environment is validated at startup with `zod`, including typed UPS config and timeout settings.

## Project Structure

```text
src/
  carriers/
    carrier.ts
    registry.ts
    ups/
      upsAuthClient.ts
      upsCarrier.ts
      upsMappers.ts
      upsRateClient.ts
      upsSchemas.ts
  config/
    env.ts
  domain/
    address.ts
    errors.ts
    package.ts
    rate.ts
  http/
    axiosHttpClient.ts
    httpClient.ts
  tests/
    upsRates.integration.test.ts
  demo.ts
  index.ts
  shippingService.ts
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and set credentials:
```bash
cp .env.example .env
```

## Run

Build:
```bash
npm run build
```

Run demo (real UPS credentials required):
```bash
npm run demo
```

## Test

```bash
npm test
```

The integration tests stub both OAuth and Rating endpoints, covering:
- request payload construction
- success normalization
- token reuse and expiry refresh
- `401` refresh-and-retry behavior
- structured errors for `400`, `401`, `429`, `500`, timeout, malformed JSON, and schema mismatches
- header assertions (`Authorization: Bearer <token>`, `transactionSrc`, `transId`)

## Design Decisions

- `HttpClient` abstraction isolates HTTP implementation and keeps tests simple.
- UPS-specific request/response shapes are isolated in `src/carriers/ups`.
- `ShippingError` enforces stable error types and safe metadata.
- Object-vs-array inconsistencies are normalized defensively for UPS responses.
- Token lifecycle is transparent to callers and safe for repeated requests.

## What To Improve Next

1. Add circuit breaker + retry/backoff policy for transient upstream failures.
2. Persist token cache in Redis for multi-instance deployments.
3. Add structured logging, metrics, and tracing around carrier calls.
4. Add FedEx/USPS/DHL adapters using same operation interfaces.
5. Add label purchase, tracking, and address validation operations.
6. Expand service-code metadata and delivery estimate normalization.
