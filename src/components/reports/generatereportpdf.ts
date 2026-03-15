// src/utils/generateReportPDF.ts

import { User, Vendor } from "@/src/types/authTypes";
import { MonthlySummaryData } from "@/src/types/vendorTypes";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

const MONTH_FULL = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const CAT_LABELS: Record<string, string> = {
  ZAKAAT: "Zakat", SADAQAH: "Sadaqah", LILLAH: "Lillah", GENERAL: "General",
};

const CAT_COLORS: Record<string, string> = {
  ZAKAAT:  "#10b981",
  SADAQAH: "#6366f1",
  LILLAH:  "#ec4899",
  GENERAL: "#f59e0b",
};

const CAT_ICONS: Record<string, string> = {
  ZAKAAT:  "🌿",
  SADAQAH: "✨",
  LILLAH:  "💝",
  GENERAL: "⭐",
};

// ─────────────────────────────────────────────────────────────────────────────
// HTML TEMPLATE
// ─────────────────────────────────────────────────────────────────────────────
function buildPDFHTML(
  data: MonthlySummaryData,
  month: number,
  year: number,
  vendor: Vendor,
  user: User,
): string {
  const monthName  = MONTH_FULL[month - 1];
  const catTotal   = Object.values(data.categoryTotals).reduce((s, v) => s + (v as number), 0);
  const paidPct    = data.paidMembers + data.pendingMembers > 0
    ? Math.round((data.paidMembers / (data.paidMembers + data.pendingMembers)) * 100)
    : 0;
  const generatedAt = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata", dateStyle: "long", timeStyle: "short",
  });

  // Category rows
  const catRows = Object.entries(data.categoryTotals)
    .map(([key, amt]) => {
      const pct  = catTotal > 0 ? ((amt as number) / catTotal * 100).toFixed(1) : "0";
      const fill = catTotal > 0 ? ((amt as number) / catTotal * 100) : 0;
      const color = CAT_COLORS[key] ?? "#6b7280";
      const icon  = CAT_ICONS[key] ?? "•";
      return `
        <tr class="cat-row">
          <td class="cat-name">
            <span class="cat-icon">${icon}</span>
            <span>${CAT_LABELS[key] ?? key}</span>
          </td>
          <td>
            <div class="bar-wrap">
              <div class="bar-track">
                <div class="bar-fill" style="width:${fill}%; background:${color};"></div>
              </div>
              <span class="bar-pct" style="color:${color};">${pct}%</span>
            </div>
          </td>
          <td class="cat-amt" style="color:${color};">₹${(amt as number).toLocaleString()}</td>
        </tr>`;
    }).join("");

  // Member rows
  const memberRows = data.members.map((m, i) => {
    const isPaid     = m.status === "PAID";
    const statusColor = isPaid ? "#10b981" : "#f59e0b";
    const statusBg   = isPaid ? "#d1fae5" : "#fef3c7";
    const catColor   = m.donationType ? (CAT_COLORS[m.donationType] ?? "#6b7280") : "#6b7280";
    const catLabel   = m.donationType ? (CAT_LABELS[m.donationType] ?? m.donationType) : "—";
    const rowBg      = i % 2 === 0 ? "#ffffff" : "#fafafa";

    return `
      <tr style="background:${rowBg};">
        <td class="member-num">${i + 1}</td>
        <td class="member-name">
          <div class="avatar" style="background:${catColor}22; color:${catColor};">
            ${m.fullname.charAt(0).toUpperCase()}
          </div>
          <div>
            <div class="member-fullname">${m.fullname}</div>
          </div>
        </td>
        <td>
          <span class="type-badge" style="background:${catColor}18; color:${catColor};">
            ${catLabel}
          </span>
        </td>
        <td class="member-amount" style="color:${isPaid ? "#111827" : statusColor};">
          ${isPaid ? `₹${m.amount.toLocaleString()}` : "—"}
        </td>
        <td>
          <span class="status-chip" style="background:${statusBg}; color:${statusColor};">
            ${isPaid ? "✓ Paid" : "⏳ Pending"}
          </span>
        </td>
      </tr>`;
  }).join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Monthly Report — ${monthName} ${year}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: -apple-system, 'Helvetica Neue', Arial, sans-serif;
      background: #f8fafc;
      color: #111827;
      font-size: 13px;
      line-height: 1.5;
    }

    /* ── Page wrapper ── */
    .page { max-width: 800px; margin: 0 auto; padding: 0; }

    /* ── Header ── */
    .header {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      padding: 36px 40px 28px;
      position: relative;
      overflow: hidden;
    }
    .header::before {
      content: "";
      position: absolute;
      top: -60px; right: -60px;
      width: 200px; height: 200px;
      border-radius: 50%;
      background: rgba(200,169,110,0.12);
    }
    .header::after {
      content: "";
      position: absolute;
      bottom: -40px; left: -40px;
      width: 140px; height: 140px;
      border-radius: 50%;
      background: rgba(200,169,110,0.07);
    }
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
    }
    .org-block {}
    .org-badge {
      display: inline-block;
      background: rgba(200,169,110,0.18);
      border: 1px solid rgba(200,169,110,0.35);
      color: #C8A96E;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      padding: 4px 12px;
      border-radius: 100px;
      margin-bottom: 8px;
    }
    .org-name {
      font-size: 24px;
      font-weight: 900;
      color: #ffffff;
      letter-spacing: -0.5px;
      margin-bottom: 4px;
    }
    .org-contact {
      font-size: 11px;
      color: rgba(255,255,255,0.55);
    }
    .report-period {
      text-align: right;
    }
    .period-label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: rgba(255,255,255,0.45);
      margin-bottom: 4px;
    }
    .period-value {
      font-size: 22px;
      font-weight: 900;
      color: #C8A96E;
      letter-spacing: -0.3px;
    }
    .period-year {
      font-size: 13px;
      color: rgba(255,255,255,0.5);
      margin-top: 2px;
    }

    /* Gold divider */
    .gold-line {
      height: 1px;
      background: linear-gradient(90deg, rgba(200,169,110,0), rgba(200,169,110,0.6), rgba(200,169,110,0));
      margin: 16px 0;
    }

    .header-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .meta-item { font-size: 11px; color: rgba(255,255,255,0.45); }
    .meta-item strong { color: rgba(255,255,255,0.75); }

    /* ── Body ── */
    .body { padding: 28px 40px; }

    /* ── Stats row ── */
    .stats-row {
      display: flex;
      gap: 14px;
      margin-bottom: 28px;
    }
    .stat-card {
      flex: 1;
      background: #ffffff;
      border-radius: 14px;
      padding: 18px 16px;
      border: 1px solid #e5e7eb;
      text-align: center;
      box-shadow: 0 1px 6px rgba(0,0,0,0.05);
    }
    .stat-val {
      font-size: 24px;
      font-weight: 900;
      margin-bottom: 4px;
    }
    .stat-lbl {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #9ca3af;
    }

    /* ── Section header ── */
    .section-hdr {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 14px;
      margin-top: 24px;
    }
    .section-line {
      flex: 1;
      height: 1px;
      background: #e5e7eb;
    }
    .section-title {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #6b7280;
      white-space: nowrap;
    }

    /* ── Progress bar card ── */
    .progress-card {
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 18px 20px;
      margin-bottom: 24px;
      box-shadow: 0 1px 6px rgba(0,0,0,0.04);
    }
    .progress-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }
    .progress-title { font-size: 13px; font-weight: 700; color: #374151; }
    .progress-pct   { font-size: 20px; font-weight: 900; color: #C8A96E; }
    .progress-track {
      height: 10px;
      background: #f3f4f6;
      border-radius: 6px;
      overflow: hidden;
      margin-bottom: 8px;
    }
    .progress-fill {
      height: 100%;
      border-radius: 6px;
      background: linear-gradient(90deg, #C8A96E, #E2C38F);
    }
    .progress-meta {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #9ca3af;
      font-weight: 600;
    }
    .dot-green { display:inline-block; width:7px; height:7px; border-radius:50%; background:#10b981; margin-right:4px; }
    .dot-amber { display:inline-block; width:7px; height:7px; border-radius:50%; background:#f59e0b; margin-right:4px; }

    /* ── Category table ── */
    .cat-table {
      width: 100%;
      border-collapse: collapse;
      background: #ffffff;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid #e5e7eb;
      margin-bottom: 24px;
      box-shadow: 0 1px 6px rgba(0,0,0,0.04);
    }
    .cat-table th {
      background: #f9fafb;
      padding: 10px 16px;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #9ca3af;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
    }
    .cat-row td { padding: 12px 16px; border-bottom: 1px solid #f3f4f6; }
    .cat-row:last-child td { border-bottom: none; }
    .cat-name {
      display: flex;
      align-items: center;
      gap: 9px;
      font-weight: 700;
      font-size: 13px;
    }
    .cat-icon { font-size: 16px; }
    .bar-wrap  { display: flex; align-items: center; gap: 10px; }
    .bar-track { flex: 1; height: 7px; background: #f3f4f6; border-radius: 4px; overflow: hidden; }
    .bar-fill  { height: 100%; border-radius: 4px; }
    .bar-pct   { font-size: 11px; font-weight: 700; width: 38px; text-align: right; }
    .cat-amt   { font-size: 14px; font-weight: 900; text-align: right; white-space: nowrap; }

    /* ── Members table ── */
    .members-table {
      width: 100%;
      border-collapse: collapse;
      background: #ffffff;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid #e5e7eb;
      box-shadow: 0 1px 6px rgba(0,0,0,0.04);
    }
    .members-table th {
      background: #f9fafb;
      padding: 10px 16px;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #9ca3af;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
    }
    .members-table td { padding: 11px 16px; vertical-align: middle; }
    .members-table tr:not(:last-child) td { border-bottom: 1px solid #f3f4f6; }
    .member-num   { font-size: 11px; color: #d1d5db; font-weight: 700; width: 28px; }
    .member-name  { display: flex; align-items: center; gap: 10px; }
    .avatar {
      width: 30px; height: 30px; border-radius: 9px;
      display: flex; align-items: center; justify-content: center;
      font-size: 13px; font-weight: 900; flex-shrink: 0;
    }
    .member-fullname { font-size: 12px; font-weight: 700; color: #111827; }
    .type-badge {
      display: inline-block;
      padding: 3px 9px;
      border-radius: 100px;
      font-size: 10px;
      font-weight: 700;
    }
    .member-amount { font-size: 13px; font-weight: 800; text-align: right; }
    .status-chip {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 100px;
      font-size: 10px;
      font-weight: 800;
    }

    /* ── Footer ── */
    .footer {
      background: #1a1a2e;
      padding: 20px 40px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 32px;
    }
    .footer-left { font-size: 11px; color: rgba(255,255,255,0.4); }
    .footer-dua  { font-size: 14px; color: rgba(255,255,255,0.6); font-style: italic; }
    .footer-right { font-size: 10px; color: rgba(255,255,255,0.3); text-align: right; }
  </style>
</head>
<body>
<div class="page">

  <!-- ── HEADER ── -->
  <div class="header">
    <div class="header-top">
      <div class="org-block">
        <div class="org-badge">Monthly Report</div>
        <div class="org-name">${vendor.organizationName}</div>
        <div class="org-contact">${vendor.email} &nbsp;·&nbsp; ${vendor.phone}</div>
      </div>
      <div class="report-period">
        <div class="period-label">Period</div>
        <div class="period-value">${monthName}</div>
        <div class="period-year">${year}</div>
      </div>
    </div>
    <div class="gold-line"></div>
    <div class="header-meta">
      <div class="meta-item">Prepared by: <strong>${user.fullname}</strong></div>
      <div class="meta-item">Generated: <strong>${generatedAt}</strong></div>
    </div>
  </div>

  <!-- ── BODY ── -->
  <div class="body">

    <!-- Stats -->
    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-val" style="color:#C8A96E;">₹${data.totalAmount.toLocaleString()}</div>
        <div class="stat-lbl">Total Collected</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" style="color:#10b981;">${data.paidMembers}</div>
        <div class="stat-lbl">Members Paid</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" style="color:#f59e0b;">${data.pendingMembers}</div>
        <div class="stat-lbl">Members Pending</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" style="color:#6366f1;">${paidPct}%</div>
        <div class="stat-lbl">Completion Rate</div>
      </div>
    </div>

    <!-- Progress -->
    <div class="progress-card">
      <div class="progress-top">
        <span class="progress-title">Collection Progress — ${monthName} ${year}</span>
        <span class="progress-pct">${paidPct}%</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${paidPct}%;"></div>
      </div>
      <div class="progress-meta">
        <span><span class="dot-green"></span>${data.paidMembers} members paid</span>
        <span><span class="dot-amber"></span>${data.pendingMembers} members pending</span>
      </div>
    </div>

    <!-- Category breakdown -->
    <div class="section-hdr">
      <span class="section-title">Category Breakdown</span>
      <div class="section-line"></div>
    </div>
    <table class="cat-table">
      <thead>
        <tr>
          <th style="width:140px;">Category</th>
          <th>Distribution</th>
          <th style="text-align:right; width:120px;">Amount</th>
        </tr>
      </thead>
      <tbody>${catRows}</tbody>
    </table>

    <!-- Members -->
    <div class="section-hdr">
      <span class="section-title">Member-wise Details (${data.members.length} members)</span>
      <div class="section-line"></div>
    </div>
    <table class="members-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Member</th>
          <th>Type</th>
          <th style="text-align:right;">Amount</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>${memberRows}</tbody>
    </table>

  </div>

  <!-- ── FOOTER ── -->
  <div class="footer">
    <div class="footer-left">${vendor.organizationName} &nbsp;·&nbsp; ${monthName} ${year} Report</div>
    <div class="footer-dua">Alhamdulillah 🤲</div>
    <div class="footer-right">Auto-generated<br/>${generatedAt}</div>
  </div>

</div>
</body>
</html>`.trim();
}

// ─────────────────────────────────────────────────────────────────────────────
// EXPORT FUNCTION — call this from the screen
// ─────────────────────────────────────────────────────────────────────────────
export async function downloadReportPDF(
  data: MonthlySummaryData,
  month: number,
  year: number,
  vendor: Vendor,
  user: User,
): Promise<void> {
  const html = buildPDFHTML(data, month, year, vendor, user);

  const { uri } = await Print.printToFileAsync({
    html,
    base64: false,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      dialogTitle: `Report — ${MONTH_FULL[month - 1]} ${year}`,
      UTI: "com.adobe.pdf",
    });
  }
}