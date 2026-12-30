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
- Shop inbox update: the user changed the business notification recipient to `megynbeauty@gmail.com`. Updated the encrypted production `SHOP_EMAIL` secret and verified that the resulting Worker deployment is Ready with 100% of traffic. `ORDERS_ENABLED` remains false. Delivery to the new inbox should be checked during the next controlled test.
- Automatic deployment verified: Cloudflare deployment activity shows commit `6f8969c` (Enabled automatic deployments to Cloudflare) as Ready, with a build duration of 48 seconds.
- Live email test: order `MG-FCA886D3` was placed on the workers.dev storefront using a clearly marked test customer and delivery area, one Pastel Makeup Sponge Set (KSh 350), and the shop inbox as the test customer email. Resend reported both confirmation and shop notification emails as Delivered. This order is a test only; do not fulfil or contact the dummy phone number. Orders were disabled again afterward and the encrypted secrets remain configured.
- Local verification: `node scripts/check-orders.mjs` passed on Node 24.24.0 (mocked notifications).
- WhatsApp: Meta Business Suite shows a dedicated Megyn Beauty business portfolio, but its WhatsApp accounts list is empty. The accessible Visa Advise Me WhatsApp account belongs to a separate business and is not being used. Started the new WhatsApp Business Platform profile setup for Megyn Beauty, category Beauty, Spa and Salon. The form awaits human CAPTCHA completion and acceptance of Meta's WhatsApp Business Platform and Cloud API terms, followed by a separate sender number and phone verification.
- Sender decision: the user selected their existing UK WhatsApp Business number as the automated sender, with the Kenyan business number remaining the alert recipient. Meta Business Suite offers a link-existing-account form, but linking an app account alone does not establish Cloud API access. Meta's documented Coexistence onboarding requires a Solution Partner or Tech Provider with Embedded Signup and webhooks. Confirm whether the UK number must remain usable in the Business app before choosing onboarding or migration. No WhatsApp account or phone number was changed.
- Revised sender decision: check eligibility for a free Meta virtual sender so both existing WhatsApp accounts can remain in use. The user completed CAPTCHA and continued through the profile screen. Meta blocked setup before the phone-number selection, requesting business contact information. The portfolio is unverified and its legal name, address, business phone and website fields are empty. The business details form is open in Safari. Obtain accurate legal name and physical address, complete contact details, then retry onboarding to see whether a virtual number is offered.
- Virtual sender retry: the user populated the business details, which are visible in Meta. The portfolio remains unverified. The retry reached phone-number selection and offers `Use a display name only`. Selected it; Meta requires business name and display name reviews before messaging and estimates up to five business days. The phone-number step completed and the messaging-account setup form is prepared with account name `Megyn Beauty` and timezone `Africa/Nairobi`. Finish requires acceptance of the displayed WhatsApp Business Platform and Cloud API terms. The sender number and API readiness have yet to be verified.
- Virtual sender assigned: Meta created `+1 555-951-8042` for Megyn Beauty; WhatsApp Manager lists it as Connected, while business settings still display Pending review. The messaging account ID is `1560256209337261`, phone-number ID is `1523412487529142`. No payment method is configured.
- Template `megyn_order_alert` (English, Utility) was submitted for review with six numbered body variables matching `worker/index.mjs` and fictional examples. Meta lists it as In review. Wait for its actual approval and category before testing.
- Cloudflare Worker production secrets now include `WA_PHONE_ID`, `WA_TEMPLATE`, `WA_LANGUAGE`, `WA_RECIPIENT`, and `WA_VERSION` (Graph API v27.0). `WA_TOKEN` remains missing. The sender is not usable until Meta review is complete, the messaging account has a valid payment method, and an authorized API token is configured. `ORDERS_ENABLED=false` and all Resend secrets remain deployed.
- The signed-in Meta user needs to finish Meta for Developers registration (new platform terms and verification prompt in Safari). Then create or connect a Megyn Beauty developer app, obtain an appropriate system-user access token, and put it in the Worker as `WA_TOKEN`. Obtain staff opt-in and a valid payment method before testing WhatsApp delivery.
- Developer registration is now complete. Prepared `Megyn Beauty Checkout` under the Megyn Beauty portfolio, contact email prefilled by Meta, with the `Connect with customers through WhatsApp` use case. Meta indicated no publishing requirements at creation. The user approved app creation and terms; the Create app action opened a password re-authentication prompt in Safari. App creation has not yet been confirmed. Template still shows Utility / In review. The offline order tests passed again.
- Developer app creation confirmed after successful password verification: `Megyn Beauty Checkout`, app ID `1914202800029903`, owned by the Megyn Beauty portfolio. Its production setup lists `+1 555-951-8042` as Registered, phone number ID `1523412487529142`. The WhatsApp business management and messaging permissions are Ready for testing. Preparing a dedicated employee-level system user for the Worker; a restricted access token is still outstanding. No payment method was added and no WhatsApp message sent.
- The dedicated Meta system user `Megyn Checkout` (ID `61598413224338`) was created with Employee access after Meta rejected the longer name. Verified exactly two assigned assets after refresh: `Megyn Beauty Checkout` app (Develop app, View insights, Test app) and the Megyn Beauty WhatsApp account (Phone numbers view only and Messages). Token generation is at the expiration choice (60 days or Never); `WA_TOKEN` has not been created yet.
- WhatsApp API credential deployed: with explicit user authorization, generated a non-expiring system-user token scoped only to `whatsapp_business_messaging` and saved it directly in Cloudflare production as the encrypted `WA_TOKEN` secret. Verified deployment `Add secret: WA_TOKEN` is Ready with 100% of traffic. All six WhatsApp settings are now configured; `ORDERS_ENABLED=false` remains deployed. No token value is recorded here or in the repository.
- Latest WhatsApp Manager check: `megyn_order_alert` remains Utility / In review. No payment method is configured and no live WhatsApp delivery has been attempted.
- Meta approval update: messaging account status Approved, sender Connected, business verification Unverified, and template still In review. User confirmed staff consent to automated work-phone alerts.
- Controlled checkout test: `MG-5BD0C29C`, one Pastel Makeup Sponge Set (3-Pack) for KSh 350, test customer `alvinnjenga@gmail.com`, shop `megynbeauty@gmail.com`. The first two production-origin attempts showed the retry alert and retained the bag; a D1 query found no matching saved order. The enabled version-specific storefront (`a5775610`) then successfully placed one order, displayed the reference and cleared the bag. D1 confirmed both email jobs accepted on attempt 1 and customer WhatsApp consent recorded. Verified both messages in their actual Gmail inboxes; shop email contained the correct order details and clickable prefilled WhatsApp link (dummy number, do not contact). The staff WhatsApp job was pending after attempt 1 and was marked failed specifically for this test to prevent later automatic retries. No WhatsApp delivery confirmed. No fulfilment or dispatch.
- Production checkout disabled again in version `a251410a`, verified Ready with 100% traffic and POST `/api/orders` returns 503. Disabled version-specific public preview URLs so the temporary enabled version is no longer accessible (404). Main storefront remains accessible. The initial production-origin submission failure was not reproduced on the enabled version-specific URL; recheck the production origin during final controlled live testing.
- Billing setup verified: user added a default Mastercard on the Megyn Beauty messaging account. Billing uses GBP, Kenya business location, outstanding balance £0.00. The missing-payment banner is no longer displayed in WhatsApp Manager. `megyn_order_alert` remains Utility / In review; Meta activity log records its creation at 5:13 AM on Dec 30, 2026 (as displayed by Meta). No additional live order placed.
- Next: confirm template approval, then perform controlled end-to-end WhatsApp delivery testing. Complete remaining launch checks before enabling orders and cutting over the domain.

