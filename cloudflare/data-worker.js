/**
 * FRAME ATLAS Stage24-A — Cloudflare Data & Geocode Proxy Worker
 * Serves separated public catalog/editorial/shoot-case/image datasets from R2 (`FRAME_ATLAS_DATA`)
 * so GitHub Pages only needs to host lightweight program UI files.
 *
 * Personal user records (localStorage / IndexedDB) are NEVER stored or processed on this Worker.
 */

const ALLOWED_ORIGINS = new Set([
  'https://casio8000.github.io',
  'http://localhost:8080',
  'http://localhost:3000',
  'http://127.0.0.1:8080',
  'http://127.0.0.1:3000'
]);

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const extra = String(env.ALLOWED_ORIGIN || '').trim();
  const allowOrigin =
    ALLOWED_ORIGINS.has(origin) || (extra && origin === extra) || /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(origin)
      ? origin
      : 'https://casio8000.github.io';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, If-None-Match',
    'Vary': 'Origin'
  };
}

function contentTypeFor(key) {
  const lower = key.toLowerCase();
  if (lower.endsWith('.json')) return 'application/json; charset=utf-8';
  if (lower.endsWith('.js')) return 'application/javascript; charset=utf-8';
  if (lower.endsWith('.css')) return 'text/css; charset=utf-8';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'application/octet-stream';
}

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(JSON.stringify({ ok: false, error: 'METHOD_NOT_ALLOWED' }), {
        status: 405,
        headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' }
      });
    }

    const url = new URL(request.url);
    const pathname = url.pathname.replace(/^\/+/, '');

    if (pathname === 'api/health') {
      return new Response(JSON.stringify({
        ok: true,
        service: 'frame-atlas-data-worker',
        r2Bound: !!env.FRAME_ATLAS_DATA,
        kakaoGeocodeConfigured: !!env.KAKAO_REST_API_KEY
      }), {
        status: 200,
        headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }

    if (pathname === 'api/geocode/address') {
      if (!env.KAKAO_REST_API_KEY) {
        return new Response(JSON.stringify({
          ok: false,
          code: 'MISSING_SECRET',
          message: 'KAKAO_REST_API_KEY secret is not configured.',
          missing: ['KAKAO_REST_API_KEY']
        }), {
          status: 503,
          headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
        });
      }
      const query = (url.searchParams.get('query') || '').trim();
      if (!query) {
        return new Response(JSON.stringify({ ok: false, code: 'EMPTY_QUERY', message: 'query parameter is required.' }), {
          status: 400,
          headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
        });
      }
      const kakaoUrl = `https://dapi.kakao.com/v2/local/search/address.json?query=${encodeURIComponent(query)}`;
      const upstream = await fetch(kakaoUrl, {
        headers: { Authorization: `KakaoAK ${env.KAKAO_REST_API_KEY}` }
      });
      const body = await upstream.text();
      return new Response(body, {
        status: upstream.status,
        headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }

    if (!env.FRAME_ATLAS_DATA) {
      return new Response(JSON.stringify({ ok: false, error: 'R2_BUCKET_NOT_BOUND' }), {
        status: 500,
        headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' }
      });
    }

    const key = pathname || 'DATA_MANIFEST.json';
    if (key.includes('..')) {
      return new Response('Forbidden', { status: 403, headers: cors });
    }

    const obj = await env.FRAME_ATLAS_DATA.get(key);
    if (!obj) {
      return new Response(JSON.stringify({ ok: false, error: 'NOT_FOUND', key }), {
        status: 404,
        headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }

    const headers = new Headers(cors);
    headers.set('Content-Type', contentTypeFor(key));
    if (obj.httpEtag) headers.set('ETag', obj.httpEtag);
    headers.set(
      'Cache-Control',
      key === 'DATA_MANIFEST.json'
        ? 'no-store'
        : 'public, max-age=300, stale-while-revalidate=86400'
    );

    return new Response(request.method === 'HEAD' ? null : obj.body, {
      status: 200,
      headers
    });
  }
};
