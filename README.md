# Discover Tours & Travel — recovered preview source

This branch preserves a recovered snapshot of the existing customer-facing travel website and the Discover 7 Power portfolio integration.

## Deployment
- Hosting: Vercel static deployment
- Entry point: `index.html`
- Supabase project ref: `bdmxiwoinducjhoeqcfw`
- Supabase client: browser-side public/publishable key only
- Preview branch: `recovery/live-snapshot-2026-12-17`

## Source-recovery boundary
This is a recovered static frontend snapshot, not a full reconstruction of every original source file. The existing Supabase project and deployed Edge Functions were inspected separately. This branch does not contain their private source, environment variables, secrets, or the complete original build pipeline.

## Features visible in the recovered frontend
- Travel destinations and packages
- Booking request form connected to deployed `create-booking` Edge Function
- Gallery backed by Supabase Storage bucket `website-gallery` and `website_photos`
- Approved customer reviews and pending review moderation
- Owner/admin sign-in and media/review management interface
- Zeddy browser speech/translation helper
- Discover 7 Power company portfolio section

## Payments and records
- Booking submission creates a request; it does not itself prove payment.
- Bank transfer settings are enabled in Supabase and the backend supports verified-booking instructions plus owner-reviewed transfer references. The recovered website frontend does not yet call the bank-transfer function, so this is not yet a complete customer-facing payment flow.
- M-Pesa STK Push and Flutterwave are currently disabled in deployed functions.
- Receipts and customer cards are issued only after backend successful-payment and confirmed-booking safeguards.
- Never expose service-role keys, provider secrets, customer data, or confidential company registration documents in this repository.

## Local preview
Open `index.html` in a browser or deploy this branch to Vercel. The page loads Supabase JS and TUS from public CDNs and calls the existing Supabase project.

## Database migration warning
The `Discover_Tours_Travel_Supabase_Starter.zip` migration is an early starter schema. It is not automatically applied here and must not be run against the existing database without a reviewed diff and backup.

## Current limitations
- Supporting original media assets and the complete application source have not yet been recovered.
- Payment-provider sandbox/live tests, owner account sign-in, gallery write operations and the full booking-to-receipt lifecycle still require controlled end-to-end tests. M-Pesa and Flutterwave functions currently return disabled responses.
- See `docs/RELEASE_READINESS_2026-12-17.md` for the current verified state, integration gaps and release blockers.
- The browser speech/translation assistant is an early helper, not a fully autonomous AI travel agent.