### Remaining checklist

1. Confirm the production prices, shop inbox and domain. Build with `npm run build`. Run `node scripts/check-orders.mjs` for an offline SQLite test with mocked notification services.
2. Sign in with `npx wrangler login`. Create `megyn-orders` using `npx wrangler d1 create megyn-orders`, copy its database ID into wrangler.toml, then run `npx wrangler d1 execute megyn-orders --remote --file worker/schema.sql`. Use separate test and production databases.
3. Verify the sending domain in Resend. Configure ORDER_FROM and SHOP_EMAIL using Wrangler secrets. Use a sending-only RESEND_API_KEY restricted to the domain. Set secrets with `npx wrangler secret put NAME` and never commit their values.
4. For staff alerts, configure WA_PHONE_ID (sender ID), WA_VERSION (Graph API version including v), WA_TOKEN, WA_TEMPLATE, WA_LANGUAGE (defaults to en) and WA_RECIPIENT (254180109922 if confirmed). Without WhatsApp settings the two email jobs still run. Use these six body parameters in order for the staff template.

   > New Megyn Beauty order {{1}}. Customer {{2}}, phone {{3}}, area {{4}}. Items and subtotal {{5}}. Check stock and delivery charges first. Contact customer {{6}}. Payment on delivery.

   The last field is a draft link or phone link, not an automatic send. Check link handling and template length on a real phone. Use the shop email for long orders or rejected templates.
5. Before enabling orders, apply rate limiting to POST /api/orders, set an order data retention policy, test with approved recipients and check the shop inbox. Configure ORDERS_ENABLED as the string true only in the intended environment. Deploy with Wrangler. Keep the current Pages deployment separate until cutover.
6. Review failed jobs in D1 and provider dashboards. Accepted means the provider accepted the request. Final delivery tracking, bounce alerts and automatic escalation to the shop inbox still need provider webhooks or monitoring.
