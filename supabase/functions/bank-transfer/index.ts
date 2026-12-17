import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
  "Cache-Control": "no-store"
};
const reply = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: cors });
const digits = (v: unknown) => String(v ?? "").replace(/\D/g, "");

async function hashKey(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map(x => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  try {
    const db = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const b = await req.json();
    const action = String(b.action ?? "");
    const bookingRef = String(b.booking_reference ?? "").trim().toUpperCase();
    const phone = digits(b.customer_phone);

    if (!bookingRef || bookingRef.length > 32 || phone.length < 7 || phone.length > 20) {
      return reply({ error: "Enter your booking reference and the phone number used for the booking." }, 400);
    }

    const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const ipLimitKey = await hashKey("ip:" + forwarded);
    const bookingLimitKey = await hashKey("booking:" + bookingRef + ":" + phone);
    const [ipLimit, bookingLimit] = await Promise.all([
      db.rpc("consume_bank_transfer_limit", { p_limit_key: ipLimitKey, p_max_requests: 30 }),
      db.rpc("consume_bank_transfer_limit", { p_limit_key: bookingLimitKey, p_max_requests: 8 })
    ]);
    if (ipLimit.error || bookingLimit.error || ipLimit.data !== true || bookingLimit.data !== true) {
      return reply({ error: "Too many attempts. Please wait and try again later." }, 429);
    }

    const { data: booking, error: bookingError } = await db.from("booking_requests")
      .select("id,booking_reference,customer_phone,total_amount,currency,payment_status,booking_status")
      .eq("booking_reference", bookingRef).maybeSingle();

    if (bookingError || !booking || digits(booking.customer_phone) !== phone) {
      return reply({ error: "We could not verify those booking details. Check them and try again." }, 404);
    }

    // Payment instructions are only available against a current, owner-approved quotation.
    const { data: quote, error: quoteError } = await db.from("quotations")
      .select("id,amount,currency,status,valid_until,approved_at,booking_request_id,customer_phone")
      .eq("booking_request_id", booking.id)
      .eq("status", "approved")
      .not("approved_at", "is", null)
      .order("approved_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (quoteError) return reply({ error: "We could not verify the approved quotation. Please contact the office." }, 500);
    if (!quote || (quote.valid_until && quote.valid_until < new Date().toISOString().slice(0, 10))) {
      return reply({ error: "No current approved quotation was found. Please wait for the team to approve and send your quotation before paying." }, 409);
    }

    const quoteAmount = Number(quote.amount);
    const quoteCurrency = String(quote.currency || "").toUpperCase();
    if (!Number.isFinite(quoteAmount) || quoteAmount <= 0 ||
        quoteAmount !== Number(booking.total_amount) ||
        quoteCurrency !== String(booking.currency || "").toUpperCase() ||
        (quote.customer_phone && digits(quote.customer_phone) !== phone)) {
      return reply({ error: "The approved quotation and booking amount do not match. Payment is paused while the office checks the quotation." }, 409);
    }

    if (action === "instructions") {
      const { data: settings, error: settingsError } = await db.from("bank_transfer_settings")
        .select("bank_name,account_number,account_currency,branch_name,swift_bic,customer_instructions,enabled")
        .limit(1).maybeSingle();

      if (settingsError || !settings?.enabled || !settings.account_number) {
        return reply({ error: "Bank transfer is not currently available. Please contact Discover Tours & Travel." }, 503);
      }

      return reply({
        booking_reference: booking.booking_reference,
        quotation_id: quote.id,
        amount: quoteAmount,
        currency: quoteCurrency,
        bank_name: settings.bank_name,
        account_number: settings.account_number,
        account_currency: settings.account_currency,
        branch_name: settings.branch_name,
        swift_bic: settings.swift_bic,
        instructions: settings.customer_instructions,
        account_holder_name: null,
        payment_status: booking.payment_status
      });
    }

    if (action === "submit_transfer_reference") {
      const transferRef = String(b.transfer_reference ?? "").trim()
        .replace(/[^a-zA-Z0-9-]/g, "").slice(0, 64);
      if (transferRef.length < 5) return reply({ error: "Enter a valid bank transfer reference." }, 400);

      const { data: existing } = await db.from("payment_transactions")
        .select("id,status")
        .eq("booking_id", booking.id)
        .eq("provider", "manual")
        .eq("provider_reference", transferRef)
        .maybeSingle();

      if (existing) {
        return reply({
          message: "This transfer reference has already been submitted.",
          payment_status: existing.status
        });
      }

      const { data: payment, error: paymentError } = await db.from("payment_transactions").insert({
        booking_id: booking.id,
        provider: "manual",
        provider_reference: transferRef,
        amount: quoteAmount,
        currency: quoteCurrency,
        status: "pending",
        raw_callback: {
          channel: "bank_transfer",
          quotation_id: quote.id,
          submitted_at: new Date().toISOString(),
          verification: "owner_manual_review_required"
        }
      }).select("id,status,created_at").single();

      if (paymentError) {
        return reply({ error: "We could not record the transfer reference. Please contact the office and quote your booking reference." }, 500);
      }

      await db.from("booking_requests").update({ payment_status: "pending" }).eq("id", booking.id);
      return reply({
        message: "Your transfer reference has been submitted. Payment remains pending until the owner verifies the funds in the bank account.",
        booking_reference: booking.booking_reference,
        payment_status: payment.status,
        submitted_at: payment.created_at
      }, 201);
    }

    return reply({ error: "Unsupported action." }, 400);
  } catch {
    return reply({ error: "Invalid request." }, 400);
  }
});
