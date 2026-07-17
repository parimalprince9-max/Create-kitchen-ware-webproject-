# ScriptKit — YouTube Script Generator SaaS

Web app where YouTube creators enter a topic and get a complete **upload kit**:
hooks, a full timestamped script, titles, description, tags, and thumbnail text —
in **English, Hindi, Hinglish, or Gujarati**. New users get **2 free generations**;
paid users buy credit packs via **Razorpay**.

> Built with Next.js 14 (App Router) + Tailwind + Supabase (Postgres/Auth) +
> Anthropic (`claude-haiku-4-5-20251001`) + Razorpay. Deploys on Vercel.

## Features

- **Landing** (`/`) — hero, 3-step how-it-works, sample output, pricing, FAQ (Hinglish copy).
- **Generator** (`/app`, auth required) — topic + language + type + length + tone + audience →
  tabbed output (Script · Titles · Description+Tags · Thumbnail ideas) with per-section and
  full-kit copy buttons. Auto-saved to history. Live credits badge.
- **History** (`/history`) — past generations, click to reopen.
- **Pricing** (`/pricing`) — credit packs with Razorpay Checkout.
- **Auth** — Supabase email magic link.

## Architecture / safety

- Anthropic and Razorpay secrets are used **only in server routes** — never shipped to the client.
- Credits are mutated **only by server routes** using the service-role key, via **atomic
  Postgres functions** (`consume_credit`, `add_credits`) — no read-then-write race.
- Row Level Security is ON: users can read/write only their own rows.
- `/api/generate` is **rate limited 5/min per user and per IP**.
- Razorpay amounts come from a **server-side plan map** (client-sent amounts are ignored);
  payment verification uses **HMAC SHA256** and is **idempotent** on `payment_id`.

## Project structure

```
src/
  app/
    page.tsx                 Landing
    login/page.tsx           Magic-link login
    app/page.tsx             Generator (auth)
    history/page.tsx         History (auth)
    pricing/page.tsx         Pricing + Razorpay
    auth/callback/route.ts   Magic-link callback
    api/
      generate/route.ts          POST — generate + decrement credit
      razorpay/order/route.ts     POST — create order
      razorpay/verify/route.ts    POST — verify signature + add credits
  components/                UI (Generator, OutputKit, HistoryList, PricingCards, …)
  lib/
    plans.ts                 Server-side plan map
    prompt.ts                Core generation prompt (the IP)
    anthropic.ts             Anthropic call + JSON parse/retry
    ratelimit.ts             In-memory rate limiter
    supabase/{client,server,admin}.ts
    types.ts, format.ts
  middleware.ts              Session refresh + route guard
supabase/migrations/0001_init.sql   Schema, RLS, atomic credit functions, new-user trigger
```

## Plans (one-time credit packs)

| Plan          | Price | Credits |
| ------------- | ----- | ------- |
| `pack_10`     | ₹199  | 10      |
| `creator_60`  | ₹299  | 60      |
| `agency_300`  | ₹999  | 300     |

## Setup

### 1. Install

```bash
npm install
cp .env.local.example .env.local   # then fill in values
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run `supabase/migrations/0001_init.sql`. This creates the tables,
   RLS policies, the atomic credit functions, and the trigger that gives every new
   signup 2 credits.
3. In **Authentication → URL Configuration**, add your site URL and the redirect
   `https://YOUR_DOMAIN/auth/callback` (and `http://localhost:3000/auth/callback` for local).
4. Copy the **Project URL**, **anon key**, and **service_role key** into `.env.local`.

### 3. Anthropic

Create a key at [console.anthropic.com](https://console.anthropic.com) → `ANTHROPIC_API_KEY`.
The app uses `claude-haiku-4-5-20251001`.

### 4. Razorpay

Create a **Test Mode** key at [dashboard.razorpay.com](https://dashboard.razorpay.com) →
`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and set `NEXT_PUBLIC_RAZORPAY_KEY_ID` to the key id.

### 5. Run

```bash
npm run dev      # http://localhost:3000
npm run build    # production build
npm run typecheck
```

## Environment variables

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
ANTHROPIC_API_KEY
RAZORPAY_KEY_ID
RAZORPAY_KEY_SECRET
NEXT_PUBLIC_RAZORPAY_KEY_ID
NEXT_PUBLIC_SITE_URL        # e.g. https://scriptkit.vercel.app
```

## Deploy (Vercel)

1. Push this repo to GitHub and import it into Vercel.
2. Add all env vars above in **Project → Settings → Environment Variables**.
3. Deploy. Then add the deployed URL to Supabase Auth redirect URLs.

## Definition of done (test flow)

Sign up → get 2 free credits → generate a Gujarati product-review script with timestamps →
run out of credits → pay ₹199 via Razorpay **test mode** → receive 10 credits →
generate again → see everything in history.

## Out of scope (MVP)

Teams, referrals, recurring subscriptions, thumbnail image generation, voiceover,
admin panel, analytics, blog.
