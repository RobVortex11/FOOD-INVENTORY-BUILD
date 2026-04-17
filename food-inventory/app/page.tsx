// app/page.tsx
// ─────────────────────────────────────────────────────────────
//  Server-rendered dashboard — reads inventory at build/request time
// ─────────────────────────────────────────────────────────────

import { INVENTORY, daysUntilExpiry, margin, needsRestock, getAlertLevel, getDigestData } from "@/lib/inventory"

const STATUS_STYLES: Record<string, string> = {
  "Fresh":         "bg-emerald-100 text-emerald-800",
  "Expiring Soon": "bg-orange-100 text-orange-800",
  "Expired":       "bg-red-100 text-red-800",
  "Discontinued":  "bg-gray-100 text-gray-500",
  "On Hold":       "bg-yellow-100 text-yellow-800",
}

const ALERT_ROW: Record<string, string> = {
  expired:  "bg-red-50 border-l-4 border-red-500",
  critical: "bg-orange-50 border-l-4 border-orange-400",
  warning:  "bg-yellow-50",
  monitor:  "",
  ok:       "",
}

export default function Page() {
  const { expired, critical, restock, fresh, totalValue, avgMargin, itemsOfMonth } = getDigestData()
  const items = INVENTORY.map(i => ({
    ...i,
    days:       daysUntilExpiry(i),
    marginPct:  (margin(i) * 100).toFixed(1),
    restock:    needsRestock(i),
    alertLevel: getAlertLevel(i),
  }))

  const today = new Date().toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric", year:"numeric" })

  return (
    <main style={{ fontFamily: "'Georgia', 'Times New Roman', serif", background: "#F4F1EC", minHeight: "100vh", padding: "32px 20px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ background: "#1A3C5E", borderRadius: 12, padding: "28px 36px", marginBottom: 24, color: "#fff" }}>
          <p style={{ margin: "0 0 4px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#8FBBE8" }}>Internal Dashboard</p>
          <h1 style={{ margin: "0 0 6px", fontSize: 28, fontWeight: "normal" }}>🛒 Food Inventory</h1>
          <p style={{ margin: 0, fontSize: 13, color: "#8FBBE8" }}>{today}</p>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Fresh SKUs",     value: fresh.length,                     color: "#2D7D46" },
            { label: "Need Action",    value: expired.length + critical.length,  color: "#C0392B" },
            { label: "Restock Alerts", value: restock.length,                   color: "#E67E22" },
            { label: "Avg Margin",     value: (avgMargin * 100).toFixed(1) + "%", color: "#1A3C5E" },
          ].map(s => (
            <div key={s.label} style={{ background: "#fff", borderRadius: 10, padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
              <div style={{ fontSize: 32, fontWeight: "bold", color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: "#888", marginTop: 4, fontFamily: "sans-serif" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Items of the month callout */}
        {itemsOfMonth.length > 0 && (
          <div style={{ background: "#D5F5E3", border: "1px solid #A9DFBF", borderLeft: "4px solid #2D7D46", borderRadius: 8, padding: "14px 20px", marginBottom: 24 }}>
            <p style={{ margin: "0 0 4px", fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "#2D7D46", fontFamily: "sans-serif", fontWeight: 600 }}>
              💡 Discounted Items of the Month — Move These First
            </p>
            <p style={{ margin: 0, fontSize: 14, color: "#1A3C5E" }}>
              {itemsOfMonth.map(i => i.name).join(" · ")}
            </p>
          </div>
        )}

        {/* Full Catalog Table */}
        <div style={{ background: "#fff", borderRadius: 12, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <div style={{ background: "#2D7D46", padding: "14px 24px" }}>
            <h2 style={{ margin: 0, color: "#fff", fontSize: 15, fontWeight: 600, fontFamily: "sans-serif" }}>📦 Full Catalog</h2>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#F4F6F7" }}>
                  {["SKU","Product","Category","Stock","Reorder","Margin","Expiration","Days Left","Status","Restock?"].map(h => (
                    <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, color: "#666", fontFamily: "sans-serif", fontWeight: 600, letterSpacing: 0.5, borderBottom: "1px solid #E0E0E0" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.sku} className={ALERT_ROW[item.alertLevel]} style={{ borderBottom: "1px solid #F0F0F0" }}>
                    <td style={{ padding: "10px 14px", fontWeight: 700, color: "#1A3C5E", whiteSpace: "nowrap" }}>{item.sku}</td>
                    <td style={{ padding: "10px 14px" }}>{item.name}</td>
                    <td style={{ padding: "10px 14px", color: "#666", fontFamily: "sans-serif", fontSize: 12 }}>{item.category}</td>
                    <td style={{ padding: "10px 14px", textAlign: "center", fontFamily: "sans-serif" }}>{item.stock}</td>
                    <td style={{ padding: "10px 14px", textAlign: "center", fontFamily: "sans-serif", color: "#888" }}>{item.reorderLevel}</td>
                    <td style={{ padding: "10px 14px", textAlign: "center", fontFamily: "sans-serif", color: "#1A5276", fontWeight: 600 }}>{item.marginPct}%</td>
                    <td style={{ padding: "10px 14px", fontFamily: "sans-serif", fontSize: 12, whiteSpace: "nowrap" }}>
                      {new Date(item.expirationDate).toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" })}
                    </td>
                    <td style={{ padding: "10px 14px", textAlign: "center", fontFamily: "sans-serif", fontWeight: 600,
                      color: item.days < 0 ? "#C0392B" : item.days <= 30 ? "#D35400" : item.days <= 60 ? "#B7770D" : "#666" }}>
                      {item.days < 0 ? `${Math.abs(item.days)}d ago` : `${item.days}d`}
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontFamily: "sans-serif", fontWeight: 600 }}
                        className={STATUS_STYLES[item.status] || ""}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ padding: "10px 14px", textAlign: "center", fontFamily: "sans-serif", fontWeight: 700,
                      color: item.restock ? "#C0392B" : "#2D7D46" }}>
                      {item.restock ? "⚠ YES" : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p style={{ textAlign: "center", marginTop: 24, fontSize: 12, color: "#999", fontFamily: "sans-serif" }}>
          Food Inventory System · Updates daily · {INVENTORY.length} SKUs tracked
        </p>
      </div>
    </main>
  )
}
