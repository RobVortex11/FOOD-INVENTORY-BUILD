// lib/inventory.ts
// ─────────────────────────────────────────────────────────────
//  Single source of truth for all inventory data.
//  Edit this file to add/remove/update SKUs.
// ─────────────────────────────────────────────────────────────

export type Status = "Fresh" | "Expiring Soon" | "Expired" | "Discontinued" | "On Hold"

export interface InventoryItem {
  sku:           string
  name:          string
  category:      string
  unit:          string
  price:         number
  cost:          number
  distributor:   string
  email:         string
  stock:         number
  reorderLevel:  number
  dateReceived:  string   // ISO YYYY-MM-DD
  expirationDate: string  // ISO YYYY-MM-DD
  status:        Status
  notes:         string
}

export const INVENTORY: InventoryItem[] = [
  { sku:"ME-OIL-001", name:"Batouta Extra Virgin Olive Oil",      category:"Oils & Fats",        unit:"bottle (500ml)", price:14.99, cost:7.20, distributor:"Mediterra Imports LLC",   email:"info@mediterraimports.com",     stock:84,  reorderLevel:20, dateReceived:"2024-08-15", expirationDate:"2026-08-15", status:"Fresh",         notes:"Halal certified" },
  { sku:"ME-TAH-002", name:"Soom Pure Sesame Tahini",             category:"Spreads & Pastes",   unit:"jar (454g)",     price:11.49, cost:5.80, distributor:"Soom Foods Direct",       email:"wholesale@soomfoods.com",       stock:52,  reorderLevel:15, dateReceived:"2024-09-01", expirationDate:"2025-06-30", status:"Expiring Soon", notes:"Stir before use" },
  { sku:"ME-ZAT-003", name:"Ziyad Za'atar Blend",                 category:"Spices & Herbs",     unit:"bag (397g)",     price:7.99,  cost:3.50, distributor:"Ziyad Bros Importing",    email:"orders@ziyad.com",             stock:130, reorderLevel:30, dateReceived:"2024-10-05", expirationDate:"2027-01-10", status:"Fresh",         notes:"Mix with olive oil for dipping" },
  { sku:"ME-RIC-004", name:"Hana Egyptian Short-Grain Rice",      category:"Grains & Legumes",   unit:"bag (2.27kg)",   price:8.49,  cost:3.90, distributor:"Mediterra Imports LLC",   email:"info@mediterraimports.com",     stock:200, reorderLevel:50, dateReceived:"2024-07-20", expirationDate:"2027-12-01", status:"Fresh",         notes:"Store in cool, dry place" },
  { sku:"ME-LEN-005", name:"Sadaf Red Lentils",                   category:"Grains & Legumes",   unit:"bag (907g)",     price:5.99,  cost:2.60, distributor:"Sadaf Foods",             email:"sales@sadaf.com",              stock:175, reorderLevel:40, dateReceived:"2024-11-01", expirationDate:"2028-03-15", status:"Fresh",         notes:"No soaking required" },
  { sku:"ME-SUM-006", name:"Ziyad Sumac Powder",                  category:"Spices & Herbs",     unit:"jar (283g)",     price:6.49,  cost:2.80, distributor:"Ziyad Bros Importing",    email:"orders@ziyad.com",             stock:88,  reorderLevel:20, dateReceived:"2024-03-15", expirationDate:"2025-04-01", status:"Expiring Soon", notes:"Great on fattoush and kebabs" },
  { sku:"ME-GHP-007", name:"Nouri Ghee (Clarified Butter)",       category:"Oils & Fats",        unit:"jar (454g)",     price:16.99, cost:8.50, distributor:"Nouri Specialty Foods",   email:"trade@nourfoods.com",          stock:40,  reorderLevel:10, dateReceived:"2023-12-31", expirationDate:"2024-12-31", status:"Expired",       notes:"DO NOT SELL — quarantine batch 2312" },
  { sku:"ME-BUL-008", name:"Ziyad Fine Bulgur Wheat",             category:"Grains & Legumes",   unit:"bag (907g)",     price:5.49,  cost:2.20, distributor:"Ziyad Bros Importing",    email:"orders@ziyad.com",             stock:110, reorderLevel:25, dateReceived:"2024-09-10", expirationDate:"2027-09-01", status:"Fresh",         notes:"No cooking needed for tabbouleh" },
  { sku:"ME-CUM-009", name:"Sadaf Ground Cumin",                  category:"Spices & Herbs",     unit:"tin (113g)",     price:4.29,  cost:1.75, distributor:"Sadaf Foods",             email:"sales@sadaf.com",              stock:95,  reorderLevel:25, dateReceived:"2024-11-30", expirationDate:"2026-11-30", status:"Fresh",         notes:"Toast before grinding for deeper flavor" },
  { sku:"ME-POG-010", name:"Cortas Pomegranate Molasses",         category:"Sauces & Condiments",unit:"bottle (300ml)", price:9.99,  cost:4.80, distributor:"Cortas USA",              email:"info@cortasusa.com",           stock:60,  reorderLevel:15, dateReceived:"2024-05-20", expirationDate:"2026-05-20", status:"Fresh",         notes:"Refrigerate after opening" },
  { sku:"ME-FRK-011", name:"Canaan Freekeh (Roasted Green Wheat)",category:"Grains & Legumes",   unit:"bag (500g)",     price:12.99, cost:6.40, distributor:"Canaan Palestine",        email:"wholesale@canaanpalestine.com", stock:35,  reorderLevel:10, dateReceived:"2024-02-28", expirationDate:"2026-02-28", status:"Fresh",         notes:"Fair trade certified" },
  { sku:"ME-ROS-012", name:"Sadaf Rose Water",                    category:"Baking & Flavoring", unit:"bottle (300ml)", price:5.29,  cost:2.10, distributor:"Sadaf Foods",             email:"sales@sadaf.com",              stock:72,  reorderLevel:20, dateReceived:"2024-01-15", expirationDate:"2025-07-15", status:"Expiring Soon", notes:"Keep away from direct sunlight" },
  { sku:"ME-ALO-013", name:"Ziyad Aleppo Pepper Flakes",          category:"Spices & Herbs",     unit:"bag (170g)",     price:8.79,  cost:3.90, distributor:"Ziyad Bros Importing",    email:"orders@ziyad.com",             stock:0,   reorderLevel:15, dateReceived:"2024-10-01", expirationDate:"2029-01-01", status:"Discontinued",  notes:"Supplier discontinued this SKU" },
]

