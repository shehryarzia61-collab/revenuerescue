"use client";

import React, { useEffect, useState } from "react";
import { db } from "../../lib/supabase";

type LeadStatus = "New" | "Missed call" | "Contacted" | "Booked" | "Won" | "Lost";

interface Lead {
  id: string;
  customer_name?: string;
  name?: string;
  phone?: string;
  status?: string;
  follow_up_at?: string;
  booking_at?: string;
  value?: number | string;
}

const STATUS_BADGE: Record<string, string> = {
  New: "bg-sky-50 text-sky-700 border-sky-200",
  "Missed call": "bg-rose-50 text-rose-700 border-rose-200",
  Contacted: "bg-amber-50 text-amber-700 border-amber-200",
  Booked: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Won: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Lost: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function DashboardPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<LeadStatus>("Missed call");
  const [value, setValue] = useState("460");

  async function loadLeads() {
    setLoading(true);
    try {
      const { data, error } = await db
        .from("rr_leads")
        .select("*")
        .order("id", { ascending: false });
      if (!error && data) {
        setLeads(data);
      }
    } catch (err) {
      console.error("Failed to load leads:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

  async function handleAddLead(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim()) return;

    const payload = {
      customer_name: customerName.trim(),
      phone: phone.trim() || "555-0100",
      status,
      value: Number(value) || 0,
    };

    const { error } = await db.from("rr_leads").insert([payload]);
    if (!error) {
      setCustomerName("");
      setPhone("");
      setValue("460");
      await loadLeads();
    }
  }

  async function handleUpdateLead(id: string, patch: Partial<Lead>) {
    setLeads((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
    await db.from("rr_leads").update(patch).eq("id", id);
  }

  const totalLeads = leads.length;
  const followUpsDue = leads.filter(
    (l) => l.status !== "Won" && l.status !== "Lost"
  ).length;
  const wonValue = leads
    .filter((l) => l.status === "Won")
    .reduce((sum, l) => sum + (Number(l.value) || 0), 0);
  const pipelineValue = leads.reduce(
    (sum, l) => sum + (Number(l.value) || 0),
    0
  );

  const filteredLeads = leads.filter((l) => {
    const label = (l.customer_name || l.name || "").toLowerCase();
    const phoneStr = (l.phone || "").toLowerCase();
    const q = search.toLowerCase();
    return label.includes(q) || phoneStr.includes(q);
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f3f6fb",
        color: "#0f172a",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        display: "flex",
      }}
    >
      <aside
        style={{
          width: 230,
          backgroundColor: "#ffffff",
          borderRight: "1px solid #e2e8f0",
          padding: "24px 16px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "0 8px 24px",
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                backgroundColor: "#2563eb",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              R
            </div>
            <span
              style={{
                fontWeight: 700,
                fontSize: 18,
                letterSpacing: "-0.02em",
                color: "#0f172a",
              }}
            >
              RevenueRescue
            </span>
          </div>

          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: "#94a3b8",
              padding: "0 10px 8px",
            }}
          >
            Menu
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <a
              href="/dashboard"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 12px",
                borderRadius: 10,
                backgroundColor: "#2563eb",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              <span>Pipeline</span>
            </a>
            <a
              href="/inbox"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 12px",
                borderRadius: 10,
                color: "#475569",
                fontWeight: 500,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              <span>Inbox</span>
              <span
                style={{
                  backgroundColor: "#ef4444",
                  color: "#ffffff",
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "2px 7px",
                  borderRadius: 999,
                }}
              >
                {followUpsDue}
              </span>
            </a>
            <a
              href="/settings"
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 12px",
                borderRadius: 10,
                color: "#475569",
                fontWeight: 500,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              <span>Settings</span>
            </a>
          </nav>
        </div>

        <div
          style={{
            background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
            borderRadius: 16,
            padding: 16,
            color: "#ffffff",
          }}
        >
          <div style={{ fontSize: 11, opacity: 0.85, marginBottom: 4 }}>
            Free Tier ({totalLeads}/10 leads)
          </div>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
            Upgrade Capacity
          </div>
          <p style={{ fontSize: 12, opacity: 0.9, margin: "0 0 12px", lineHeight: 1.4 }}>
            Unlock unlimited leads and automated follow-ups.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <a
              href="/settings"
              style={{
                display: "block",
                textAlign: "center",
                backgroundColor: "#ffffff",
                color: "#1d4ed8",
                fontWeight: 600,
                fontSize: 12,
                padding: "7px 10px",
                borderRadius: 8,
                textDecoration: "none",
              }}
            >
              Starter · $49/mo
            </a>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              <a
                href="/settings"
                style={{
                  textAlign: "center",
                  backgroundColor: "rgba(255,255,255,0.16)",
                  color: "#ffffff",
                  fontWeight: 600,
                  fontSize: 11,
                  padding: "6px 6px",
                  borderRadius: 8,
                  textDecoration: "none",
                }}
              >
                Growth · $149
              </a>
              <a
                href="/settings"
                style={{
                  textAlign: "center",
                  backgroundColor: "rgba(255,255,255,0.16)",
                  color: "#ffffff",
                  fontWeight: 600,
                  fontSize: 11,
                  padding: "6px 6px",
                  borderRadius: 8,
                  textDecoration: "none",
                }}
              >
                Pro · $299
              </a>
            </div>
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, padding: "24px 28px", overflowX: "hidden" }}>
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 24,
                fontWeight: 700,
                color: "#0f172a",
                letterSpacing: "-0.02em",
              }}
            >
              Revenue Pipeline
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b" }}>
              Track inbound calls, follow-ups, bookings, and closed revenue.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leads or phone..."
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: 10,
                padding: "9px 14px",
                fontSize: 13,
                width: 230,
                outline: "none",
              }}
            />
            <a
              href="/login"
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                color: "#334155",
                fontWeight: 600,
                fontSize: 13,
                padding: "9px 14px",
                borderRadius: 10,
                textDecoration: "none",
              }}
            >
              Log out
            </a>
          </div>
        </header>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.75fr) minmax(260px, 1fr)",
            gap: 20,
            alignItems: "start",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 16,
              }}
            >
              <div
                style={{
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  borderRadius: 18,
                  padding: 20,
                  boxShadow: "0 8px 24px rgba(37, 99, 235, 0.16)",
                }}
              >
                <div style={{ fontSize: 13, opacity: 0.9 }}>Total Leads</div>
                <div style={{ fontSize: 30, fontWeight: 700, margin: "8px 0" }}>
                  {totalLeads}
                </div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>
                  Pipeline value: ${pipelineValue.toLocaleString()}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: 18,
                  padding: 20,
                }}
              >
                <div style={{ fontSize: 13, color: "#64748b" }}>Follow-ups Due</div>
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 700,
                    margin: "8px 0",
                    color: "#0f172a",
                  }}
                >
                  {followUpsDue}
                </div>
                <div style={{ fontSize: 12, color: "#d97706", fontWeight: 600 }}>
                  Active outreach queue
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: 18,
                  padding: 20,
                }}
              >
                <div style={{ fontSize: 13, color: "#64748b" }}>Won Value</div>
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 700,
                    margin: "8px 0",
                    color: "#0f172a",
                  }}
                >
                  ${wonValue.toLocaleString()}
                </div>
                <div style={{ fontSize: 12, color: "#059669", fontWeight: 600 }}>
                  Closed revenue
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: 18,
                  padding: 20,
                }}
              >
                <div style={{ fontSize: 13, color: "#64748b" }}>Plan Capacity</div>
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 700,
                    margin: "8px 0",
                    color: "#0f172a",
                  }}
                >
                  {Math.min(totalLeads * 10, 100)}%
                </div>
                <div style={{ fontSize: 12, color: "#475569" }}>
                  {totalLeads} of 10 free leads used
                </div>
              </div>
            </div>

            <form
              onSubmit={handleAddLead}
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: 18,
                padding: 18,
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                alignItems: "center",
              }}
            >
              <input
                type="text"
                placeholder="Customer name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                style={{
                  flex: "1 1 160px",
                  border: "1px solid #cbd5e1",
                  borderRadius: 10,
                  padding: "9px 12px",
                  fontSize: 13,
                }}
              />
              <input
                type="text"
                placeholder="Phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{
                  flex: "1 1 140px",
                  border: "1px solid #cbd5e1",
                  borderRadius: 10,
                  padding: "9px 12px",
                  fontSize: 13,
                }}
              />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadStatus)}
                style={{
                  border: "1px solid #cbd5e1",
                  borderRadius: 10,
                  padding: "9px 12px",
                  fontSize: 13,
                  backgroundColor: "#ffffff",
                }}
              >
                <option value="Missed call">Missed call</option>
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Booked">Booked</option>
                <option value="Won">Won</option>
              </select>
              <input
                type="number"
                placeholder="Value $"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                style={{
                  width: 100,
                  border: "1px solid #cbd5e1",
                  borderRadius: 10,
                  padding: "9px 12px",
                  fontSize: 13,
                }}
              />
              <button
                type="submit"
                style={{
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 16px",
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                + Add lead
              </button>
            </form>
          </div>

          <section
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: 18,
              padding: 20,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                Active Leads
              </h2>
              <span style={{ fontSize: 12, color: "#64748b" }}>
                {filteredLeads.length} total
              </span>
            </div>

            {loading ? (
              <p style={{ fontSize: 13, color: "#64748b" }}>Loading leads...</p>
            ) : filteredLeads.length === 0 ? (
              <p style={{ fontSize: 13, color: "#64748b" }}>No leads found.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {filteredLeads.map((lead, idx) => {
                  const name = lead.customer_name || lead.name || "Unnamed Lead";
                  const currentStatus = lead.status || "New";
                  const badgeClass =
                    STATUS_BADGE[currentStatus] ||
                    "bg-slate-100 text-slate-700 border-slate-200";

                  return (
                    <div
                      key={lead.id || idx}
                      style={{
                        border: "1px solid #e2e8f0",
                        borderRadius: 14,
                        padding: 14,
                        backgroundColor: "#f8fafc",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 8,
                          marginBottom: 6,
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{name}</div>
                        <span
                          className={badgeClass}
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: "2px 8px",
                            borderRadius: 999,
                            borderWidth: 1,
                            borderStyle: "solid",
                          }}
                        >
                          {currentStatus}
                        </span>
                      </div>

                      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 10 }}>
                        {lead.phone || "No phone"} · ${Number(lead.value || 0).toLocaleString()}
                      </div>

                      <div style={{ display: "flex", gap: 8 }}>
                        <select
                          value={currentStatus}
                          onChange={(e) =>
                            handleUpdateLead(lead.id, { status: e.target.value })
                          }
                          style={{
                            flex: 1,
                            border: "1px solid #cbd5e1",
                            borderRadius: 8,
                            padding: "6px 8px",
                            fontSize: 12,
                            backgroundColor: "#ffffff",
                          }}
                        >
                          <option value="New">New</option>
                          <option value="Missed call">Missed call</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Booked">Booked</option>
                          <option value="Won">Won</option>
                          <option value="Lost">Lost</option>
                        </select>

                        <input
                          type="number"
                          value={lead.value ?? 0}
                          onChange={(e) =>
                            handleUpdateLead(lead.id, {
                              value: Number(e.target.value) || 0,
                            })
                          }
                          style={{
                            width: 84,
                            border: "1px solid #cbd5e1",
                            borderRadius: 8,
                            padding: "6px 8px",
                            fontSize: 12,
                            backgroundColor: "#ffffff",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
