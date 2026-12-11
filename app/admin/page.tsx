"use client";
import { useEffect, useState } from "react";
import { db } from "../../lib/db";
export default function Admin() {
  const [d, setD] = useState<any>(null), [msg, setMsg] = useState("Loading…");
  useEffect(() => { db().auth.getSession().then(async ({ data }) => {
    const r = await fetch("/api/admin", { headers: { Authorization: "Bearer " + data.session?.access_token } });
    if (r.ok) { setD(await r.json()); setMsg(""); } else setMsg("Admins only."); }); }, []);
  if (!d) return <p>{msg}</p>;
  const usd = (c: number) => "$" + (c / 100).toFixed(2);
  return (<><h2>Billing ({d.mode} data)</h2><p>Active: {d.active}. Past due: {d.pastDue}. Monthly recurring: ${d.mrr}</p>
    <p>Fees, net amounts and payouts are shown in your Polar dashboard.</p>
    {d.orders.map((o: any) => <div className="box" key={o.id}>{o.created_at?.slice(0, 10)}: {usd(o.total)} {o.currency}, {o.status}, refunded {usd(o.refunded || 0)}</div>)}</>);
}
