# Kim Store Fintar Sandbox — deployment checklist

1. Install dependencies with `npm ci`.
2. Run `npm run build` and confirm it completes.
3. Configure Cloudflare Workers Functions environment variables:
   - `FINTAR_API_KEY` (`ft_test_...` only)
   - `FINTAR_WEBHOOK_SECRET` (Sandbox webhook secret)
   - `CHECKOUT_SNAPSHOT_SECRET` (independent random secret, >= 32 random bytes)
   - `STATUS_TOKEN_SECRET` (independent random secret, >= 32 random bytes)
   - `IDEMPOTENCY_SECRET` (independent random secret, >= 32 random bytes)
   - `PUBLIC_SITE_URL` (exact deployed origin)
4. Configure the Fintar Sandbox webhook URL: `https://YOUR-DOMAIN/api/demo/webhook`.
5. Deploy using Cloudflare Workers Git integration or Wrangler. Dashboard Direct Upload does not deploy Workers Functions.
6. Open the deployed site, choose an in-stock item, enter a test customer name and email, and continue to Fintar Hosted Checkout.
7. Complete a Sandbox payment using Fintar's documented test flow.
8. Confirm the return page retrieves the transaction from Fintar and displays `succeeded`.
9. Confirm the Sandbox webhook receives `payment.paid` and responds 2xx.
10. Test retry using the exact same checkout snapshot after a simulated timeout. Test concurrent duplicate requests separately; Fintar's simultaneous-request behavior is not assumed.
11. Confirm no production key is configured and no secrets are committed.

The webhook endpoint intentionally performs no fulfillment or financial side effects. There is no persistent transaction database. Platform-level rate limiting/WAF should be configured before broad public exposure.
