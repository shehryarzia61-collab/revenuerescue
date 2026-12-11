import { createHmac } from "crypto";
import { admin } from "../../../lib/admin";
const xml = (s: string) => new Response(`<Response>${s}</Response>`, { headers: { "Content-Type": "text/xml" } });
export async function POST(req: Request) {
  const p = Object.fromEntries(new URLSearchParams(await req.text()));
  const signed = process.env.APP_URL + "/api/call" + Object.keys(p).sort().map(k => k + p[k]).join("");
  const sig = createHmac("sha1", process.env.TWILIO_AUTH_TOKEN || "").update(signed).digest("base64");
  if (!process.env.TWILIO_AUTH_TOKEN || sig !== req.headers.get("x-twilio-signature")) return new Response("Forbidden", { status: 403 });
  const a = admin();
  const { data: biz, error: findError } = await a.from("rr_business").select("user_id").eq("twilio_number", p.To).maybeSingle();
  const { error } = !biz ? { error: findError } : await a.from("rr_leads").upsert({ user_id: biz.user_id, name: "Missed caller", phone: p.From, call_sid: p.CallSid }, { onConflict: "call_sid", ignoreDuplicates: true });
  if (error) return new Response("Database error", { status: 500 });
  return xml("<Say>Sorry we missed your call. We will call you back soon.</Say>");
}
