export interface QuotationLineItemRecord {
  product_name_snapshot: string;
  quantity: number | string;
  unit: string;
  product_specific_requirements?: string | null;
  packaging_requirements?: string | null;
}

export interface QuotationEmailData {
  quotationId: string;
  referenceNo: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  generalNotes?: string | null;
  createdAt?: string | null;
  items: QuotationLineItemRecord[];
  siteUrl: string;
}

export interface ContactEmailData {
  inquiryId: string;
  fullName: string;
  companyName?: string | null;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  createdAt?: string | null;
  siteUrl: string;
}

function escapeHtml(value: unknown): string {
  const str = String(value ?? "");
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatTimestamp(iso?: string | null): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "Just now";
  return date.toLocaleString("en-GB", {
    timeZone: "Asia/Dubai",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }) + " GST (Dubai)";
}

function wrapEmailShell(title: string, bodyHtml: string, footerHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#EFECE4;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#06152D;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#EFECE4;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="max-width:640px;width:100%;background-color:#FFFFFF;border:1px solid #D9D2C5;">
          <!-- Header -->
          <tr>
            <td style="background-color:#06152D;padding:28px 32px;border-bottom:3px solid #C59B3E;">
              <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;letter-spacing:1.5px;color:#F6F4EF;">
                MORYA FOODSTUFF TRADING LLC
              </p>
              <p style="margin:6px 0 0 0;font-size:11px;font-weight:600;letter-spacing:2.4px;text-transform:uppercase;color:#C59B3E;">
                Commercial Trading Desk &bull; Dubai, UAE
              </p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:28px 32px;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#050E1F;padding:20px 32px;border-top:1px solid #C59B3E;">
              ${footerHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildQuotationEmail(data: QuotationEmailData): {
  subject: string;
  html: string;
  text: string;
} {
  const baseUrl = data.siteUrl.replace(/\/+$/, "");
  const adminUrl = `${baseUrl}/admin/quotations/${encodeURIComponent(data.quotationId)}`;
  const timestamp = formatTimestamp(data.createdAt);

  const subject = `Commercial RFQ ${data.referenceNo} — ${data.companyName}`;

  const itemRowsHtml =
    data.items.length > 0
      ? data.items
          .map((item, idx) => {
            const specs: string[] = [];
            if (item.product_specific_requirements) {
              specs.push(
                `<strong>Specs:</strong> ${escapeHtml(item.product_specific_requirements)}`
              );
            }
            if (item.packaging_requirements) {
              specs.push(
                `<strong>Packaging:</strong> ${escapeHtml(item.packaging_requirements)}`
              );
            }
            const specsHtml =
              specs.length > 0
                ? `<div style="margin-top:4px;font-size:12px;color:#344257;line-height:1.45;">${specs.join("<br />")}</div>`
                : `<div style="margin-top:4px;font-size:12px;color:#64748B;">Standard export grade</div>`;

            return `
              <tr>
                <td style="padding:12px 10px;border-bottom:1px solid #E5DDCF;font-size:12px;color:#64748B;vertical-align:top;width:28px;">${idx + 1}.</td>
                <td style="padding:12px 10px;border-bottom:1px solid #E5DDCF;font-size:14px;font-weight:600;color:#06152D;vertical-align:top;">
                  ${escapeHtml(item.product_name_snapshot)}
                  ${specsHtml}
                </td>
                <td style="padding:12px 10px;border-bottom:1px solid #E5DDCF;font-size:13px;font-weight:700;color:#06152D;text-align:right;white-space:nowrap;vertical-align:top;">
                  ${escapeHtml(item.quantity)} ${escapeHtml(item.unit)}
                </td>
              </tr>`;
          })
          .join("")
      : `<tr><td colspan="3" style="padding:12px;font-size:13px;color:#64748B;">Item count: ${data.items.length}</td></tr>`;

  const notesBlockHtml = data.generalNotes
    ? `
      <div style="margin-top:22px;padding:16px 18px;background-color:#F6F4EF;border:1px solid #D9D2C5;">
        <p style="margin:0 0 6px 0;font-size:10px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:#C59B3E;">
          General Buyer Remarks &amp; Schedule
        </p>
        <p style="margin:0;font-size:13px;line-height:1.55;color:#06152D;white-space:pre-line;">
          ${escapeHtml(data.generalNotes)}
        </p>
      </div>`
    : "";

  const bodyHtml = `
    <!-- Reference Banner -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F6F4EF;border-left:4px solid #C59B3E;margin-bottom:24px;">
      <tr>
        <td style="padding:16px 20px;">
          <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#2B7A30;">
            New Commercial Quotation Request
          </p>
          <p style="margin:4px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:700;color:#06152D;letter-spacing:0.5px;">
            ${escapeHtml(data.referenceNo)}
          </p>
          <p style="margin:4px 0 0 0;font-size:12px;color:#344257;">
            Received ${escapeHtml(timestamp)}
          </p>
        </td>
      </tr>
    </table>

    <!-- Buyer Details -->
    <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:#C59B3E;">
      Buyer &amp; Entity Details
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #D9D2C5;border-collapse:collapse;margin-bottom:24px;">
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;background-color:#FAF9F6;font-size:12px;font-weight:600;color:#344257;width:36%;">Company / Entity</td>
        <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;font-size:13px;font-weight:700;color:#06152D;">${escapeHtml(data.companyName)}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;background-color:#FAF9F6;font-size:12px;font-weight:600;color:#344257;">Authorized Contact</td>
        <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;font-size:13px;color:#06152D;">${escapeHtml(data.contactPerson)}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;background-color:#FAF9F6;font-size:12px;font-weight:600;color:#344257;">Corporate Email</td>
        <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;font-size:13px;">
          <a href="mailto:${escapeHtml(data.email)}" style="color:#06152D;font-weight:600;text-decoration:underline;">${escapeHtml(data.email)}</a>
        </td>
      </tr>
      ${
        data.phone
          ? `<tr>
              <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;background-color:#FAF9F6;font-size:12px;font-weight:600;color:#344257;">Telephone / Mobile</td>
              <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;font-size:13px;color:#06152D;">${escapeHtml(data.phone)}</td>
            </tr>`
          : ""
      }
      <tr>
        <td style="padding:10px 14px;background-color:#FAF9F6;font-size:12px;font-weight:600;color:#344257;">Operating Country</td>
        <td style="padding:10px 14px;font-size:13px;color:#06152D;">${escapeHtml(data.country || "Not specified")}</td>
      </tr>
    </table>

    <!-- Commodity Line Items -->
    <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:#C59B3E;">
      Requested Commodities (${data.items.length})
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #D9D2C5;border-collapse:collapse;">
      <thead>
        <tr style="background-color:#06152D;color:#F6F4EF;">
          <th align="left" style="padding:10px;font-size:10px;letter-spacing:1.4px;text-transform:uppercase;">#</th>
          <th align="left" style="padding:10px;font-size:10px;letter-spacing:1.4px;text-transform:uppercase;">Commodity &amp; Specifications</th>
          <th align="right" style="padding:10px;font-size:10px;letter-spacing:1.4px;text-transform:uppercase;">Volume</th>
        </tr>
      </thead>
      <tbody>
        ${itemRowsHtml}
      </tbody>
    </table>

    ${notesBlockHtml}

    <!-- CTA -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:26px;">
      <tr>
        <td align="left">
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background-color:#C59B3E;color:#06152D;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;padding:14px 24px;">
            Review Quotation in Admin Portal &rarr;
          </a>
        </td>
      </tr>
    </table>
  `;

  const footerHtml = `
    <p style="margin:0;font-size:11px;color:#F6F4EF;opacity:0.85;line-height:1.5;">
      Morya Foodstuff Trading LLC &bull; Automated B2B RFQ Notification
    </p>
    <p style="margin:4px 0 0 0;font-size:11px;color:#C59B3E;line-height:1.5;">
      Tip: Replying directly to this email addresses ${escapeHtml(data.contactPerson)} (${escapeHtml(data.email)}).
    </p>
  `;

  const itemLinesText = data.items
    .map((item, idx) => {
      const parts = [`${idx + 1}. ${item.product_name_snapshot} — ${item.quantity} ${item.unit}`];
      if (item.product_specific_requirements) {
        parts.push(`   Specs: ${item.product_specific_requirements}`);
      }
      if (item.packaging_requirements) {
        parts.push(`   Packaging: ${item.packaging_requirements}`);
      }
      return parts.join("\n");
    })
    .join("\n");

  const text = [
    "MORYA FOODSTUFF TRADING LLC — COMMERCIAL QUOTATION REQUEST",
    `Reference: ${data.referenceNo}`,
    `Received: ${timestamp}`,
    "",
    "BUYER DETAILS",
    `Company: ${data.companyName}`,
    `Contact: ${data.contactPerson}`,
    `Email: ${data.email}`,
    data.phone ? `Phone: ${data.phone}` : null,
    data.country ? `Country: ${data.country}` : null,
    "",
    `REQUESTED COMMODITIES (${data.items.length})`,
    itemLinesText,
    data.generalNotes ? `\nGENERAL NOTES\n${data.generalNotes}` : null,
    "",
    `Review in Admin Portal: ${adminUrl}`,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  return {
    subject,
    html: wrapEmailShell(subject, bodyHtml, footerHtml),
    text,
  };
}

export function buildContactEmail(data: ContactEmailData): {
  subject: string;
  html: string;
  text: string;
} {
  const baseUrl = data.siteUrl.replace(/\/+$/, "");
  const adminUrl = `${baseUrl}/admin/dashboard`;
  const timestamp = formatTimestamp(data.createdAt);

  const subject = `Trade Desk Inquiry: ${data.subject} — ${data.companyName || data.fullName}`;

  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F6F4EF;border-left:4px solid #C59B3E;margin-bottom:24px;">
      <tr>
        <td style="padding:16px 20px;">
          <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#2B7A30;">
            New Commercial Contact Inquiry
          </p>
          <p style="margin:4px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#06152D;">
            ${escapeHtml(data.subject)}
          </p>
          <p style="margin:4px 0 0 0;font-size:12px;color:#344257;">
            Received ${escapeHtml(timestamp)}
          </p>
        </td>
      </tr>
    </table>

    <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:#C59B3E;">
      Sender Information
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #D9D2C5;border-collapse:collapse;margin-bottom:24px;">
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;background-color:#FAF9F6;font-size:12px;font-weight:600;color:#344257;width:36%;">Full Name</td>
        <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;font-size:13px;font-weight:700;color:#06152D;">${escapeHtml(data.fullName)}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;background-color:#FAF9F6;font-size:12px;font-weight:600;color:#344257;">Company</td>
        <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;font-size:13px;color:#06152D;">${escapeHtml(data.companyName || "Not provided")}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;background-color:#FAF9F6;font-size:12px;font-weight:600;color:#344257;">Email</td>
        <td style="padding:10px 14px;border-bottom:1px solid #E5DDCF;font-size:13px;">
          <a href="mailto:${escapeHtml(data.email)}" style="color:#06152D;font-weight:600;text-decoration:underline;">${escapeHtml(data.email)}</a>
        </td>
      </tr>
      ${
        data.phone
          ? `<tr>
              <td style="padding:10px 14px;background-color:#FAF9F6;font-size:12px;font-weight:600;color:#344257;">Phone</td>
              <td style="padding:10px 14px;font-size:13px;color:#06152D;">${escapeHtml(data.phone)}</td>
            </tr>`
          : ""
      }
    </table>

    <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:#C59B3E;">
      Message
    </p>
    <div style="padding:16px 18px;background-color:#F6F4EF;border:1px solid #D9D2C5;">
      <p style="margin:0;font-size:13px;line-height:1.6;color:#06152D;white-space:pre-line;">
        ${escapeHtml(data.message)}
      </p>
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:26px;">
      <tr>
        <td align="left">
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background-color:#C59B3E;color:#06152D;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;padding:14px 24px;">
            Open Admin Trading Desk &rarr;
          </a>
        </td>
      </tr>
    </table>
  `;

  const footerHtml = `
    <p style="margin:0;font-size:11px;color:#F6F4EF;opacity:0.85;line-height:1.5;">
      Morya Foodstuff Trading LLC &bull; Automated Trade Desk Inquiry Notification
    </p>
    <p style="margin:4px 0 0 0;font-size:11px;color:#C59B3E;line-height:1.5;">
      Tip: Replying directly to this email addresses ${escapeHtml(data.fullName)} (${escapeHtml(data.email)}).
    </p>
  `;

  const text = [
    "MORYA FOODSTUFF TRADING LLC — TRADE DESK INQUIRY",
    `Subject: ${data.subject}`,
    `Received: ${timestamp}`,
    "",
    `From: ${data.fullName}`,
    `Company: ${data.companyName || "Not provided"}`,
    `Email: ${data.email}`,
    data.phone ? `Phone: ${data.phone}` : null,
    "",
    "MESSAGE",
    data.message,
    "",
    `Admin Portal: ${adminUrl}`,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  return {
    subject,
    html: wrapEmailShell(subject, bodyHtml, footerHtml),
    text,
  };
}
