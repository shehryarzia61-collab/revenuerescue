"use client";

import { useEffect, useMemo, useState } from "react";
import { Inter, Space_Grotesk } from "next/font/google";
import { db } from "../../lib/db";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
});

const STATUS_STYLES: Record<string, string> = {
  New: "bg-sky-50 text-sky-700 border-sky-200",
  Contacted: "bg-amber-50 text-amber-700 border-amber-200",
  Booked: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Won: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Lost: "bg-rose-50 text-rose-700 border-rose-200",
};

const PLAN_META: Record<string, { label: string; price: string }> = {
  starter: { label: "Starter", price: "$49/mo" },
  growth: { label: "Growth", price: "$149/mo" },
  pro: { label: "Pro", price: "$299/mo" },
};

export default function Dashboard() {
  const sb = useMemo(() => (typeof window === "undefined" ? null : db()), []);
  const [leads, setLeads] = useState<any[]>([]);
  const [sub, setSub] = useState<any>(null);
  const [msg, setMsg] = useState("Loading workspace...");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data, error } = await sb!
      .from("rr_leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      setMsg(error.message);
      setLoading(false);
      return;
    }
    setLeads(data ?? []);
    const subRes = await sb!.from("rr_subscriptions").select("*").maybeSingle();
    setSub(subRes.data);
    setMsg("");
    setLoading(false);
  }

  useEffect(() => {
    sb!.auth.getSession().then(({ data }) => {
      if (data.session) {
        void load();
      } else {
        location.href = "/login";
      }
    });
  }, [sb]);

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const { error } = await sb!
      .from("rr_leads")
      .insert(Object.fromEntries(new FormData(form)));
    if (error) {
      setMsg(
        "Not saved. The free limit is 10 leads, so choose a plan to add more. (" +
          error.message +
          ")"
      );
      return;
    }
    form.reset();
    await load();
  }

  async function save(id: string, patch: object) {
    const { error } = await sb!.from("rr_leads").update(patch).eq("id", id);
    if (error) setMsg(error.message);
    else await load();
  }

  async function billing(plan: string) {
    const { data } = await sb!.auth.getSession();
    const r = await fetch("/api/billing", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + data.session?.access_token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ plan }),
    });
    const j = await r.json();
    if (j.url) location.href = j.url;
    else setMsg(j.error || "Unable to start checkout.");
  }

  const active = ["active", "trialing"].includes(sub?.status);
  const today = new Date().toLocaleDateString("en-CA");
  const followUpsDue = leads.filter(
    (l) => l.follow_up && l.follow_up <= today && !["Won", "Lost"].includes(l.status)
  ).length;
  const won = leads
    .filter((l) => l.status === "Won")
    .reduce((t, l) => t + Number(l.value || 0), 0);

  return (
    <div
      className={`${spaceGrotesk.variable} ${inter.variable} min-h-screen bg-[#F8FAFC] text-slate-900 font-[var(--font-sans)]`}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-8">
            <a
              href="/"
              className="font-[var(--font-display)] text-lg font-bold tracking-tight text-slate-900"
            >
              Revenue<span className="text-emerald-600">Rescue</span>
            </a>
            <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 sm:flex">
              <a href="/dashboard" className="text-slate-900">
                Dashboard
              </a>
              <a href="/inbox" className="hover:text-slate-900">
                Inbox
              </a>
              <a href="/settings" className="hover:text-slate-900">
                Settings
              </a>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 md:inline-block">
              {active ? `Active: ${sub?.plan || "Member"}` : `Free Tier (${leads.length}/10 leads)`}
            </span>
            <button
              onClick={async () => {
                await sb!.auth.signOut();
                location.href = "/";
              }}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-bold tracking-tight text-slate-900">
              Revenue Pipeline
            </h1>
            <p className="text-sm text-slate-500">
              Track inbound calls, follow-ups, bookings, and closed revenue.
            </p>
          </div>
          {msg && (
            <p
              role="status"
              className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800"
            >
              {msg}
            </p>
          )}
        </div>

        {/* KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Leads
            </p>
            <p className="mt-2 font-[var(--font-display)] text-3xl font-bold text-slate-900">
              {leads.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Follow-ups Due
            </p>
            <p className="mt-2 font-[var(--font-display)] text-3xl font-bold text-amber-600">
              {followUpsDue}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Won Value
            </p>
            <p className="mt-2 font-[var(--font-display)] text-3xl font-bold text-emerald-600">
              ${won.toLocaleString("en-US")}
            </p>
          </div>
        </section>

        {/* Plan / Billing Strip */}
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs lg:flex-row lg:items-center">
          <div>
            <h2 className="font-[var(--font-display)] text-sm font-semibold text-slate-900">
              {active ? "Subscription Active" : "Upgrade Your Capacity"}
            </h2>
            <p className="text-xs text-slate-500">
              {active
                ? "Your plan is active. Manage your billing details or invoices anytime."
                : "Unlock more lead capacity and automated follow-up workflows."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {active ? (
              <button
                onClick={() => billing("")}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Manage billing
              </button>
            ) : (
              (["starter", "growth", "pro"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => billing(p)}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    p === "growth"
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                  }`}
                >
                  {PLAN_META[p].label} · {PLAN_META[p].price}
                </button>
              ))
            )}
          </div>
        </section>

        {/* Add Lead Form */}
        <form
          onSubmit={add}
          className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4"
        >
          <input
            name="name"
            placeholder="Customer name"
            required
            className="rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white"
          />
          <input
            name="phone"
            placeholder="Phone number"
            className="rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white"
          />
          <select
            name="source"
            className="rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white"
          >
            <option>Missed call</option>
            <option>Website</option>
            <option>Referral</option>
          </select>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            + Add lead
          </button>
        </form>

        {/* Leads List */}
        <section className="space-y-3">
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading leads...
            </div>
          ) : leads.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No leads yet. Add your first lead above.
            </div>
          ) : (
            leads.map((l) => {
              const badgeStyle =
                STATUS_STYLES[l.status] || "bg-slate-100 text-slate-700 border-slate-200";
              return (
                <div
                  key={l.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs xl:flex-row xl:items-center"
                >
                  <div className="min-w-[220px] space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-[var(--font-display)] text-base font-semibold text-slate-900">
                        {l.name}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}
                      >
                        {l.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {l.phone || "No phone"} · {l.source}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      aria-label="Status"
                      value={l.status}
                      onChange={(e) => save(l.id, { status: e.target.value })}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-emerald-500"
                    >
                      {["New", "Contacted", "Booked", "Won", "Lost"].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      Follow up
                      <input
                        type="date"
                        defaultValue={l.follow_up ?? ""}
                        onChange={(e) =>
                          save(l.id, { follow_up: e.target.value || null })
                        }
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-emerald-500"
                      />
                    </label>

                    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      Booking
                      <input
                        type="datetime-local"
                        defaultValue={
                          l.booking
                            ? new Date(
                                new Date(l.booking).getTime() -
                                  new Date().getTimezoneOffset() * 60000
                              )
                                .toISOString()
                                .slice(0, 16)
                            : ""
                        }
                        onBlur={(e) =>
                          save(l.id, {
                            booking: e.target.value
                              ? new Date(e.target.value).toISOString()
                              : null,
                          })
                        }
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-emerald-500"
                      />
                    </label>

                    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      Value $
                      <input
                        type="number"
                        min="0"
                        defaultValue={l.value}
                        onBlur={(e) =>
                          save(l.id, { value: Number(e.target.value) })
                        }
                        className="w-24 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500"
                      />
                    </label>
                  </div>
                </div>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
} 
