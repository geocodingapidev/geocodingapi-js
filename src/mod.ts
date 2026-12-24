/**
 * Official zero-dependency TypeScript & JavaScript client for
 * {@link https://www.geocodingapi.dev | GeocodingAPI.dev} — forward geocoding,
 * reverse geocoding, address autocomplete, concurrent batch geocoding, and
 * OpenStreetMap point-of-interest search across 250+ countries.
 *
 * Works across Node.js 18+, Cloudflare Workers, Deno, Bun, and modern browsers.
 *
 * @example
 * ```ts
 * import { GeocodingClient } from "geocodingapi";
 *
 * const client = new GeocodingClient(process.env.GEOCODING_API_KEY!);
 * const res = await client.geocode({
 *   q: "10 Downing Street, London SW1A 2AA",
 *   country: "GB",
 *   limit: 1,
 * });
 * console.log(res.results[0]?.lat, res.results[0]?.lon, res.results[0]?.match_quality);
 * ```
 *
 * @module
 */

/** Default production v1 base URL for GeocodingAPI.dev. */
export const DEFAULT_BASE_URL: string = 'https://api.geocodingapi.dev';

/**
 * Precision indicator distinguishing exact rooftop/entity matches (`"primary"`)
 * from enclosing locality or postcode fallbacks (`"coarse_fallback"`).
 */
export type MatchQuality = 'primary' | 'coarse_fallback';

/** Parsed postal and administrative address components for a geocoded result. */
export interface AddressComponents {
  /** Primary display name (e.g. house + street or POI name). */
  name: string;
  /** Building or street number when available. */
  house_number: string | null;
  /** Street or thoroughfare name when available. */
  street: string | null;
  /** Normalized city, town, or municipality name. */
  city: string | null;
  /** State, province, or administrative region name. */
  state: string | null;
  /** Postal or ZIP code. */
  postcode: string | null;
  /** Country display name. */
  country: string | null;
  /** Uppercase ISO 3166-1 alpha-2 country code (e.g. `"US"`, `"GB"`, `"DE"`). */
  country_code: string;
}

/** A single forward, reverse, or autocomplete location match. */
export interface GeocodeResult {
  /** Human-readable formatted address string. */
  formatted: string;
  /** WGS84 decimal latitude (`-90..90`). */
  lat: number;
  /** WGS84 decimal longitude (`-180..180`). */
  lon: number;
  /** Granularity achieved (`"house"`, `"street"`, `"poi"`, `"postcode"`, `"city"`, etc.). */
  type: string;
  /** Calibrated `0..1` model confidence score (`null` on unscored endpoints). */
  confidence: number | null;
  /** Match precision flag (`"primary"` vs `"coarse_fallback"`). */
  match_quality: MatchQuality;
  /** Structured postal and administrative fields. */
  components: AddressComponents;
}

/** Rate-limit and edge-cache telemetry parsed from HTTP response headers. */
export interface RateLimitMeta {
  /** Active window request ceiling (`1000`/day Free or `1000000`/mo Pro). */
  limit: number | null;
  /** Remaining requests in the active quota window. */
  remaining: number | null;
  /** Edge cache status (`"HIT"` or `"MISS"`). */
  cache: string | null;
  /** Unique server request identifier (`X-Request-Id`). */
  requestId: string | null;
}

/** Standard envelope returned by `/v1/geocode`, `/v1/reverse`, and `/v1/autocomplete`. */
export interface GeocodeResponse {
  /** `true` when the request succeeded. */
  ok: boolean;
  /** Unique request identifier for support and auditing. */
  request_id: string;
  /** Number of items in `results`. */
  count: number;
  /** Ordered location candidates. */
  results: GeocodeResult[];
  /** Parsed `X-RateLimit-*` and `X-Cache` response header metadata. */
  meta: RateLimitMeta;
}

/** A single point-of-interest category supported by `/v1/places/*`. */
export interface PlaceCategory {
  /** Normalized category slug (e.g. `"cafe"`, `"pharmacy"`, `"hospital"`). */
  category: string;
  /** Backing OpenStreetMap tag pair (e.g. `"amenity:cafe"`). */
  osm_tag: string;
}

/** Response returned by `listPlaceCategories()` (`GET /v1/places/categories`). */
export interface CategoriesResponse {
  /** Number of supported categories. */
  count: number;
  /** Taxonomy source identifier. */
  source: string;
  /** Supported category definitions. */
  categories: PlaceCategory[];
  /** Parsed response header metadata. */
  meta: RateLimitMeta;
}

