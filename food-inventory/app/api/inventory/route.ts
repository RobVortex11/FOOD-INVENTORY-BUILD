// app/api/inventory/route.ts
// ─────────────────────────────────────────────────────────────
//  Returns full inventory + computed fields as JSON.
//  Used by the frontend dashboard.
// ─────────────────────────────────────────────────────────────

import { NextResponse } from "next/server"
import { INVENTORY, daysUntilExpiry, margin, needsRestock, getAlertLevel, getDigestData } from "@/lib/inventory"

export async function GET() {
  const items = INVENTORY.map(item => ({
    ...item,
    daysUntilExpiry: daysUntilExpiry(item),
    margin:          parseFloat((margin(item) * 100).toFixed(1)),
    needsRestock:    needsRestock(item),
    alertLevel:      getAlertLevel(item),
  }))

  const summary = getDigestData()

  return NextResponse.json({
    items,
    summary: {
      total:           items.length,
      fresh:           summary.fresh.length,
      expiringSoon:    summary.critical.length,
      expired:         summary.expired.length,
      needRestock:     summary.restock.length,
      totalCostValue:  parseFloat(summary.totalValue.toFixed(2)),
      avgMarginPct:    parseFloat((summary.avgMargin * 100).toFixed(1)),
      itemsOfMonth:    summary.itemsOfMonth.map(i => i.sku),
    }
  })
}
