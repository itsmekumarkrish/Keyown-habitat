import offerInquiry from './lib/offerInquiry.js';

const { processOfferInquiry } = offerInquiry;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/offer-inquiry') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }

      if (request.method !== 'POST') {
        return new Response(JSON.stringify({ success: false, error: 'Method Not Allowed' }), {
          status: 405,
          headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }
        });
      }

      let body = {};
      try {
        body = await request.json();
      } catch {
        body = {};
      }

      const result = await processOfferInquiry({
        method: 'POST',
        body,
        env
      });

      return new Response(JSON.stringify(result.payload), {
        status: result.status,
        headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