/** Parameters for `client.geocode()` and `client.autocomplete()`. */
export interface ForwardParams {
  /** Free-form street address, postal code, city, or point of interest. */
  q: string;
  /** Optional ISO 3166-1 alpha-2 country code filter (e.g. `"US"`, `"CA"`, `"GB"`). */
  country?: string;
  /** Maximum candidates returned (`1..50`, default `1` on geocode and `5` on autocomplete). */
  limit?: number;
  /** Preferred response language code (`"en"`, `"de"`, `"fr"`, `"ja"`). */
  lang?: string;
  /** Optional proximity bias latitude (`-90..90`). */
  lat?: number;
  /** Optional proximity bias longitude (`-180..180`). */
  lon?: number;
  /** Optional search bias radius in meters (for autocomplete). */
  radius?: number;
  /** Optional bounding box `"minLon,minLat,maxLon,maxLat"`. */
  bbox?: string;
  /** Optional `AbortSignal` to cancel in-flight requests (ideal for browser typeahead). */
  signal?: AbortSignal;
}

/** Parameters for `client.reverse()`. */
export interface ReverseParams {
  /** WGS84 decimal latitude (`-90..90`). */
  lat: number;
  /** WGS84 decimal longitude (`-180..180`). */
  lon: number;
  /** Maximum candidates returned (`1..50`, default `1`). */
  limit?: number;
  /** Preferred response language code. */
  lang?: string;
  /** Optional `AbortSignal` to cancel the request. */
  signal?: AbortSignal;
}

/** Parameters for `client.searchPlaces()`. */
export interface SearchPlacesParams {
  /** Place name or keyword (e.g. `"coffee"`, `"airport"`). */
  q: string;
  /** Optional category slug from `listPlaceCategories()`. */
  category?: string;
  /** Optional ISO 3166-1 alpha-2 country code filter. */
  country?: string;
  /** Optional proximity bias latitude (`-90..90`). */
  lat?: number;
  /** Optional proximity bias longitude (`-180..180`). */
  lon?: number;
  /** Maximum places returned (`1..50`, default `10`). */
  limit?: number;
  /** Optional `AbortSignal` to cancel the request. */
  signal?: AbortSignal;
}

/** Parameters for `client.nearbyPlaces()`. */
export interface NearbyPlacesParams {
  /** Center WGS84 latitude (`-90..90`). */
  lat: number;
  /** Center WGS84 longitude (`-180..180`). */
  lon: number;
  /** Search radius in meters (`1..50000`, default `1000`). */
  radius?: number;
  /** Optional category slug from `listPlaceCategories()`. */
  category?: string;
  /** Maximum places returned (`1..100`, default `10`). */
  limit?: number;
  /** Optional `AbortSignal` to cancel the request. */
  signal?: AbortSignal;
}

/** Configuration options for {@link GeocodingClient}. */
export interface ClientOptions {
  /** Override API base URL (defaults to `"https://api.geocodingapi.dev"`). */
  baseUrl?: string;
  /** Per-request timeout in milliseconds (default `10000`). */
  timeoutMs?: number;
  /** Maximum retries on HTTP `429` or `5xx` transient errors (default `2`). */
  maxRetries?: number;
  /** Custom `fetch` implementation for testing or custom runtimes. */
  fetch?: typeof globalThis.fetch;
}

/** Options for concurrent `client.geocodeBatch()`. */
export interface BatchOptions {
  /** Maximum concurrent in-flight HTTP requests (default `6`, clamped `1..32`). */
  concurrency?: number;
  /** Optional shared `country` hint applied when an item does not set one. */
  country?: string;
  /** Optional `AbortSignal` to cancel remaining batch items. */
  signal?: AbortSignal;
}

/** Per-item outcome returned by `client.geocodeBatch()`. */
export interface BatchItemResult {
  /** Input query string. */
  query: string;
  /** Top geocoded candidate (`null` when no match or when `error` is present). */
  top: GeocodeResult | null;
  /** Full response when successful (`null` on error). */
  response: GeocodeResponse | null;
  /** Error encountered for this item (`null` when successful). */
  error: Error | null;
}

