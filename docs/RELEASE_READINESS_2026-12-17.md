# Release Readiness Review — 17 December 2026

## Scope
Read-only review of the recovered preview branch, deployed Supabase Edge Functions, current Supabase configuration and the Vercel preview. No production promotion, database writes, schema changes, payment transactions, or customer bookings were performed.

## Current verified state

### Website and repository
- Recovered branch: `recovery/live-snapshot-2026-12-17`.
- The branch contains a single recovered `index.html`, `vercel.json`, `README.md`, and documentation. It is not the complete original frontend/backend source tree.
- The deployed preview URL checked on 17 December 2026 returned HTTP 200.
- The recovered page contains the booking form, company portfolio, packages, Lake Victoria section, reviews, gallery, Zeddy helper and owner/admin media/review controls.
- The browser page calls the public `create-booking` Edge Function.
- The browser page does not currently call `bank-transfer`, `mpesa-stk-push`, or `flutterwave-checkout`; it also has no staff-portal link in the recovered page.

### Booking
- Deployed `create-booking` is ACTIVE (version 4) and accepts POST requests.
- It validates customer name, phone, optional email, future travel dates and traveller count (1–30); it validates published package pricing when a package ID is supplied.
- It applies an IP-based rate limit and creates a booking request with a generated reference.
- Its success response explicitly states that payment has not been collected. This is an enquiry/request submission, not a confirmed booking.

### Bank transfer
- Supabase currently has one bank-transfer settings row; its enabled flag is true and an account number is configured. Account details are intentionally not copied into this repository or this report.
- The deployed `bank-transfer` function is ACTIVE (version 3). It checks the booking reference together with the phone number used for the booking, applies rate limits, and can return transfer instructions.
- A submitted transfer reference is recorded as pending and requires the owner to verify the funds in the bank account. It does not itself mark the booking paid.
- Important integration gap: the recovered website frontend does not call this function. Bank transfer is configured in the backend but is not yet an end-to-end customer payment flow on this page.

### Other payment providers
- `mpesa-stk-push` is ACTIVE as a deployed function but deliberately returns HTTP 503 saying M-Pesa payments are disabled.
- `flutterwave-checkout` is ACTIVE as a deployed function but deliberately returns HTTP 503 saying international card payments are disabled.
- Do not display either as an available payment method until credentials, callbacks, verification and sandbox/live tests are completed.

### Receipts, cards and staff operations
- The deployed backend contains payment verification and guarded receipt/customer-card issuance logic. Customer cards are only valid for active cards attached to confirmed bookings with paid status.
- Staff job-card printing requires a valid authenticated session and an allowed app-metadata role.
- The staff portal is deployed separately and is not linked from the recovered customer-facing page.
- These controls have been inspected at source level; no complete booking-to-payment-to-receipt or staff workflow was exercised end to end.

## Security and configuration observations
- Supabase security advisor reports leaked-password protection disabled. This should be reviewed and enabled after confirming the account/password policy; it was not changed.
- Supabase performance advisor reports RLS policy expression re-evaluation and multiple permissive policies on review/gallery tables. These are performance/maintainability findings; review and test any policy consolidation before applying changes.
- Public-facing Edge Functions use wildcard CORS. Review origin allowlists where practical, while preserving the public booking and callback requirements.
- The browser-facing publishable key is not a service-role secret. Never put the service-role key or provider credentials in browser code, GitHub or public documentation.
- Confidential registration documents must remain office-only and must not be uploaded to public website storage.

## Release blockers / next work
1. Recover the original full source tree and assets; do not claim this snapshot is the complete source.
2. Add the customer-facing bank-transfer instructions/reference-submission flow, using the existing backend function and never displaying bank details publicly without a verified booking reference and matching phone.
3. Build a controlled test environment or use a safe test booking and verified owner/staff accounts to test the entire workflow: enquiry, quote, bank instructions, pending transfer, owner verification, paid status, receipt, customer card and staff job card.
4. Test gallery upload/replacement/deletion and review moderation with an authorised test account.
5. Decide on the 15% cancellation rule and 72-hour confirmation target in the actual booking/terms workflow; verify that the policy is implemented consistently before advertising it as automated.
6. Review leaked-password protection, CORS and RLS performance warnings in a planned, reversible security change.
7. Only after test evidence and owner review should a production release be considered.

## Change boundary
This review was read-only. Production was not modified or promoted. No customer booking, payment, receipt, customer card, staff assignment or media record was created or changed.
