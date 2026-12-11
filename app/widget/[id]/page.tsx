"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
export default function Widget() {
  const { id: widget } = useParams();
  const [f, setF] = useState({ name: "", phone: "", message: "" }), [leadId, setLead] = useState(""), [log, setLog] = useState<string[]>([]);
  async function send() {
    const r = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ widget, leadId, ...f }) });
    const j = await r.json(); if (j.id) setLead(j.id);
    setLog(l => [...l, "You: " + f.message, "Assistant: " + (j.reply || j.error)]); setF({ ...f, message: "" });
  }
  const field = (k: "name" | "phone" | "message", label: string) => <input placeholder={label} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} />;
  return (<div className="box widget"><b>Chat with us</b>{log.map((m, i) => <p key={i}>{m}</p>)}
    <div className="row">{!leadId && <>{field("name", "Your name")}{field("phone", "Phone")}</>}{field("message", "How can we help?")}<button onClick={send}>Send</button></div></div>);
}
