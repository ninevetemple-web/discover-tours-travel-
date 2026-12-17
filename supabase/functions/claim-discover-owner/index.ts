import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "POST required" }), { status: 405, headers: cors });

  try {
    const url = Deno.env.get("SUPABASE_URL") ?? "";
    const anon = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!url || !anon || !token || token === anon) {
      return new Response(JSON.stringify({ error: "A signed-in user session is required." }), { status: 401, headers: cors });
    }

    const userClient = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data: userData, error: userError } = await userClient.auth.getUser(token);
    const user = userData?.user;
    if (userError || !user) return new Response(JSON.stringify({ error: "Your session is invalid. Please sign in again." }), { status: 401, headers: cors });
    if ((user.email ?? "").toLowerCase() !== "discover7power1@gmail.com") {
      return new Response(JSON.stringify({ error: "This account is not authorized as the Discover Tours & Travel owner." }), { status: 403, headers: cors });
    }
    if (!user.email_confirmed_at) {
      return new Response(JSON.stringify({ error: "Please confirm your email address first, then sign in again." }), { status: 403, headers: cors });
    }

    let secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const secretKeysRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
    if (secretKeysRaw) {
      try { secret = JSON.parse(secretKeysRaw)["default"] ?? secret; } catch (_) {}
    }
    if (!secret) return new Response(JSON.stringify({ error: "Secure owner provisioning is not configured on the server." }), { status: 503, headers: cors });

    const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
    const appMetadata = { ...(user.app_metadata ?? {}), role: "owner" };
    const { error: updateError } = await admin.auth.admin.updateUserById(user.id, { app_metadata: appMetadata });
    if (updateError) throw updateError;

    return new Response(JSON.stringify({ ok: true, message: "Owner access assigned. Refreshing your session is required.", email: user.email }), { status: 200, headers: cors });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Owner setup failed." }), { status: 500, headers: cors });
  }
});