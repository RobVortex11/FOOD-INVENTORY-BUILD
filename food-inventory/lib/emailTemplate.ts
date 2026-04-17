// lib/emailTemplate.ts
// ─────────────────────────────────────────────────────────────
//  Builds the HTML email digest sent via Resend
// ─────────────────────────────────────────────────────────────

import { InventoryItem, daysUntilExpiry, getDigestData } from "./inventory"

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

function formatCurrency(n: number): string {
  return "$" + n.toFixed(2)
}

function itemRow(item: InventoryItem, accentColor: string, extraCol: string): string {
  return `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid rgba(0,0,0,0.06);font-family:'Georgia',serif;font-size:13px;font-weight:600;color:#1A3C5E;">${item.sku}</td>
      <td style="padding:10px 14px;border-bottom:1px solid rgba(0,0,0,0.06);font-family:'Georgia',serif;font-size:13px;">${item.name}</td>
      <td style="padding:10px 14px;border-bottom:1px solid rgba(0,0,0,0.06);font-family:'Georgia',serif;font-size:13px;color:${accentColor};font-weight:700;">${extraCol}</td>
      <td style="padding:10px 14px;border-bottom:1px solid rgba(0,0,0,0.06);font-family:'Georgia',serif;font-size:12px;color:#888;">${item.notes}</td>
    </tr>`
}

function section(title: string, bgColor: string, accentColor: string, rows: string, colLabel: string): string {
  if (!rows) return ""
  return `
  <div style="margin:20px 0;border-radius:8px;overflow:hidden;border:1px solid rgba(0,0,0,0.08);">
    <div style="background:${accentColor};padding:12px 16px;">
      <strong style="color:#fff;font-family:'Georgia',serif;font-size:13px;letter-spacing:0.5px;">${title}</strong>
    </div>
    <table style="width:100%;border-collapse:collapse;background:${bgColor};">
      <tr style="background:rgba(0,0,0,0.04);">
        <th style="padding:7px 14px;text-align:left;font-family:sans-serif;font-size:11px;color:#666;font-weight:600;">SKU</th>
        <th style="padding:7px 14px;text-align:left;font-family:sans-serif;font-size:11px;color:#666;font-weight:600;">PRODUCT</th>
        <th style="padding:7px 14px;text-align:left;font-family:sans-serif;font-size:11px;color:#666;font-weight:600;">${colLabel}</th>
        <th style="padding:7px 14px;text-align:left;font-family:sans-serif;font-size:11px;color:#666;font-weight:600;">NOTES</th>
      </tr>
      ${rows}
    </table>
  </div>`
}

