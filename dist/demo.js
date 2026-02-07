"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
const runDemo = async () => {
    const shippingService = (0, index_1.createShippingService)();
    const quotes = await shippingService.getRates("UPS", {
        origin: {
            name: "Warehouse A",
            addressLines: ["123 Origin St"],
            city: "Timonium",
            stateOrProvince: "MD",
            postalCode: "21093",
            countryCode: "US"
        },
        destination: {
            name: "Customer B",
            addressLines: ["456 Destination Ave"],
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
    });
    // eslint-disable-next-line no-console
    console.log(JSON.stringify(quotes, null, 2));
};
runDemo().catch((error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    process.exitCode = 1;
});
