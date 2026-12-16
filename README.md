# Kim Store Website

React 19 + TypeScript 5.7 + Vite 6.1 storefront UI with a Fintar Sandbox Hosted Checkout demo.

## Requirements

- Node.js 20 or newer
- npm
- Cloudflare Wrangler for local Worker testing

## Install and build

```bash
npm ci
npm run build
```

## Run the Worker locally

1. Copy `.dev.vars.example` to `.dev.vars`.
2. Put your Fintar **Sandbox** API key and Sandbox webhook secret in `.dev.vars`.
3. Generate three independent random secrets (at least 32 random bytes each) for `CHECKOUT_SNAPSHOT_SECRET`, `STATUS_TOKEN_SECRET`, and `IDEMPOTENCY_SECRET`.
4. Keep `.dev.vars` private; it is ignored by Git.
5. Build and run:

```bash
npm run build
npx wrangler dev
```

The local Worker URL is normally `http://localhost:8787`, matching the example `PUBLIC_SITE_URL`.

## Fintar configuration

Configure these as Cloudflare Worker environment variables / secrets for the deployed project:

- `FINTAR_API_KEY` — must be a Sandbox key beginning `ft_test_`. The code rejects non-Sandbox keys.
- `FINTAR_WEBHOOK_SECRET` — Sandbox webhook signing secret.
- `CHECKOUT_SNAPSHOT_SECRET` — independent HMAC secret for immutable checkout snapshots.
- `STATUS_TOKEN_SECRET` — independent HMAC secret for payment-status tokens.
- `IDEMPOTENCY_SECRET` — independent HMAC secret for deriving Fintar idempotency keys.
- `PUBLIC_SITE_URL` — exact public origin of the demo website.

Set the Fintar Sandbox webhook endpoint to:

```text
https://YOUR-DEMO-DOMAIN/api/demo/webhook
```

## Demo behavior and limitations

- Product names and prices are a server-side demo catalog copied from the repository's six-item UI snapshot. They are **demo values**, not production inventory or authoritative prices.
- Checkout is guest-accessible and collects a customer name and email for the Fintar Sandbox transaction.
- The browser receives a signed, time-limited checkout snapshot and reuses that exact snapshot on retries. The backend derives the Fintar `Idempotency-Key`; it does not trust a browser-supplied price or key.
- Payment is created server-side and the buyer is redirected to Fintar Hosted Checkout.
- The return URL is not treated as proof of payment. The website verifies status server-side using a session-bound signed status token.
- The webhook validates Fintar's raw-body HMAC signature and acknowledges valid Sandbox `payment.paid` events. It deliberately performs no fulfillment, balance mutation, stock reservation, or other business side effect.
- There is no database, KV, Durable Object, or persistent order history. If the browser session and its signed tokens are lost, automatic cross-session recovery is not provided.
- Fintar's idempotency behavior for simultaneous concurrent requests must still be verified in Sandbox. No exactly-once guarantee is claimed.
- Public demo endpoints should additionally be protected by Cloudflare platform-level rate limiting / WAF rules before sharing broadly. An isolate-local counter would not provide reliable global rate limiting.

## Design constraints

The existing React/Vite storefront and visual layout are retained. No Auto-Store source, production database, balances, stock, or transactions are connected.
