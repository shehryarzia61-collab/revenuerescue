"use client";
import { useState } from "react";
import { db } from "../../lib/db";
export default function Login() {
  const [email, setEmail] = useState(""), [password, setPassword] = useState(""), [msg, setMsg] = useState("");
  async function go(signUp: boolean) {
    const auth = db().auth, c = { email, password };
    const { data, error } = signUp ? await auth.signUp(c) : await auth.signInWithPassword(c);
    if (error) return setMsg(error.message);
    if (data.session) location.href = "/dashboard"; else setMsg("Check your email to confirm your account.");
  }
  return (<div className="box"><h2>Log in or register</h2><div className="row">
    <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
    <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
    <button onClick={() => go(false)}>Log in</button><button onClick={() => go(true)}>Create account</button></div><p>{msg}</p></div>);
}
