const { dispatchEmail } = require('./sendEmail');

const DEFAULT_ALERT_EMAIL = 'hello@keyownhabitat.com, itsmekumarkrish@gmail.com';
const PUBLIC_SITE_URL = 'https://www.keyownhabitat.com';

const ALLOWED_TIMELINES = new Set([
    'Immediately (New Year Offer)',
    'This Week',
    'Within 1 Month'
]);

const ALLOWED_CALL_SLOTS = new Set([
    'Call ASAP (Today)',
    'Morning (10 AM – 1 PM)',
    'Afternoon (2 PM – 5 PM)',
    'Evening (5 PM – 8 PM)'
]);

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function normalizePhone(rawPhone) {
    const digits = String(rawPhone || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
        return digits.slice(2);
    }
    return digits;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

function generateRefId() {
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    return `KOH-2027-${randomPart}`;
}

function formatIndianTimestamp() {
    try {
        return new Intl.DateTimeFormat('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
            timeZone: 'Asia/Kolkata'
        }).format(new Date());
    } catch {
        return new Date().toISOString();
    }
}

function buildWhatsAppLink(phoneDigits, text) {
    return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`;
}

function buildCustomerEmailHtml(lead) {
    return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#eef2f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef2f7;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dbe4ef;">
          <tr>
            <td style="background:#0c2340;padding:22px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <div style="font-size:16px;font-weight:800;letter-spacing:0.08em;color:#ffffff;">KEYOWN HABITAT</div>
                    <div style="font-size:11px;color:#f3d47d;margin-top:3px;font-weight:600;">New Year 2027 Offer &bull; HOS</div>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(197,155,39,0.2);border:1px solid #c59b27;color:#f3d47d;font-size:12px;font-weight:700;font-family:monospace;">${escapeHtml(lead.refId)}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 24px;line-height:1.6;font-size:14px;color:#334155;">
              <p style="margin:0 0 12px;color:#0c2340;font-size:16px;font-weight:700;">Hi ${escapeHtml(lead.name)},</p>
              <p style="margin:0 0 20px;">Thank you for scanning our <strong>New Year 2027 HOS Offer</strong> flyer. Our advisory team has received your inquiry and will walk you through curated opportunities and agreement terms shortly.</p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #dbe4ef;border-radius:10px;overflow:hidden;background:#f8fafc;font-size:13px;">
                <tr>
                  <td colspan="2" style="background:#e8f0f8;color:#0c2340;font-weight:700;padding:10px 16px;">Your Inquiry Summary</td>
                </tr>
                <tr>
                  <td style="padding:10px 16px;color:#64748b;border-top:1px solid #e2e8f0;white-space:nowrap;">Reference ID</td>
                  <td align="right" style="padding:10px 16px;color:#0c2340;font-weight:700;font-family:monospace;border-top:1px solid #e2e8f0;white-space:nowrap;">${escapeHtml(lead.refId)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 16px;color:#64748b;border-top:1px solid #e2e8f0;white-space:nowrap;">City</td>
                  <td align="right" style="padding:10px 16px;color:#0f172a;font-weight:600;border-top:1px solid #e2e8f0;">${escapeHtml(lead.city)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 16px;color:#64748b;border-top:1px solid #e2e8f0;white-space:nowrap;">Participation</td>
                  <td align="right" style="padding:10px 16px;color:#0f172a;font-weight:600;border-top:1px solid #e2e8f0;">${escapeHtml(lead.slab)}</td>
                </tr>
                ${
                    lead.estimateText
                        ? `<tr>
                  <td style="padding:10px 16px;color:#64748b;border-top:1px solid #e2e8f0;white-space:nowrap;">45-Day Est. (Up to 25%*)</td>
                  <td align="right" style="padding:10px 16px;color:#0c2340;font-weight:700;border-top:1px solid #e2e8f0;">${escapeHtml(lead.estimateText)}</td>
                </tr>`
                        : ''
                }
                <tr>
                  <td style="padding:10px 16px;color:#64748b;border-top:1px solid #e2e8f0;white-space:nowrap;">Timeline</td>
                  <td align="right" style="padding:10px 16px;color:#0f172a;font-weight:600;border-top:1px solid #e2e8f0;">${escapeHtml(lead.timeline)}</td>
                </tr>
                ${
                    lead.notes
                        ? `<tr>
                  <td style="padding:10px 16px;color:#64748b;border-top:1px solid #e2e8f0;vertical-align:top;white-space:nowrap;">Notes</td>
                  <td align="right" style="padding:10px 16px;color:#0f172a;font-weight:600;border-top:1px solid #e2e8f0;">${escapeHtml(lead.notes)}</td>
                </tr>`
                        : ''
                }
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:22px;">
                <tr>
                  <td style="padding-bottom:12px;">
                    <a href="${PUBLIC_SITE_URL}" style="display:block;width:100%;box-sizing:border-box;padding:13px 20px;border-radius:10px;background:#0c2340;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;text-align:center;">Visit keyownhabitat.com</a>
                  </td>
                </tr>
                <tr>
                  <td>
                    <a href="mailto:hello@keyownhabitat.com?subject=${encodeURIComponent(`Inquiry ${lead.refId} — ${lead.name}`)}" style="display:block;width:100%;box-sizing:border-box;padding:13px 20px;border-radius:10px;background:#fef8eb;border:1.5px solid #c59b27;color:#7a5c0d;text-decoration:none;font-size:14px;font-weight:700;text-align:center;">Email KeyOwn Habitat</a>
                  </td>
                </tr>
              </table>

              <p style="margin:20px 0 0;font-size:11px;color:#64748b;">*Terms and eligibility conditions apply. Subject to programme agreement terms.</p>

              <p style="margin:18px 0 0;padding-top:16px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
                Warm regards,<br />
                <strong style="color:#0c2340;">KeyOwn Habitat</strong><br />
                hello@keyownhabitat.com &bull; www.keyownhabitat.com
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildTeamEmailHtml(lead, isCallbackUpdate) {
    const customerWaText = `Hi ${lead.name}, thank you for connecting with KeyOwn Habitat (${lead.refId}) regarding our New Year 2027 HOS Offer! When is a good time to walk you through the details?`;
    const customerWaUrl = buildWhatsAppLink(`91${lead.phone}`, customerWaText);
    const badgeTitle = isCallbackUpdate
        ? 'Callback Requested — QR Flyer Lead'
        : 'New Year 2027 QR Flyer Lead';

    return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#eef2f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef2f7;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dbe4ef;">
          <tr>
            <td style="background:#0c2340;padding:18px 24px;color:#ffffff;">
              <div style="font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#f3d47d;font-weight:700;">${escapeHtml(badgeTitle)}</div>
              <div style="font-size:18px;font-weight:700;margin-top:4px;">${escapeHtml(lead.name)} &bull; <span style="font-family:monospace;">${escapeHtml(lead.refId)}</span></div>
            </td>
          </tr>
          <tr>
            <td style="padding:22px 24px;font-size:13px;color:#334155;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
                <tr><td style="padding:9px 14px;color:#64748b;background:#f8fafc;">Timestamp</td><td align="right" style="padding:9px 14px;font-weight:600;background:#f8fafc;">${escapeHtml(lead.timestamp)}</td></tr>
                <tr><td style="padding:9px 14px;color:#64748b;border-top:1px solid #e2e8f0;">Flyer Source</td><td align="right" style="padding:9px 14px;font-family:monospace;font-weight:700;color:#7a5c0d;border-top:1px solid #e2e8f0;">${escapeHtml(lead.source)}</td></tr>
                <tr><td style="padding:9px 14px;color:#64748b;border-top:1px solid #e2e8f0;">Mobile</td><td align="right" style="padding:9px 14px;font-weight:700;border-top:1px solid #e2e8f0;"><a href="tel:+91${escapeHtml(lead.phone)}" style="color:#0c2340;text-decoration:none;">+91 ${escapeHtml(lead.phone)}</a></td></tr>
                <tr><td style="padding:9px 14px;color:#64748b;border-top:1px solid #e2e8f0;">Email</td><td align="right" style="padding:9px 14px;font-weight:600;border-top:1px solid #e2e8f0;">${escapeHtml(lead.email)}</td></tr>
                <tr><td style="padding:9px 14px;color:#64748b;border-top:1px solid #e2e8f0;">City</td><td align="right" style="padding:9px 14px;font-weight:600;border-top:1px solid #e2e8f0;">${escapeHtml(lead.city)}</td></tr>
                <tr><td style="padding:9px 14px;color:#64748b;border-top:1px solid #e2e8f0;">Participation</td><td align="right" style="padding:9px 14px;font-weight:700;color:#0c2340;border-top:1px solid #e2e8f0;">${escapeHtml(lead.slab)}</td></tr>
                ${
                    lead.estimateText
                        ? `<tr><td style="padding:9px 14px;color:#64748b;border-top:1px solid #e2e8f0;">45-Day Est.</td><td align="right" style="padding:9px 14px;font-weight:700;color:#15803d;border-top:1px solid #e2e8f0;">${escapeHtml(lead.estimateText)}</td></tr>`
                        : ''
                }
                <tr><td style="padding:9px 14px;color:#64748b;border-top:1px solid #e2e8f0;">Timeline</td><td align="right" style="padding:9px 14px;font-weight:600;border-top:1px solid #e2e8f0;">${escapeHtml(lead.timeline)}</td></tr>
                ${
                    lead.callSlot
                        ? `<tr><td style="padding:9px 14px;color:#64748b;border-top:1px solid #e2e8f0;">Call Slot</td><td align="right" style="padding:9px 14px;font-weight:700;color:#b45309;border-top:1px solid #e2e8f0;">${escapeHtml(lead.callSlot)}</td></tr>`
                        : ''
                }
                ${
                    lead.notes
                        ? `<tr><td style="padding:9px 14px;color:#64748b;border-top:1px solid #e2e8f0;vertical-align:top;">Notes</td><td align="right" style="padding:9px 14px;font-weight:600;border-top:1px solid #e2e8f0;">${escapeHtml(lead.notes)}</td></tr>`
                        : ''
                }
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:20px;">
                <tr>
                  <td style="padding-bottom:10px;">
                    <a href="tel:+91${escapeHtml(lead.phone)}" style="display:block;width:100%;box-sizing:border-box;padding:12px 18px;border-radius:10px;background:#0c2340;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;text-align:center;">Call Customer</a>
                  </td>
                </tr>
                <tr>
                  <td>
                    <a href="${escapeHtml(customerWaUrl)}" style="display:block;width:100%;box-sizing:border-box;padding:12px 18px;border-radius:10px;background:#16a34a;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;text-align:center;">WhatsApp Customer</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function appendToGoogleSheet(lead, runtimeEnv) {
    const webhookUrl = (runtimeEnv.GOOGLE_SHEET_WEBHOOK_URL || '').trim();
    if (!webhookUrl) {
        return { sent: false, reason: 'GOOGLE_SHEET_WEBHOOK_URL not configured' };
    }

    const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        redirect: 'follow',
        body: JSON.stringify({
            timestamp: lead.timestamp,
            refId: lead.refId,
            source: lead.source,
            name: lead.name,
            phone: `+91 ${lead.phone}`,
            email: lead.email,
            city: lead.city,
            participation: lead.slab,
            estimate: lead.estimateText || '',
            timeline: lead.timeline,
            callSlot: lead.callSlot || '',
            status: lead.callSlot ? 'Callback Requested' : 'New',
            notes: lead.notes || ''
        })
    });

    if (!response.ok) {
        const errText = await response.text().catch(() => '');
        throw new Error(`Google Sheet webhook failed (${response.status}): ${errText.slice(0, 200)}`);
    }

    return { sent: true };
}

function parseBody(rawBody) {
    if (!rawBody) return {};
    if (typeof rawBody === 'string') {
        try {
            return JSON.parse(rawBody);
        } catch {
            return {};
        }
    }
    return rawBody;
}

/**
 * Processes KeyOwn Habitat New Year 2027 QR flyer inquiries and callback requests.
 */
async function processOfferInquiry({ method, body, env }) {
    if (method === 'OPTIONS') {
        return { status: 204, payload: {} };
    }
    if (method !== 'POST') {
        return { status: 405, payload: { success: false, error: 'Method Not Allowed' } };
    }

    const runtimeEnv = env || process.env;
    const data = parseBody(body);

    // Honeypot bot check
    if (data.website && String(data.website).trim() !== '') {
        return {
            status: 200,
            payload: {
                success: true,
                refId: generateRefId(),
                message: 'Thank you for your inquiry.'
            }
        };
    }

    const isCallbackUpdate = data.action === 'schedule_call';
    const name = String(data.name || '').trim().slice(0, 100);
    const phone = normalizePhone(data.phone);
    const email = String(data.email || '').trim().toLowerCase().slice(0, 120);
    const city = String(data.city || '').trim().slice(0, 80);
    const hasExplicitAmount = data.amount !== undefined && data.amount !== null && String(data.amount).trim() !== '';
    const amountNum = Number(String(data.amount || '').replace(/[^\d.]/g, '')) || 0;
    if (hasExplicitAmount && amountNum < 9999) {
        return {
            status: 400,
            payload: { success: false, error: 'Please enter a participation amount of at least ₹9,999.' }
        };
    }
    const slab = amountNum >= 9999
        ? `₹${Math.round(amountNum).toLocaleString('en-IN')}`
        : String(data.slab || '₹70,000').trim().slice(0, 40);
    const estimateText = amountNum >= 9999
        ? `Up to ₹${Math.round(amountNum * 1.25).toLocaleString('en-IN')}* (+₹${Math.round(amountNum * 0.25).toLocaleString('en-IN')} in 45 days)`
        : String(data.estimateText || '').trim().slice(0, 80);
    const rawTimeline = String(data.timeline || 'Immediately (New Year Offer)').trim();
    const timeline = ALLOWED_TIMELINES.has(rawTimeline)
        ? rawTimeline
        : 'Immediately (New Year Offer)';
    const notes = String(data.notes || '').trim().slice(0, 400);
    const source = String(data.source || 'ny2027').trim().slice(0, 60) || 'ny2027';

    if (name.length < 2) {
        return { status: 400, payload: { success: false, error: 'Please enter your full name.' } };
    }
    if (!/^\d{10}$/.test(phone)) {
        return {
            status: 400,
            payload: { success: false, error: 'Please enter a valid 10-digit mobile number.' }
        };
    }
    if (!isValidEmail(email)) {
        return {
            status: 400,
            payload: { success: false, error: 'Please enter a valid email address.' }
        };
    }
    if (city.length < 2) {
        return { status: 400, payload: { success: false, error: 'Please enter your city.' } };
    }

    let callSlot = '';
    if (isCallbackUpdate) {
        const requestedSlot = String(data.callSlot || 'Call ASAP (Today)').trim();
        callSlot = ALLOWED_CALL_SLOTS.has(requestedSlot) ? requestedSlot : 'Call ASAP (Today)';
    }

    const refId =
        isCallbackUpdate && data.refId
            ? String(data.refId).trim().slice(0, 32)
            : generateRefId();

    const lead = {
        refId,
        timestamp: formatIndianTimestamp(),
        source,
        name,
        phone,
        email,
        city,
        slab,
        estimateText,
        timeline,
        callSlot,
        notes
    };

    const teamEmail = (runtimeEnv.TEAM_ALERT_EMAIL || DEFAULT_ALERT_EMAIL).trim();
    const teamCc = (runtimeEnv.TEAM_ALERT_CC || '').trim();

    const channels = {
        sheet: { sent: false },
        customerEmail: { sent: false },
        teamEmail: { sent: false }
    };

    const sendTeamEmail = () =>
        dispatchEmail({
            method: 'POST',
            env: runtimeEnv,
            body: {
                to: teamEmail,
                cc: teamCc,
                replyTo: email,
                fromName: 'KeyOwn Habitat QR Leads',
                subject: isCallbackUpdate
                    ? `[${lead.refId}] Callback Requested (${lead.callSlot}) — ${lead.name}`
                    : `[${lead.refId}] New Year 2027 Flyer Lead — ${lead.name} (${lead.city})`,
                html: buildTeamEmailHtml(lead, isCallbackUpdate)
            }
        })
            .then((res) => {
                channels.teamEmail = {
                    sent: Boolean(res.payload?.success),
                    provider: res.payload?.provider,
                    error: res.payload?.error
                };
            })
            .catch((err) => {
                console.error('[OfferInquiry] Team email error:', err.message);
                channels.teamEmail = { sent: false, error: err.message };
            });

    const sendCustomerEmail = () =>
        dispatchEmail({
            method: 'POST',
            env: runtimeEnv,
            body: {
                to: email,
                replyTo: DEFAULT_ALERT_EMAIL.split(',')[0].trim(),
                fromName: 'KeyOwn Habitat',
                subject: `Welcome to KeyOwn Habitat — Inquiry Received (${lead.refId})`,
                html: buildCustomerEmailHtml(lead)
            }
        })
            .then((res) => {
                channels.customerEmail = {
                    sent: Boolean(res.payload?.success),
                    provider: res.payload?.provider,
                    error: res.payload?.error
                };
            })
            .catch((err) => {
                console.error('[OfferInquiry] Customer email error:', err.message);
                channels.customerEmail = { sent: false, error: err.message };
            });

    const sheetPromise = appendToGoogleSheet(lead, runtimeEnv)
        .then((res) => {
            channels.sheet = res;
        })
        .catch((err) => {
            console.error('[OfferInquiry] Sheet error:', err.message);
            channels.sheet = { sent: false, error: err.message };
        });

    await sendTeamEmail();
    if (!isCallbackUpdate) {
        await new Promise((r) => setTimeout(r, 600));
        await sendCustomerEmail();
    }
    await sheetPromise;

    return {
        status: 200,
        payload: {
            success: true,
            refId: lead.refId,
            channels,
            message: isCallbackUpdate
                ? 'Callback slot scheduled successfully.'
                : 'Inquiry submitted successfully.'
        }
    };
}

module.exports = { processOfferInquiry };
