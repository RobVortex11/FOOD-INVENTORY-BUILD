# 🛒 Food Inventory System

Automated food inventory tracking with expiry alerts, restock flags, and daily email digests — built with Next.js, deployed on Vercel, emails via Resend.

**No subscription. No vendor lock-in. You own it completely.**

---

## What It Does

- **Live dashboard** — full catalog with color-coded expiry and restock alerts
- **Daily digest email** — sent every morning at 8am via Resend
- **Items of the Month** — auto-surfaces items expiring within 60 days for discounting
- **REST API** — `/api/inventory` returns full catalog as JSON
- **Vercel cron** — triggers email automatically, no manual intervention needed

---

## Tech Stack

| Layer    | Tool        | Cost  |
|----------|-------------|-------|
| Frontend | Next.js 14  | Free  |
| Hosting  | Vercel      | Free  |
| Email    | Resend      | Free (100 emails/day) |
| Repo     | GitHub      | Free  |

---

## Step-by-Step Deployment

### Step 1 — Prerequisites

Make sure you have these installed:
- [Node.js 18+](https://nodejs.org) — run `node -v` to check
- [Git](https://git-scm.com) — run `git --version` to check
- A [GitHub account](https://github.com)
- A [Vercel account](https://vercel.com) — free, sign up with GitHub
- A [Resend account](https://resend.com) — free, up to 100 emails/day

---

### Step 2 — Clone and Install

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/food-inventory.git
cd food-inventory

# Install dependencies
npm install
```

---

### Step 3 — Set Up Resend

1. Go to [resend.com](https://resend.com) and create a free account
2. Go to **API Keys** → **Create API Key** → copy the key (starts with `re_`)
3. Go to **Domains** → add and verify your domain (or use Resend's test domain for now)

---

### Step 4 — Configure Environment Variables (local)

```bash
# Copy the example file
cp .env.example .env.local
```

Open `.env.local` and fill in your values:

```env
RESEND_API_KEY=re_your_actual_key_here
ALERT_EMAIL_FROM=inventory@yourdomain.com
ALERT_EMAIL_TO=you@youremail.com
CRON_SECRET=make-up-any-random-string-here
SHEET_URL=https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID
```

> ⚠️ Never commit `.env.local` to GitHub. It's already in `.gitignore`.

---

### Step 5 — Test Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you should see the inventory dashboard.

Test the email endpoint:
```bash
curl -X GET http://localhost:3000/api/send-digest \
  -H "Authorization: Bearer your-cron-secret-here"
```

Check your inbox — the digest email should arrive within seconds.

---

### Step 6 — Push to GitHub

```bash
# Initialize git if not already done
git init
git add .
git commit -m "Initial commit — Food Inventory System"

# Create a new repo on GitHub at github.com/new
# Then push:
git remote add origin https://github.com/YOUR_USERNAME/food-inventory.git
git branch -M main
git push -u origin main
```

---

### Step 7 — Deploy to Vercel

**Option A — Vercel CLI (fastest)**
```bash
npm install -g vercel
vercel
```
Follow the prompts. When asked "Link to existing project?" say No and create new.

**Option B — Vercel Dashboard**
1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **Import** next to your `food-inventory` GitHub repo
3. Click **Deploy** — Vercel auto-detects Next.js

---

### Step 8 — Add Environment Variables to Vercel

1. In your Vercel project → **Settings** → **Environment Variables**
2. Add each variable from your `.env.local`:

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | `re_your_key` |
| `ALERT_EMAIL_FROM` | `inventory@yourdomain.com` |
| `ALERT_EMAIL_TO` | `you@youremail.com` |
| `CRON_SECRET` | `your-random-secret` |
| `SHEET_URL` | Your Google Sheet URL |

3. Click **Save** → go to **Deployments** → **Redeploy** to pick up the new vars

---

### Step 9 — Verify the Cron Job

The `vercel.json` file already configures the cron:
```json
{ "crons": [{ "path": "/api/send-digest", "schedule": "0 8 * * *" }] }
```

This runs every day at 8:00am UTC. To verify:
1. Vercel Dashboard → your project → **Cron Jobs** tab
2. You'll see `send-digest` listed with last/next run times
3. Click **Trigger** to run it manually right now

---

### Step 10 — Update Inventory Data

All SKU data lives in one file: **`lib/inventory.ts`**

To add a new item:
```typescript
{ 
  sku:"ME-NEW-014", 
  name:"New Product Name", 
  category:"Spices & Herbs",
  unit:"bag (200g)", 
  price:9.99, cost:4.50,
  distributor:"Your Distributor", 
  email:"orders@distributor.com",
  stock:50, reorderLevel:15,
  dateReceived:"2025-04-01", 
  expirationDate:"2027-04-01",
  status:"Fresh", 
  notes:"Any notes here"
}
```

Then:
```bash
git add .
git commit -m "Add new SKU ME-NEW-014"
git push
```
Vercel auto-deploys in ~30 seconds.

---

## File Structure

```
food-inventory/
├── app/
│   ├── api/
│   │   ├── send-digest/route.ts   ← Resend email endpoint + Vercel cron
│   │   └── inventory/route.ts     ← JSON API for all inventory data
│   ├── page.tsx                   ← Live dashboard UI
│   └── layout.tsx                 ← Root layout
├── lib/
│   ├── inventory.ts               ← ALL SKU DATA LIVES HERE
│   └── emailTemplate.ts           ← HTML email builder
├── .env.example                   ← Copy to .env.local
├── .gitignore                     ← Keeps secrets out of GitHub
├── vercel.json                    ← Cron schedule config
├── next.config.js
├── tsconfig.json
└── package.json
```

---

## Email Preview

The daily digest includes:
- 🔴 **Expired items** — flagged with DO NOT SELL
- 🟠 **Expiring within 30 days** — action required
- ⚠️ **Restock alerts** — below reorder threshold
- 👁 **Monitor list** — 30–60 day window
- 💡 **Items of the Month candidates** — expiring within 60 days, ready to discount

---

## License

MIT — fork it, change it, own it.