/** Structured error thrown on non-2xx responses from GeocodingAPI.dev. */
export class GeocodingAPIError extends Error {
  /** HTTP status code (e.g. `400`, `401`, `429`, `503`). */
  readonly status: number;
  /** Machine-readable error code (e.g. `"invalid_api_key"`, `"rate_limit_exceeded"`). */
  readonly code: string;
  /** Unique server request identifier when present. */
  readonly requestId: string | null;

  constructor(status: number, code: string, message: string, requestId: string | null = null) {
    super(`GeocodingAPI HTTP ${status} (${code}): ${message}`);
    this.name = 'GeocodingAPIError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

/**
 * Client for the GeocodingAPI.dev v1 REST endpoints.
 */
export class GeocodingClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly maxRetries: number;
  private readonly fetchImpl: typeof globalThis.fetch;

  /**
   * Create a new client authenticated with a `gapi_` API key.
   * Free keys (`1,000 calls/day`, no credit card) can be created at
   * `https://www.geocodingapi.dev/dashboard`.
   */
  constructor(apiKey: string, options: ClientOptions = {}) {
    this.apiKey = String(apiKey || '').trim();
    this.baseUrl = String(options.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.timeoutMs = options.timeoutMs ?? 10_000;
    this.maxRetries = Math.max(0, Math.min(options.maxRetries ?? 2, 5));
    this.fetchImpl = options.fetch ?? globalThis.fetch.bind(globalThis);
  }

  /** Forward geocode an address, postcode, city, or landmark (`GET /v1/geocode`). */
  async geocode(params: ForwardParams): Promise<GeocodeResponse> {
    const q = String(params.q || '').trim();
    if (!q) throw new Error('GeocodingClient.geocode: "q" is required.');
    return this.request<GeocodeResponse>(
      '/v1/geocode',
      {
        q,
        country: params.country ? params.country.trim().toUpperCase() : undefined,
        limit: params.limit,
        lang: params.lang,
        lat: params.lat,
        lon: params.lon,
        bbox: params.bbox,
      },
      params.signal
    );
  }

  /** Low-latency address and place typeahead (`GET /v1/autocomplete`). */
  async autocomplete(params: ForwardParams): Promise<GeocodeResponse> {
    const q = String(params.q || '').trim();
    if (!q) throw new Error('GeocodingClient.autocomplete: "q" is required.');
    return this.request<GeocodeResponse>(
      '/v1/autocomplete',
      {
        q,
        country: params.country ? params.country.trim().toUpperCase() : undefined,
        limit: params.limit,
        lang: params.lang,
        lat: params.lat,
        lon: params.lon,
        radius: params.radius,
        bbox: params.bbox,
      },
      params.signal
    );
  }

  /** Reverse geocode WGS84 decimal coordinates (`GET /v1/reverse`). */
  async reverse(params: ReverseParams): Promise<GeocodeResponse> {
    if (!Number.isFinite(params.lat) || !Number.isFinite(params.lon)) {
      throw new Error('GeocodingClient.reverse: finite numeric "lat" and "lon" are required.');
    }
    return this.request<GeocodeResponse>(
      '/v1/reverse',
      {
        lat: params.lat,
        lon: params.lon,
        limit: params.limit,
        lang: params.lang,
      },
      params.signal
    );
  }

  /** Search OpenStreetMap points of interest by name or category (`GET /v1/places/search`). */
  async searchPlaces(params: SearchPlacesParams): Promise<Record<string, unknown> & { meta: RateLimitMeta }> {
    const q = String(params.q || '').trim();
    if (!q) throw new Error('GeocodingClient.searchPlaces: "q" is required.');
    return this.request<Record<string, unknown> & { meta: RateLimitMeta }>(
      '/v1/places/search',
      {
        q,
        category: params.category,
        country: params.country ? params.country.trim().toUpperCase() : undefined,
        lat: params.lat,
        lon: params.lon,
        limit: params.limit,
      },
      params.signal
    );
  }

  /** Find nearby points of interest within a meter radius (`GET /v1/places/nearby`). */
  async nearbyPlaces(params: NearbyPlacesParams): Promise<Record<string, unknown> & { meta: RateLimitMeta }> {
    if (!Number.isFinite(params.lat) || !Number.isFinite(params.lon)) {
      throw new Error('GeocodingClient.nearbyPlaces: finite numeric "lat" and "lon" are required.');
    }
    return this.request<Record<string, unknown> & { meta: RateLimitMeta }>(
      '/v1/places/nearby',
      {
        lat: params.lat,
        lon: params.lon,
        radius: params.radius,
        category: params.category,
        limit: params.limit,
      },
      params.signal
    );
  }

  /** List all supported OpenStreetMap POI category slugs (`GET /v1/places/categories`). */
  async listPlaceCategories(signal?: AbortSignal): Promise<CategoriesResponse> {
    return this.request<CategoriesResponse>('/v1/places/categories', {}, signal);
  }

  /**
   * Geocode an array of address strings or {@link ForwardParams} concurrently with
   * bounded worker concurrency and automatic retry on transient `429`/`5xx` errors,
   * preserving input order.
   */
  async geocodeBatch(
    inputs: ReadonlyArray<string | ForwardParams>,
    options: BatchOptions = {}
  ): Promise<BatchItemResult[]> {
    const concurrency = Math.max(1, Math.min(options.concurrency ?? 6, 32));
    const out: BatchItemResult[] = new Array<BatchItemResult>(inputs.length);
    let cursor = 0;

    const worker = async (): Promise<void> => {
      while (true) {
        const idx = cursor;
        cursor += 1;
        if (idx >= inputs.length) return;
        const item = inputs[idx]!;
        const req: ForwardParams =
          typeof item === 'string'
            ? { q: item, country: options.country, limit: 1, signal: options.signal }
            : { ...item, country: item.country ?? options.country, signal: item.signal ?? options.signal };
        try {
          const resp = await this.geocode(req);
          out[idx] = {
            query: req.q,
            top: resp.results[0] ?? null,
            response: resp,
            error: null,
          };
        } catch (err) {
          out[idx] = {
            query: req.q,
            top: null,
            response: null,
            error: err instanceof Error ? err : new Error(String(err)),
          };
        }
      }
    };

    const workers: Promise<void>[] = [];
    for (let i = 0; i < Math.min(concurrency, inputs.length); i += 1) {
      workers.push(worker());
    }
    await Promise.all(workers);
    return out;
  }

  private async request<T extends { meta: RateLimitMeta }>(
    path: string,
    query: Record<string, string | number | undefined>,
    externalSignal?: AbortSignal
  ): Promise<T> {
    const u = new URL(`${this.baseUrl}${path}`);
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== '') {
        u.searchParams.set(k, String(v));
      }
    }

    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    if (this.apiKey) {
      headers['X-Api-Key'] = this.apiKey;
    }

    let attempt = 0;
    while (true) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      const onExternalAbort = (): void => controller.abort();
      if (externalSignal) {
        if (externalSignal.aborted) {
          clearTimeout(timer);
          throw externalSignal.reason ?? new Error('Request aborted');
        }
        externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }

      try {
        const resp = await this.fetchImpl(u.toString(), {
          method: 'GET',
          headers,
          signal: controller.signal,
        });

        const limRaw = resp.headers.get('x-ratelimit-limit');
        const remRaw = resp.headers.get('x-ratelimit-remaining');
        const meta: RateLimitMeta = {
          limit: limRaw !== null && limRaw !== '' ? Number.parseInt(limRaw, 10) : null,
          remaining: remRaw !== null && remRaw !== '' ? Number.parseInt(remRaw, 10) : null,
          cache: resp.headers.get('x-cache'),
          requestId: resp.headers.get('x-request-id'),
        };

        const rawText = await resp.text();
        if (!resp.ok) {
          const retryable = resp.status === 429 || resp.status >= 500;
          if (retryable && attempt < this.maxRetries) {
            attempt += 1;
            const delayMs = Math.min(2000, 150 * 2 ** (attempt - 1));
            await new Promise((r) => setTimeout(r, delayMs));
            continue;
          }
          let code = `http_${resp.status}`;
          let msg = rawText || resp.statusText;
          try {
            const parsed = JSON.parse(rawText) as { error?: string; message?: string };
            if (parsed.error) code = parsed.error;
            if (parsed.message) msg = parsed.message;
          } catch {
            // keep fallback text
          }
          throw new GeocodingAPIError(resp.status, code, msg, meta.requestId);
        }

        const data = JSON.parse(rawText) as Record<string, unknown>;
        return { ...data, meta } as T;
      } finally {
        clearTimeout(timer);
        if (externalSignal) {
          externalSignal.removeEventListener('abort', onExternalAbort);
        }
      }
    }
  }
}
