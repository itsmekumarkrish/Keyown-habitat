const { processOfferInquiry } = require('../lib/offerInquiry');

module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    const result = await processOfferInquiry({
        method: req.method,
        body: req.body,
        env: process.env
    });

    if (result.status === 204) {
        return res.status(204).end();
    }
    return res.status(result.status).json(result.payload);
};
