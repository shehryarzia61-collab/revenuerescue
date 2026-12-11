import { admin, userFrom } from "../../../lib/admin";
export async function GET(req: Request) {
  const user = await userFrom(req);
  if (!user || user.id !== process.env.ADMIN_USER_ID) return new Response("Forbidden", { status: 403 });
  const a = admin();
  const subs = (await a.from("rr_subscriptions").select("*")).data ?? [];
  const orders = (await a.from("rr_orders").select("*").order("created_at", { ascending: false })).data ?? [];
  const price: Record<string, number> = { [process.env.POLAR_PRODUCT_STARTER!]: 49, [process.env.POLAR_PRODUCT_GROWTH!]: 149, [process.env.POLAR_PRODUCT_PRO!]: 299 };
  const active = subs.filter(s => s.status === "active");
  return Response.json({ mode: process.env.POLAR_ENVIRONMENT || "sandbox", active: active.length, pastDue: subs.filter(s => s.status === "past_due").length,
    mrr: active.reduce((t, s) => t + (price[s.product_id] || 0), 0), orders });
}
