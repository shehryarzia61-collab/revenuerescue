"use client";
import { useEffect, useState } from "react";
import { db } from "../../lib/db";
export default function Inbox() {
  const [leads, setLeads] = useState<any[]>([]);
  useEffect(() => { db().from("rr_leads").select("id,name,phone,rr_messages(id,role,body)").order("created_at", { ascending: false }).then(({ data }) => setLeads((data ?? []).filter(l => l.rr_messages.length))); }, []);
  return (<><h2>Inbox</h2>{!leads.length && <p>No conversations yet. Add the chat widget from Settings.</p>}
    {leads.map(l => <details className="box" key={l.id}><summary>{l.name}, {l.phone}</summary>{l.rr_messages.sort((a: any, b: any) => a.id - b.id).map((m: any) => <p key={m.id}><b>{m.role === "user" ? "Customer" : "Assistant"}:</b> {m.body}</p>)}</details>)}</>);
}
