import offerInquiry from '../../lib/offerInquiry.js';

const { processOfferInquiry } = offerInquiry;

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
};

export async function onRequestOptions() {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost(context) {
    let body = {};
    try {
        body = await context.request.json();
    } catch {
        body = {};
    }

    const result = await processOfferInquiry({
        method: 'POST',
        body,
        env: context.env
    });

    return new Response(JSON.stringify(result.payload), {
        status: result.status,
        headers: {
            'Content-Type': 'application/json',
            ...CORS_HEADERS
        }
    });
}
