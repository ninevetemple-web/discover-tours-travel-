# Owner Booking and Payment Workflow — Feature Branch

Branch: `feature/owner-booking-payment-workflow`

Status: preview deployed and static page checks passed. Owner-account, RLS and transaction tests remain outstanding. No Supabase functions or production deployment changed.

Preview: https://discover-tours-travel-source-huu70a4b5-zeddys-projects-fbb9ce16.vercel.app/\nOwner console: https://discover-tours-travel-source-huu70a4b5-zeddys-projects-fbb9ce16.vercel.app/owner-portal/

## Existing data model confirmed by read-only schema inspection
- `booking_requests`: customer, travel dates, booking reference, quote amount fields, booking status and payment status.
- `quotations`: enquiry/booking link, quote number, amount, currency, details, validity, status, approval timestamp and customer contact fields.
- `quotation_items`: item descriptions, quantity, unit amount and line total.
- `payment_transactions`: provider, provider reference, amount, currency and payment status.
- `payment_receipts`: receipt number, booking/customer/payment details and paid timestamp.
- `customer_cards`: booking reference, customer/travel details, amount, status and verification token.
- `staff_job_cards`: booking reference, job instructions, staff assignment and job status.

## Required customer lifecycle
1. Customer submits an enquiry. It remains an enquiry/request; no payment is due.
2. Owner reviews the request, confirms availability and prepares a quotation with itemised costs.
3. Owner records approval, sets a validity date and sends the quotation to the customer. The portal does not send email automatically; the owner must deliver it and then mark it sent.
4. Customer retrieves bank instructions only after the backend verifies the booking reference, matching customer phone, owner-approved, sent and unexpired quotation, positive quote amount, and exact agreement between quotation and booking total/currency.
5. Customer submits the transfer reference. The payment transaction remains `pending`; the booking payment status is not changed because its current allowed values do not include `pending`.
6. Owner checks the bank statement and manually verifies the actual funds. A customer-submitted reference is never proof of payment.
7. Only a verified successful payment may trigger the existing receipt and customer-card safeguards.
8. Confirmed bookings can then generate staff job cards and operational assignments.

## Backend guard added in this branch
`supabase/functions/bank-transfer/index.ts` is a proposed replacement for the currently deployed function. It:
- requires a matching booking reference and phone;
- applies the existing rate-limit RPC;
- requires an owner-sent or accepted, owner-approved and non-expired quotation;
- requires a positive quotation amount;
- requires quote amount and currency to match the booking amount and currency;
- checks the quote's optional customer phone against the supplied phone;
- returns bank instructions only after those checks;
- records submitted transfer references as pending only;
- never marks a transaction paid.

The source intentionally does not expose the account holder name.

## Test source
`supabase/functions/bank-transfer/index_test.ts` contains initial guard contract tests. These are not a substitute for a deployed integration test.

## Release checks still required
- Review the quotation status vocabulary and owner approval process against the live database constraints. The valid quotation statuses are `draft`, `sent`, `accepted`, `rejected`, `expired`; `approved` is not a valid status. Booking payment statuses are `unpaid`, `initiated`, `paid`, `failed`, `refunded`; `pending` is not valid there.
- Confirm the business rule for whether the customer pays a deposit or the full amount. Current guard assumes the full approved quote total.
- Confirm cancellation terms (15%) and the 72-hour confirmation target with the owner and ensure they are reflected in quote/terms documents.
- `owner-portal/index.html` provides an owner-role-gated dashboard for enquiries, booking requests, quotations, payment review and staff job cards. It uses the public publishable key only; privileged access remains governed by Supabase app-metadata roles and RLS. The route is not linked from public navigation. If a signed-in account is not yet an owner, the portal calls the existing `claim-discover-owner` function; the server-side email allowlist remains the authority and must be checked against the intended owner account.
- The portal lets the owner set a booking total/per-traveller amount, create a draft quote with optional itemised lines, record an owner approval timestamp, and mark a quote sent only after the customer has actually received it. It does not send email automatically.
- The portal allows manual bank-payment verification only for pending manual transfers, after the owner re-enters the submitted reference and explicitly confirms cleared funds. It updates the transaction to `success`; existing database triggers then enforce exact amount/currency matching, set the booking paid and create the official receipt. The portal does not accept a customer reference as proof by itself.
- Separate owner-only registers display issued receipts and customer booking cards. Receipts are protected by an owner-only RLS policy; customer cards are readable by authorised operations roles, but the dashboard itself remains owner-role gated.
- A booking can be confirmed from the portal only after its payment status is `paid`. Existing database triggers then create the operations job card and issue the customer card. The owner can assign a staff member, department, due date and instructions to the generated job card.
- Preview fetch checks: public home page and `/owner-portal/` both returned HTTP 200; static content checks confirmed the company portfolio, booking form and Zeddy helper remain on the home page, and the owner page includes the role gate, enquiries, quotations and payment review. This does not verify browser-side execution, sign-in, RLS data access or mutations.
- Still test mismatched phone, unknown booking reference, no quote, pending/draft quote, expired quote, zero quote, mismatched currency/amount, duplicate transfer reference, rate limit, and valid owner-approved and sent quote.
- Test owner verification with a controlled test transaction and confirm receipt creation only after verified success.
- Test booking confirmation only after payment is paid; verify the customer card and staff job card triggers.
- Test staff assignment and staff portal status updates with separate owner and operations test accounts.
- Test owner activation using the designated allowlisted account; verify non-allowlisted accounts are denied.
- Run Supabase advisors and security review before any deployment.

## Repository source snapshots
- Mirrored the deployed `claim-discover-owner`, `staff-portal` and `staff-job-card-print` Edge Function source into this branch for source ownership and review. These are snapshots of deployed source, not new deployments.

## Safety boundary
No database schema, policies, settings, payment credentials or deployed Edge Functions were changed. No customer data was created or modified; only schema metadata and policy definitions were inspected. This branch is not production-ready and must not be promoted or deployed before code review and controlled testing.
