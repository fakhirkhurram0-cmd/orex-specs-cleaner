"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { recordLogin } from "@/components/site/account";
import { supabase } from "@/lib/supabase";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError || !data.user) { setError(`Sign in failed: ${authError?.message ?? "no user returned"}`); setBusy(false); return; }
    const { data: isAdmin, error: checkError } = await supabase.rpc("is_orex_admin");
    if (isAdmin !== true) {
      await supabase.auth.signOut();
      setError(checkError ? "The database is not set up yet. Run supabase/accounts.sql in Supabase, then try again." : "This account is not an admin. Run supabase/make-admin.sql with this email."); setBusy(false); return;
    }
    await recordLogin();
    router.replace("/admin");
  }

  return (
    <form className="glass order login" onSubmit={login}>
      <h1><ShieldCheck size={38} /> Admin Login</h1>
      <label>Email<input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Password
        <span className="pass">
          <input type={show ? "text" : "password"} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" onClick={() => setShow(!show)} aria-label="Show or hide password">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </span>
      </label>
      <button className="btn" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      {error && <p className="err" role="alert">{error}</p>}
    </form>
  );
}
