import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';

import { GeocodingAPIError, GeocodingClient } from '../dist/mod.js';

function startMockServer() {
  let transientCount = 0;
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    if (u.pathname === '/v1/places/categories') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ count: 1, source: 'osm_tags', categories: [{ category: 'cafe', osm_tag: 'amenity:cafe' }] }));
      return;
    }

    if (req.headers['x-api-key'] !== 'gapi_valid') {
      res.writeHead(401, { 'Content-Type': 'application/json', 'X-Request-Id': 'req-401' });
      res.end(JSON.stringify({ ok: false, error: 'invalid_api_key', message: 'Invalid API key format.' }));
      return;
    }

    if (u.searchParams.get('q') === 'RETRY_ME' && transientCount < 1) {
      transientCount += 1;
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'upstream_unavailable', message: 'Try again.' }));
      return;
    }

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'X-RateLimit-Limit': '1000',
      'X-RateLimit-Remaining': '999',
      'X-Cache': 'HIT',
      'X-Request-Id': 'req-ok',
    });
    res.end(
      JSON.stringify({
        ok: true,
        request_id: 'req-ok',
        count: 1,
        results: [
          {
            formatted: '10 Downing Street, London, SW1A 2AA, GB',
            lat: 51.503396,
            lon: -0.12764,
            type: 'house',
            confidence: 0.9912,
            match_quality: 'primary',
            components: {
              name: '10 Downing Street',
              house_number: '10',
              street: 'Downing Street',
              city: 'London',
              state: null,
              postcode: 'SW1A 2AA',
              country: 'United Kingdom',
              country_code: 'GB',
            },
          },
        ],
      })
    );
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({
        baseUrl: `http://127.0.0.1:${server.address().port}`,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

test('geocode, reverse, autocomplete, retry, and geocodeBatch work end-to-end', async () => {
  const mock = await startMockServer();
  try {
    const client = new GeocodingClient('gapi_valid', { baseUrl: mock.baseUrl, maxRetries: 2 });

    const res = await client.geocode({ q: '10 Downing Street', country: 'gb', limit: 1 });
    assert.equal(res.results[0].match_quality, 'primary');
    assert.equal(res.results[0].components.postcode, 'SW1A 2AA');
    assert.equal(res.meta.limit, 1000);
    assert.equal(res.meta.remaining, 999);
    assert.equal(res.meta.cache, 'HIT');

    const rev = await client.reverse({ lat: 51.503396, lon: -0.12764 });
    assert.equal(rev.results.length, 1);

    const ac = await client.autocomplete({ q: '10 Downing', country: 'GB' });
    assert.equal(ac.count, 1);

    const cats = await client.listPlaceCategories();
    assert.equal(cats.categories[0].category, 'cafe');

    const batch = await client.geocodeBatch(['10 Downing Street', 'RETRY_ME'], { concurrency: 2, country: 'GB' });
    assert.equal(batch.length, 2);
    assert.equal(batch[0].error, null);
    assert.equal(batch[1].error, null);
    assert.equal(batch[1].top.components.country_code, 'GB');

    const bad = new GeocodingClient('bad_key', { baseUrl: mock.baseUrl, maxRetries: 0 });
    await assert.rejects(
      () => bad.geocode({ q: 'Berlin' }),
      (err) => err instanceof GeocodingAPIError && err.status === 401 && err.code === 'invalid_api_key'
    );
  } finally {
    await mock.close();
  }
});
