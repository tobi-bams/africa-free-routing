# Maven Atelier x Mavapay Demo

A polished Next.js App Router demo that simulates a modern clothing store and showcases two Bitcoin payment experiences with Mavapay:

- Quote flow for fiat-priced goods paid in Bitcoin
- Hosted payment link flow with redirect and verification

## What the demo includes

- Responsive storefront with curated apparel catalog
- Guest checkout with persistent `guestId`
- Local cart persistence in browser storage
- Backend-only Mavapay API calls
- Quote creation route
- Payment link creation route
- Payment verification route
- Webhook receiver for Mavapay callbacks
- Debug console for guest session, orders, payments, and webhook visibility

## Tech stack

- Next.js
- App Router
- TypeScript
- React

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Create a local env file:

```bash
cp .env.example .env.local
```

3. Fill in your Mavapay configuration in `.env.local`.

4. Start the app:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Environment variables

See [.env.example](/Users/oluwatobibamidele/Desktop/Africa Free routing demo/.env.example).

Important values:

- `MAVAPAY_API_BASE_URL`
- `MAVAPAY_API_KEY`
- `MAVAPAY_WEBHOOK_SECRET`
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_FIAT_CURRENCY`

## Routes

- `/` storefront
- `/cart` cart management
- `/checkout` guest checkout with both payment flows
- `/payments/[paymentId]` payment status page
- `/demo` debug and demo visibility page

## API routes

- `GET /api/products`
- `POST /api/payments/quote`
- `POST /api/payments/link`
- `POST /api/payments/verify`
- `GET /api/payments/status`
- `GET /api/payments/status/[paymentId]`
- `POST /api/webhooks/mavapay`

## Notes on the Mavapay integration

- The quote flow is wired around the public docs for `POST /quote` and `GET /transaction`.
- Webhook handling is implemented with optional signature verification via `MAVAPAY_WEBHOOK_SECRET`.
- The public docs currently make the hosted payment-link contract hard to discover from navigation, so the demo keeps that integration adapter-based and environment-configurable.
- You can update `MAVAPAY_PAYMENT_LINK_PATH` and `MAVAPAY_PAYMENT_LINK_URL_FIELD` without changing frontend code.

## Demo tips

- Use the debug page during the live session to show guest identity, order records, payment records, and raw webhook payloads.
- For payment-link callbacks, return users to `/payments/:paymentId` and include any transaction identifier Mavapay provides so the verification route can reconcile status.
- For webhook demos, expose `/api/webhooks/mavapay` with a tunneling tool and register that URL in Mavapay.
