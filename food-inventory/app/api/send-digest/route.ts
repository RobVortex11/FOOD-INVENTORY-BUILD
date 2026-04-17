// app/api/send-digest/route.ts
// ─────────────────────────────────────────────────────────────
//  Called automatically every morning at 8am by Vercel cron.
//  Also callable manually: POST /api/send-digest
//  Protected by CRON_SECRET header.
// ─────────────────────────────────────────────────────────────

import { NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"
import { buildDigestEmail } from "@/lib/emailTemplate"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function GET(req: NextRequest) {
  // Verify cron secret so only Vercel (or you) can trigger this
  const authHeader = req.headers.get("authorization")
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { subject, html } = buildDigestEmail()

    const { data, error } = await resend.emails.send({
      from:    process.env.ALERT_EMAIL_FROM!,
      to:      process.env.ALERT_EMAIL_TO!,
      subject,
      html,
    })

    if (error) {
      console.error("Resend error:", error)
      return NextResponse.json({ error }, { status: 500 })
    }

    return NextResponse.json({ success: true, emailId: data?.id, subject })

  } catch (err) {
    console.error("Digest error:", err)
    return NextResponse.json({ error: "Failed to send digest" }, { status: 500 })
  }
}

// Manual POST trigger (e.g. from a button in your dashboard)
export async function POST(req: NextRequest) {
  return GET(req)
}
