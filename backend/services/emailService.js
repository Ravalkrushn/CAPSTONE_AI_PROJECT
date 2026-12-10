import nodemailer from 'nodemailer';

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user, pass }
  });
}

function getStatusBadgeStyle(status = 'Pending') {
  const s = String(status).toLowerCase();
  if (s === 'resolved' || s === 'completed' || s === 'active' || s === 'success') {
    return 'background:#10b981;color:#ffffff;';
  }
  if (s === 'critical' || s === 'high' || s === 'failed') {
    return 'background:#ef4444;color:#ffffff;';
  }
  if (s === 'in progress' || s === 'medium' || s === 'warning') {
    return 'background:#f59e0b;color:#0f172a;';
  }
  return 'background:#3b82f6;color:#ffffff;';
}

/**
 * Builds a branded UrbanPulse AI HTML email template.
 */
export function buildUrbanPulseEmail({
  title,
  subtitle = 'Ahmedabad Smart City Civic Operations',
  referenceId = '',
  status = 'Pending',
  greeting = 'Hello,',
  message = '',
  details = [],
  ctaText = 'Open UrbanPulse AI',
  ctaUrl = process.env.FRONTEND_URL || 'http://localhost:5173'
}) {
  const badgeStyle = getStatusBadgeStyle(status);
  const detailsRows = details
    .filter(d => d && d.label)
    .map(
      d => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;width:38%;"><strong>${d.label}</strong></td>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;">${d.value ?? '-'}</td>
      </tr>`
    )
    .join('');

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(15,23,42,0.08);">
          <!-- Header with UrbanPulse AI Logo -->
          <tr>
            <td style="background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);padding:24px 28px;color:#ffffff;border-bottom:3px solid #38bdf8;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <table cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="background:#0284c7;border-radius:8px;width:36px;height:36px;text-align:center;vertical-align:middle;">
                          <span style="font-size:18px;line-height:36px;color:#ffffff;font-weight:bold;">&#x223F;</span>
                        </td>
                        <td style="padding-left:12px;">
                          <div style="font-size:20px;font-weight:700;letter-spacing:0.3px;color:#ffffff;">
                            UrbanPulse <span style="color:#38bdf8;">AI</span>
                          </div>
                          <div style="font-size:12px;color:#94a3b8;margin-top:2px;">${subtitle}</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;padding:6px 14px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;${badgeStyle}">
                      ${status}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px;">
              <h2 style="margin:0 0 8px;color:#0f172a;font-size:20px;">${title}</h2>
              ${referenceId ? `<div style="margin-bottom:14px;font-family:monospace;font-size:13px;color:#3b82f6;font-weight:600;">Reference ID: ${referenceId}</div>` : ''}
              <p style="margin:0 0 12px;color:#334155;font-size:14px;line-height:1.6;">${greeting}</p>
              <p style="margin:0 0 20px;color:#334155;font-size:14px;line-height:1.6;">${message}</p>

              ${detailsRows ? `
              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin-bottom:22px;">
                ${detailsRows}
              </table>` : ''}

              <div style="text-align:center;margin:24px 0 8px;">
                <a href="${ctaUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:12px 26px;border-radius:8px;font-size:14px;font-weight:600;">
                  ${ctaText}
                </a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f8fafc;padding:16px 28px;border-top:1px solid #e2e8f0;text-align:center;color:#64748b;font-size:12px;">
              <strong>UrbanPulse AI</strong> &bull; Smart City Civic Operations &amp; Risk Intelligence<br />
              Ahmedabad Municipal Corporation &bull; Automated Notification Service
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Non-blocking email sender. Safely skips if SMTP credentials are not configured.
 */
export async function sendEmail({ to, subject, html }) {
  try {
    if (!to || (Array.isArray(to) && to.length === 0)) {
      return { skipped: true, reason: 'No recipient' };
    }

    const transporter = createTransporter();
    if (!transporter) {
      return { skipped: true, reason: 'SMTP not configured' };
    }

    const from = process.env.SMTP_FROM || `"UrbanPulse AI" <${process.env.SMTP_USER}>`;
    const info = await transporter.sendMail({
      from,
      to: Array.isArray(to) ? to.join(', ') : to,
      subject,
      html
    });

    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.warn('Email delivery skipped/failed:', err.message);
    return { sent: false, error: err.message };
  }
}