// ── Computed helpers ─────────────────────────────────────────

export function daysUntilExpiry(item: InventoryItem): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const exp = new Date(item.expirationDate)
  exp.setHours(0, 0, 0, 0)
  return Math.round((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export function margin(item: InventoryItem): number {
  return (item.price - item.cost) / item.price
}

export function needsRestock(item: InventoryItem): boolean {
  return item.stock < item.reorderLevel && item.status !== "Discontinued"
}

export function getAlertLevel(item: InventoryItem): "expired" | "critical" | "warning" | "monitor" | "ok" {
  const days = daysUntilExpiry(item)
  if (item.status === "Expired" || days < 0)  return "expired"
  if (days <= 30)                              return "critical"
  if (days <= 60)                              return "warning"
  if (days <= 90)                              return "monitor"
  return "ok"
}

export function getDigestData() {
  const items = INVENTORY
  const today = new Date()

  const expired      = items.filter(i => getAlertLevel(i) === "expired")
  const critical     = items.filter(i => getAlertLevel(i) === "critical")
  const warning      = items.filter(i => getAlertLevel(i) === "warning")
  const restock      = items.filter(i => needsRestock(i))
  const fresh        = items.filter(i => i.status === "Fresh")
  const totalValue   = items.reduce((sum, i) => sum + (i.cost * i.stock), 0)
  const avgMargin    = items.filter(i => i.status === "Fresh").reduce((sum, i) => sum + margin(i), 0) / (fresh.length || 1)

  // Items of the month candidates: expiring within 60 days, still sellable
  const itemsOfMonth = items
    .filter(i => {
      const days = daysUntilExpiry(i)
      return days > 0 && days <= 60 && i.status !== "Discontinued" && i.status !== "Expired"
    })
    .sort((a, b) => daysUntilExpiry(a) - daysUntilExpiry(b))

  return { expired, critical, warning, restock, fresh, totalValue, avgMargin, itemsOfMonth, today }
}
