"use client";

import { useState } from "react";
import Link from "next/link";
import { db } from "../../lib/db";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function go(signUp: boolean) {
    setLoading(true);
    setMsg("");
    const auth = db().auth;
    const c = { email, password };
    const { data, error } = signUp
      ? await auth.signUp(c)
      : await auth.signInWithPassword(c);
    setLoading(false);

    if (error) return setMsg(error.message);
    if (data.session) {
      location.href = "/dashboard";
    } else {
      setMsg("Check your email to confirm your account.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 text-slate-900">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            RevenueRescue <span className="text-blue-600">AI</span>
          </Link>
          <p className="mt-2 text-sm text-slate-600">
            Log in or create an account to manage your leads.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Log in or register
          </h2>

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <button
                onClick={() => go(false)}
                disabled={loading}
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Please wait..." : "Log in"}
              </button>
              <button
                onClick={() => go(true)}
                disabled={loading}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                Create account
              </button>
            </div>
          </div>

          {msg && (
            <p className="mt-4 rounded-lg bg-slate-100 px-3.5 py-2.5 text-sm text-slate-700">
              {msg}
            </p>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          <Link href="/" className="hover:text-slate-800">
            ← Back to homepage
          </Link>
        </p>
      </div>
    </div>
  );
}
