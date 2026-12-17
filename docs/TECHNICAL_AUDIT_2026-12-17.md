# Discover Tours & Travel — Backend Recovery Audit
**Audit date:** 17 December 2026  
**Scope:** Read-only inspection of the existing Supabase project and preview deployment. No production data, schema, policies, secrets, or payment settings were changed.

## Deployment and source status
- Preview: https://discover-tours-travel-qx9lymd3y-zeddys-projects-fbb9ce16.vercel.app/
- Preview deployment: READY; branch `recovery/live-snapshot-2026-12-17`.
- The branch currently contains a recovered `index.html`, README and integration documentation. It is not a full reconstruction of the original backend or media asset repository.
- Production deployment was not promoted or modified.

## Supabase project
- Project: `discover-tours-travel`
- Project ref: `bdmxiwoinducjhoeqcfw`
- Region: `eu-west-1`
- Status at audit: `ACTIVE_HEALTHY`
- Public schema includes booking/enquiry, customer, package, quotation, itinerary, payment, receipt, accounting, tax, supplier, card, job-card, review and gallery tables. RLS is enabled on the inspected public tables.
- Storage bucket `website-gallery` exists and is public for public-facing media delivery. Storage write/update/delete policies restrict changes to owner/admin roles.

## Verified backend safeguards (source/schema inspection)
- Public booking creation uses the `create-booking` Edge Function, validates contact details, dates and traveller count, checks published package pricing, applies request rate limiting and records a pending booking request. The function explicitly states that no payment is collected.
- Bank-transfer instructions are returned only after matching a booking reference and customer phone. Submitted transfer references remain pending for owner verification; the function does not mark funds paid.
- M-Pesa STK Push and Flutterwave checkout/verification Edge Functions are active deployments but intentionally return disabled responses (HTTP 503). Do not advertise these as available payment methods until provider credentials, callback verification and live tests are completed.
- A database guard prevents a booking from being marked paid without a matching successful payment transaction of the correct amount and currency.
- A receipt is generated only when a payment transaction changes to success and its amount/currency match the booking.
- Customer cards are issued only when a booking is confirmed and paid. The public verification endpoint reports a card as valid only when the card is active and the booking is confirmed and paid.
- Staff job cards are created when a booking becomes confirmed. The staff print endpoint checks a signed-in user's app-metadata role.
- Accounting tables have owner-only RLS policies. Verified payments are posted to the ledger through a database trigger.
- Customer reviews are submitted as pending and public reads are limited to approved reviews. Media administration is role-restricted.

## Security/advisor findings
- No critical security issue was returned by the inspected Supabase checks.
- One security warning: Supabase Auth leaked-password protection is disabled. Recommended action: enable it in the Supabase Auth password-security settings after confirming the intended account policy.
- Performance warnings: several RLS policies re-evaluate JWT/auth expressions per row, and some tables have multiple permissive policies for the same role/action. These are performance/linter warnings, not evidence that access control is bypassed. Review and consolidate carefully in a later tested migration.
- No secrets or service-role keys were copied into this audit document.

## Not yet end-to-end tested
- Booking submission against the live endpoint (no synthetic customer record was created during this audit).
- Owner/admin login and gallery upload/edit/delete using a real authorised account.
- Bank transfer with a real booking and manual bank verification.
- Payment provider callbacks, receipts, customer-card issuance and accounting ledger posting using a verified sandbox/live transaction.
- Staff job-card lifecycle and printable output.
- Zeddy speech recognition/translation on multiple mobile browsers and languages.

## Safe next steps
1. Recover the original app source, media assets and deployment configuration into a complete private source tree before major code changes.
2. Enable leaked-password protection and review the RLS performance warnings in a separate tested migration.
3. Run controlled end-to-end tests using clearly marked test records and sandbox payment credentials; never mark a payment paid manually without bank/provider verification.
4. Keep production unchanged until the owner reviews and approves the complete tested release.

## Source archive inventory checked
- `Discover_Tours_Travel_Complete_Media_Pack.zip` contains the editable project history, pamphlet, flyers and video prompt; it does not contain the website application source.
- `Discover_Tours_Travel_Supabase_Starter.zip` contains an initial database migration only. Its schema is an earlier starter design and must not be blindly applied to the existing live database.
- `Discover_Tours_Travel_Trust_Preview_Connector (1).zip` contains a small Trust preview connector, not the travel website application.
- `Discover_7_Power_Website_v1 (1).zip` is a separate corporate website source package, not the travel app source.
- Therefore the complete original travel frontend/backend repository has not yet been recovered from the available Library archives. The active Supabase project and its deployed Edge Functions were inspected directly instead.
