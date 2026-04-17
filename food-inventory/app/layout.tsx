import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Food Inventory Dashboard",
  description: "Internal food inventory tracking — expiry alerts, restock flags, and daily digest",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  )
}
