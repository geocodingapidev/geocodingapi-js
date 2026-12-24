# geocodingapi-js

[![JSR](https://jsr.io/badges/@geocodingapi/sdk)](https://jsr.io/@geocodingapi/sdk)
[![npm version](https://img.shields.io/npm/v/geocodingapi.svg)](https://www.npmjs.com/package/geocodingapi)
[![CI](https://github.com/geocodingapidev/geocodingapi-js/actions/workflows/ci.yml/badge.svg)](https://github.com/geocodingapidev/geocodingapi-js/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Official zero-dependency TypeScript & JavaScript client for **[GeocodingAPI.dev](https://www.geocodingapi.dev)** — global forward geocoding, reverse geocoding, address autocomplete, concurrent batch geocoding, and OpenStreetMap point-of-interest search across 250+ countries.

Works natively across **Node.js 18+**, **Cloudflare Workers**, **Deno**, **Bun**, and **modern browsers** (`fetch` + `AbortController`).

## Installation

### npm / pnpm / yarn / bun

```bash
npm install geocodingapi
```

### JSR (Deno, Node, Bun, Cloudflare Workers)

```bash
npx jsr add @geocodingapi/sdk
# or in Deno:
deno add jsr:@geocodingapi/sdk
```

Create a free `gapi_` API key (`1,000 calls/day` free, no credit card required) at **[https://www.geocodingapi.dev/dashboard](https://www.geocodingapi.dev/dashboard)**.

## Quickstart

```ts
import { GeocodingClient } from 'geocodingapi'; // or '@geocodingapi/sdk'

const client = new GeocodingClient(process.env.GEOCODING_API_KEY!);

const res = await client.geocode({
  q: '10 Downing Street, London SW1A 2AA',
  country: 'GB',
  limit: 1,
});

const top = res.results[0];
if (top) {
  console.log(top.lat, top.lon, top.match_quality, top.confidence, top.formatted);
}
```

## Browser Typeahead (`AbortController`)

```ts
let controller: AbortController | null = null;

async function onAddressInput(prefix: string) {
  controller?.abort();
  controller = new AbortController();
  const res = await client.autocomplete({
    q: prefix,
    country: 'US',
    limit: 5,
    signal: controller.signal,
  });
  return res.results;
}
```

## Concurrent Batch Geocoding

```ts
const batch = await client.geocodeBatch(
  [
    '350 5th Ave, New York, NY 10118',
    '10 Downing Street, London SW1A 2AA',
    'Brandenburger Tor, 10117 Berlin',
  ],
  { concurrency: 6 }
);
for (const row of batch) {
  console.log(row.query, row.top?.lat, row.top?.lon, row.top?.match_quality);
}
```

## Links

- JSR TypeScript Docs: [https://jsr.io/@geocodingapi/sdk](https://jsr.io/@geocodingapi/sdk)
- npm Package: [https://www.npmjs.com/package/geocodingapi](https://www.npmjs.com/package/geocodingapi)
- REST API Reference: [https://www.geocodingapi.dev/docs](https://www.geocodingapi.dev/docs)
- OpenAPI 3.0 Spec: [https://www.geocodingapi.dev/openapi.yaml](https://www.geocodingapi.dev/openapi.yaml)
- MCP Server: [https://github.com/geocodingapidev/geocodingapi-mcp](https://github.com/geocodingapidev/geocodingapi-mcp)

## License

MIT — see [LICENSE](LICENSE).
