# Checkout and order fulfilment

V1 plan. The current storefront checkout is a demonstration.

## Customer journey

1. Review items, variants, quantities and subtotal in KSh. Show “Delivery fee to be confirmed. Pay on delivery.” Do not present the subtotal as the final amount.
2. Require name, phone number, email and delivery area or landmark. Ask permission for staff to contact the customer on WhatsApp about this order. Ask for the exact pin later.
3. Tap **Place order** once. Save the order before clearing the bag. No account, payment or extra WhatsApp send step is required.
4. Display the order reference and send the same acknowledgement immediately by email via Resend.

> Thanks, [name]. We’ve received order [ref] and are processing it. We’ll check stock and contact you to agree on the delivery time, location and total including delivery. You’ll pay when your order arrives.

If saving fails, preserve the bag and offer a retry. If only a notification fails, keep the reference visible and tell the customer the order was placed. Never ask them to place it again.

## Staff workflow

1. Receive a WhatsApp alert on the work phone with the reference, customer contact, area, item names, variants, quantities and subtotal. Keep a shop email copy with the same reference as a backup. Treat both as one order.
2. Check the shelf and set available items aside. If anything is missing, offer a revised order or cancellation. Obtain agreement before substituting or changing quantities. If nothing is available, let the customer know promptly.
3. For available items, confirm the delivery fee and time window with the rider first. Then tap **Contact customer** on the work phone. In the WhatsApp Business app on **0180109922**, review the prefilled greeting and order reference, add the confirmed items, delivery fee, total and proposed time, ask for the exact location and tap **Send**. This is the first customer WhatsApp message. If WhatsApp is unavailable or declined, call instead.
4. Wait for the customer to agree before sending the rider. Share the agreed amount to collect and delivery instructions with the rider. Notify the customer when the order leaves.
5. Collect payment at handover. For M-PESA, verify the amount and receipt in the shop records for Till **9390247**. Mark the order complete in the shop inbox after delivery and settlement. Release reserved stock if cancelled.

### Suggested staff messages

- **Available** — “Hi [name], we have everything for [ref]. Items are KSh [subtotal] and delivery is KSh [fee], so you’ll pay KSh [total] on arrival. Can we deliver to [location] between [times]? Please confirm your pin.”
- **Partially available** — “Hi [name], [item] is out of stock. Would you like [remaining items] for KSh [total] including delivery, or would you prefer to cancel?”
- **Unavailable** — “Hi [name], sorry, we’re out of [item] and can’t fulfil [ref]. We’ve cancelled the order. No payment is due.”

## Implementation

- Submit the React bag to a Cloudflare Worker. Validate quantities, variants and prices against the approved catalogue. Save the order, contact preferences and notification jobs in Cloudflare D1. Use a unique submission key so repeat taps and retries return the same reference.
- Register a second number with Meta WhatsApp Cloud API solely for internal alerts. Keep **0180109922** on the existing WhatsApp Business app without Coexistence. Never send automated customer WhatsApp messages.
- Obtain staff opt-in and submit the internal order alert template for Meta approval. Include **Contact customer** for opted-in customers using a WhatsApp click-to-chat link with their international number and a prefilled greeting and reference. Opening it must never send the message automatically.
- Send the backup shop email through Resend with the same contact link. Use this inbox if the template is not approved or the alert fails. For customers who decline WhatsApp, show a call link instead in both notifications.
- Track delivery attempts per order and channel. Retry transient failures with a scheduled Worker. Flag customer email failures in the shop inbox for follow-up. Keep credentials in Worker secrets and personal details out of logs.
- Staff manage fulfilment in WhatsApp and the inbox. V1 needs no dashboard, stock synchronisation, online payment integration or staff payment page.

## Launch checks

Place a test order. Verify immediate on-screen and email acknowledgement, the internal WhatsApp alert and backup shop email. Confirm the customer receives no automated WhatsApp message. Check that both contact links open the correct draft and that staff send from 0180109922 only after checking stock and delivery costs. Test declined WhatsApp permission, duplicate submissions, notification failures, unavailable items, revised totals, cancellation and payment at handover.

## Deployment checklist

The checkout UI and Worker are in the repository. Live orders are disabled until configured. GitHub Pages alone cannot handle POST /api/orders. Keep the store and API on one origin with Workers Static Assets.

