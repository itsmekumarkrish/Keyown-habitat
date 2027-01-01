const DEFAULT_FROM_EMAIL = 'hello@keyownhabitat.com';
const DEFAULT_REPLY_TO = 'hello@keyownhabitat.com';

function parseEmailList(value) {
    if (!value) return [];
    if (Array.isArray(value)) {
        return value.map((item) => String(item).trim()).filter(Boolean);
    }
    return String(value)
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
}

/**
 * Shared email dispatcher for KeyOwn Habitat serverless functions (Cloudflare Pages, Vercel, Express).
 * Uses pure Web Fetch against Resend API so it runs cleanly in both Workers and Node.js.
 */
async function dispatchEmail({ method = 'POST', body = {}, env }) {
    if (method !== 'POST') {
        return { status: 405, payload: { success: false, error: 'Method Not Allowed' } };
    }

    const runtimeEnv = env || (typeof process !== 'undefined' ? process.env : {});
    const resendApiKey = (runtimeEnv.RESEND_API_KEY || '').trim();

    if (!resendApiKey) {
        return {
            status: 500,
            payload: {
                success: false,
                error: 'RESEND_API_KEY environment variable is missing.'
            }
        };
    }

    const { to, subject, html, text, cc, bcc, fromName, replyTo } = body;
    const toList = parseEmailList(to);
    const recipients = toList.length > 0 ? toList : [DEFAULT_REPLY_TO];
    const senderName = fromName || 'KeyOwn Habitat';
    const configuredFrom = (
        runtimeEnv.EMAIL_FROM ||
        runtimeEnv.RESEND_FROM_EMAIL ||
        DEFAULT_FROM_EMAIL
    ).trim();
    const fromHeader = configuredFrom.includes('<')
        ? configuredFrom
        : `${senderName} <${configuredFrom}>`;

    const ccList = parseEmailList(cc);
    const bccList = parseEmailList(bcc);

    try {
        const resendPayload = {
            from: fromHeader,
            to: recipients,
            subject: subject || 'KeyOwn Habitat — Inquiry Confirmation',
            html: html || `<p>${text || 'Thank you for connecting with KeyOwn Habitat.'}</p>`,
            reply_to: replyTo || DEFAULT_REPLY_TO,
            ...(text ? { text } : {}),
            ...(ccList.length > 0 ? { cc: ccList } : {}),
            ...(bccList.length > 0 ? { bcc: bccList } : {})
        };

        let res;
        let resData = {};
        for (let attempt = 0; attempt < 2; attempt++) {
            res = await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${resendApiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(resendPayload)
            });

            resData = await res.json().catch(() => ({}));
            if (res.ok || res.status !== 429 || attempt === 1) {
                break;
            }
            await new Promise((r) => setTimeout(r, 700));
        }

        if (res.ok) {
            return {
                status: 200,
                payload: {
                    success: true,
                    provider: 'resend',
                    id: resData.id,
                    message: 'Email delivered via Resend'
                }
            };
        }

        return {
            status: res.status || 500,
            payload: {
                success: false,
                provider: 'resend',
                error: resData.message || resData.error || 'Resend API error'
            }
        };
    } catch (err) {
        return {
            status: 500,
            payload: { success: false, provider: 'resend', error: err.message }
        };
    }
}

module.exports = { dispatchEmail };
