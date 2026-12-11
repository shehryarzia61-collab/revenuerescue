import { webhooks } from "@polar-sh/sdk/2026-10";
import { createClient } from "@supabase/supabase-js";
export async function POST(req: Request) {
  let event: any;
  try {
    event = await webhooks.validateEvent(await req.text(), Object.fromEntries(req.headers), process.env.POLAR_WEBHOOK_SECRET!);
  } catch (e) {
    console.error(e);
    return new Response("Invalid webhook", { status: 403 });
  }
  if (event.type.startsWith("order.")) {
    const o = event.data;
    const { error } = await createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!).from("rr_orders")
      .upsert({ id: o.id, user_id: o.customer?.external_id ?? null, status: o.status, total: o.total_amount, refunded: o.refunded_amount, currency: o.currency, created_at: o.created_at });
    return new Response(error ? "Database error" : "OK", { status: error ? 500 : 200 });
  }
  if (!event.type.startsWith("subscription.")) return new Response("Ignored", { status: 202 });
  const s = event.data, user_id = s.customer?.external_id;
  if (!user_id) return new Response("No user", { status: 202 });
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { data: old, error: readError } = await admin.from("rr_subscriptions").select("*").eq("user_id", user_id).maybeSingle();
  if (readError) return new Response("Database error", { status: 500 });
  const at = new Date(event.timestamp);
  // skip duplicates, late events, and endings of an older subscription
  if (old && (new Date(old.updated_at) >= at || (old.subscription_id !== s.id && !["active", "trialing"].includes(s.status)))) return new Response("Skipped");
  const { error } = await admin.from("rr_subscriptions").upsert({ user_id, subscription_id: s.id, product_id: s.product_id, status: s.status, updated_at: at.toISOString() });
  return new Response(error ? "Database error" : "OK", { status: error ? 500 : 200 });
}
