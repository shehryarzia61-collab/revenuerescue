import { admin } from "../../../lib/admin";
export async function POST(req: Request) {
  const { widget, leadId, name, phone, message } = await req.json();
  const text = String(message || "").slice(0, 1000), a = admin();
  const { data: biz } = await a.from("rr_business").select("*").eq("widget_id", widget).maybeSingle();
  if (!biz || !text) return Response.json({ error: "Chat is unavailable." }, { status: 400 });
  let id = leadId;
  if (id) {
    const { data } = await a.from("rr_leads").select("id").eq("id", id).eq("user_id", biz.user_id).maybeSingle();
    if (!data) return Response.json({ error: "Chat expired." }, { status: 404 });
  } else {
    const since = new Date(Date.now() - 864e5).toISOString();
    const { count } = await a.from("rr_leads").select("id", { count: "exact", head: true }).eq("user_id", biz.user_id).eq("source", "Website").gte("created_at", since);
    if (!name || !phone || (count ?? 0) >= 50) return Response.json({ error: "Please call us instead." }, { status: 429 });
    const { data } = await a.from("rr_leads").insert({ user_id: biz.user_id, name: String(name).slice(0, 80), phone: String(phone).slice(0, 30), source: "Website" }).select("id").single();
    id = data!.id;
  }
  const { data: past } = await a.from("rr_messages").select("role,body").eq("lead_id", id).order("id").limit(40);
  if ((past?.length ?? 0) >= 40) return Response.json({ id, reply: "Our team will call you." });
  let reply = "Thanks. Our team will contact you soon.";
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL) {
    const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST",
      headers: { Authorization: "Bearer " + process.env.OPENAI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL, messages: [
        { role: "system", content: `You are an AI assistant for ${biz.name}. Be brief. Use only these facts, never invent prices or confirm bookings; ask what job they need and when. Facts: ${biz.knowledge || "none"}` },
        ...(past ?? []).map(m => ({ role: m.role, content: m.body })), { role: "user", content: text }] }) });
    if (r.ok) reply = (await r.json()).choices?.[0]?.message?.content || reply;
    else console.error(await r.text());
  }
  await a.from("rr_messages").insert([{ user_id: biz.user_id, lead_id: id, role: "user", body: text }, { user_id: biz.user_id, lead_id: id, role: "assistant", body: reply }]);
  return Response.json({ id, reply });
}