### Deployment status — 2026-12-30

- Cloudflare: `megyn-checkout` is deployed on `megyn-checkout.mumbiandco.workers.dev`. Version `8560a7f5` was deployed using Wrangler on December 26, 2026. Static assets and the `DB` binding exist, and a scheduled trigger is configured.
- Automatic deployment: Cloudflare Workers Builds is connected to `AlvinNjenga/megan-beauty-ke`, production branch `main`. Builds are enabled, preview builds disabled, and the build environment has `NODE_VERSION=24`. The build command is `npm run typecheck && node scripts/check-orders.mjs && npm run build`; deploy command is `npx wrangler deploy`. GitHub app installation access is saved and verified as only the `megan-beauty-ke` repository (public repositories remain read-only per GitHub). The latest pushed commit `09c2e1e` preceded the connection, so the first automatic build still awaits a subsequent push to `main`.
- D1: `megyn-orders` exists with the database ID in `wrangler.toml`. A read-only schema query confirmed `orders`, `jobs` and `pending_jobs` match `worker/schema.sql`.
- Production runtime settings: `ORDERS_ENABLED=false` is deployed. `RESEND_API_KEY`, `ORDER_FROM` and `SHOP_EMAIL` are configured as encrypted secrets. WhatsApp credentials still need configuring. Worker logs and traces are disabled. No custom domain or route is attached to the Worker.
- Resend: `megynbeauty.co.ke` is verified in the mumbiandco account. Created the `Megyn checkout` API key with sending access restricted to that domain. Sender is `Megyn Beauty <orders@megynbeauty.co.ke>` and the interim shop inbox is `mumbiandco@gmail.com`.
- Live email test: order `MG-FCA886D3` was placed on the workers.dev storefront using a clearly marked test customer and delivery area, one Pastel Makeup Sponge Set (KSh 350), and the shop inbox as the test customer email. Resend reported both confirmation and shop notification emails as Delivered. This order is a test only; do not fulfil or contact the dummy phone number. Orders were disabled again afterward and the encrypted secrets remain configured.
- Local verification: `node scripts/check-orders.mjs` passed on Node 24.24.0 (mocked notifications).
- Next: verify the WhatsApp sender and template. Complete the remaining integration and launch checks before enabling orders and cutting over the domain.

### Remaining checklist

1. Confirm the production prices, shop inbox and domain. Build with `npm run build`. Run `node scripts/check-orders.mjs` for an offline SQLite test with mocked notification services.
2. Sign in with `npx wrangler login`. Create `megyn-orders` using `npx wrangler d1 create megyn-orders`, copy its database ID into wrangler.toml, then run `npx wrangler d1 execute megyn-orders --remote --file worker/schema.sql`. Use separate test and production databases.
3. Verify the sending domain in Resend. Configure ORDER_FROM and SHOP_EMAIL using Wrangler secrets. Use a sending-only RESEND_API_KEY restricted to the domain. Set secrets with `npx wrangler secret put NAME` and never commit their values.
4. For staff alerts, configure WA_PHONE_ID (sender ID), WA_VERSION (Graph API version including v), WA_TOKEN, WA_TEMPLATE, WA_LANGUAGE (defaults to en) and WA_RECIPIENT (254180109922 if confirmed). Without WhatsApp settings the two email jobs still run. Use these six body parameters in order for the staff template.

   > New Megyn Beauty order {{1}}. Customer {{2}}, phone {{3}}, area {{4}}. Items and subtotal {{5}}. Check stock and delivery charges first. Contact customer {{6}}. Payment on delivery.

   The last field is a draft link or phone link, not an automatic send. Check link handling and template length on a real phone. Use the shop email for long orders or rejected templates.
5. Before enabling orders, apply rate limiting to POST /api/orders, set an order data retention policy, test with approved recipients and check the shop inbox. Configure ORDERS_ENABLED as the string true only in the intended environment. Deploy with Wrangler. Keep the current Pages deployment separate until cutover.
6. Review failed jobs in D1 and provider dashboards. Accepted means the provider accepted the request. Final delivery tracking, bounce alerts and automatic escalation to the shop inbox still need provider webhooks or monitoring.
