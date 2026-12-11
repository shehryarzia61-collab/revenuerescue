"use client";
import { useEffect, useState } from "react";
import { db } from "../../lib/db";
export default function Settings() {
  const [b, setB] = useState<any>({}), [msg, setMsg] = useState("");
  useEffect(() => { const s = db(); s.auth.getSession().then(async ({ data }) => {
    if (!data.session) return void (location.href = "/login");
    setB((await s.from("rr_business").select("*").maybeSingle()).data ?? {}); }); }, []);
  const field = (k: string, label: string) => <label>{label}<br /><input value={b[k] ?? ""} onChange={e => setB({ ...b, [k]: e.target.value })} /></label>;
  async function save() {
    const { data, error } = await db().from("rr_business").upsert({ ...b, timezone: b.timezone || "America/New_York", twilio_number: b.twilio_number || null }).select().single();
    if (data) setB(data); setMsg(error ? error.message : "Saved");
  }
  async function remove() {
    if (prompt("Type DELETE to erase your account and all data") !== "DELETE") return;
    const { data } = await db().auth.getSession();
    const r = await fetch("/api/account", { method: "DELETE", headers: { Authorization: "Bearer " + data.session?.access_token } });
    if (r.ok) { await db().auth.signOut(); location.href = "/"; } else setMsg(await r.text());
  }
  return (<><h2>Business settings</h2><div className="box row">{field("name", "Business name")}{field("phone", "Business phone")}{field("timezone", "Timezone")}{field("twilio_number", "Twilio number (+1…)")}
    <label style={{ width: "100%" }}>What the assistant should know (services, hours, area)<br /><textarea rows={6} style={{ width: "100%" }} value={b.knowledge ?? ""} onChange={e => setB({ ...b, knowledge: e.target.value })} /></label>
    <button onClick={save}>Save settings</button><span>{msg}</span></div>
    {b.widget_id && <><p>Paste this on your website:</p><pre style={{ overflowX: "auto" }}>{`<iframe src="${location.origin}/widget/${b.widget_id}" width="360" height="500"></iframe>`}</pre></>}
    <button onClick={remove}>Delete account</button></>);
}