export function buildDigestEmail(): { subject: string; html: string } {
  const { expired, critical, warning, restock, fresh, totalValue, avgMargin, itemsOfMonth, today } = getDigestData()

  const dateStr = today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
  const sheetUrl = process.env.SHEET_URL || "#"

  // Subject line
  const alerts: string[] = []
  if (expired.length)  alerts.push(`🔴 ${expired.length} Expired`)
  if (critical.length) alerts.push(`🟠 ${critical.length} Expiring Soon`)
  if (restock.length)  alerts.push(`⚠️ ${restock.length} Restock`)
  const subject = alerts.length
    ? `Food Inventory: ${alerts.join(" · ")}`
    : "✅ Food Inventory Digest — All Clear"

  // Build row groups
  const expiredRows   = expired.map(i => itemRow(i, "#C0392B", `${Math.abs(daysUntilExpiry(i))} days ago`)).join("")
  const criticalRows  = critical.map(i => itemRow(i, "#D35400", `${daysUntilExpiry(i)} days left`)).join("")
  const warningRows   = warning.map(i => itemRow(i, "#B7770D", `${daysUntilExpiry(i)} days left`)).join("")
  const restockRows   = restock.map(i => itemRow(i, "#E67E22", `${i.stock} in stock / reorder at ${i.reorderLevel}`)).join("")
  const monthRows     = itemsOfMonth.map(i => itemRow(i, "#2D7D46", `Exp ${formatDate(i.expirationDate)} · ${formatCurrency(i.price)}`)).join("")

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F4F1EC;">
<div style="max-width:640px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

  <!-- Header -->
  <div style="background:#1A3C5E;padding:32px 36px 24px;">
    <p style="margin:0 0 4px;color:#8FBBE8;font-family:sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;">Daily Digest</p>
    <h1 style="margin:0;color:#fff;font-family:'Georgia',serif;font-size:24px;font-weight:normal;">🛒 Food Inventory Report</h1>
    <p style="margin:8px 0 0;color:#8FBBE8;font-family:sans-serif;font-size:13px;">${dateStr}</p>
  </div>

  <!-- Stats bar -->
  <div style="display:flex;background:#EAF0F7;padding:0;">
    <div style="flex:1;padding:16px 20px;border-right:1px solid #D5E1F0;text-align:center;">
      <div style="font-family:'Georgia',serif;font-size:26px;font-weight:bold;color:#1A3C5E;">${fresh.length}</div>
      <div style="font-family:sans-serif;font-size:11px;color:#666;margin-top:2px;">Fresh SKUs</div>
    </div>
    <div style="flex:1;padding:16px 20px;border-right:1px solid #D5E1F0;text-align:center;">
      <div style="font-family:'Georgia',serif;font-size:26px;font-weight:bold;color:#C0392B;">${expired.length + critical.length}</div>
      <div style="font-family:sans-serif;font-size:11px;color:#666;margin-top:2px;">Need Action</div>
    </div>
    <div style="flex:1;padding:16px 20px;border-right:1px solid #D5E1F0;text-align:center;">
      <div style="font-family:'Georgia',serif;font-size:26px;font-weight:bold;color:#E67E22;">${restock.length}</div>
      <div style="font-family:sans-serif;font-size:11px;color:#666;margin-top:2px;">Restock Alerts</div>
    </div>
    <div style="flex:1;padding:16px 20px;text-align:center;">
      <div style="font-family:'Georgia',serif;font-size:26px;font-weight:bold;color:#2D7D46;">${(avgMargin * 100).toFixed(1)}%</div>
      <div style="font-family:sans-serif;font-size:11px;color:#666;margin-top:2px;">Avg Margin</div>
    </div>
  </div>

  <!-- Body -->
  <div style="padding:24px 28px;">

    ${expired.length ? section("🔴 EXPIRED — DO NOT SELL", "#FADBD8", "#C0392B", expiredRows, "EXPIRED") : ""}
    ${critical.length ? section("🟠 EXPIRING WITHIN 30 DAYS", "#FAE5D3", "#D35400", criticalRows, "DAYS LEFT") : ""}
    ${restock.length ? section("⚠️ RESTOCK NEEDED", "#FEF9E7", "#E8A020", restockRows, "STOCK STATUS") : ""}
    ${warning.length ? section("👁 MONITOR — 30–60 DAYS", "#EBF5FB", "#1A5276", warningRows, "DAYS LEFT") : ""}

    ${itemsOfMonth.length ? `
    <div style="margin:24px 0 8px;padding:14px 18px;background:#D5F5E3;border-left:4px solid #2D7D46;border-radius:0 8px 8px 0;">
      <p style="margin:0 0 4px;font-family:sans-serif;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#2D7D46;font-weight:600;">💡 Discounted Items of the Month Candidates</p>
      <p style="margin:0;font-family:'Georgia',serif;font-size:13px;color:#1A3C5E;">These ${itemsOfMonth.length} item${itemsOfMonth.length > 1 ? "s" : ""} expire within 60 days — consider promoting them now to protect margin.</p>
    </div>
    ${section("📦 MOVE THESE FIRST", "#F9FFF9", "#2D7D46", monthRows, "EXPIRY · PRICE")}
    ` : ""}

    ${!expired.length && !critical.length && !restock.length ? `
    <div style="text-align:center;padding:32px;background:#D5F5E3;border-radius:8px;margin:16px 0;">
      <p style="margin:0;font-family:'Georgia',serif;font-size:18px;color:#1E8449;">✅ All clear — no urgent alerts today.</p>
    </div>` : ""}

  </div>

  <!-- Footer -->
  <div style="background:#F4F1EC;padding:20px 28px;text-align:center;border-top:1px solid #E0D9CF;">
    <a href="${sheetUrl}" style="display:inline-block;padding:10px 24px;background:#1A3C5E;color:#fff;text-decoration:none;border-radius:6px;font-family:sans-serif;font-size:13px;font-weight:600;margin-bottom:12px;">Open Inventory Sheet →</a>
    <p style="margin:0;font-family:sans-serif;font-size:11px;color:#999;">Sent automatically every morning · Food Inventory System</p>
  </div>

</div>
</body>
</html>`

  return { subject, html }
}
