
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const router = useRouter();

  async function login(e: React.FormEvent) {
    e.preventDefault();

    setBusy(true);
    setError("");

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password
      });

    if (error || !data.user) {
      setError("Login failed. Check your admin email and password.");
      setBusy(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profile?.role !== "admin") {
      await supabase.auth.signOut();

      setError("This account does not have administrator access.");
      setBusy(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={login}>
        <a className="wordmark" href="/">
          OREX<span> ADMIN</span>
        </a>

        <div className="eyebrow">
          SECURE CONTROL CENTRE
        </div>

        <h1>
          Welcome <em>back.</em>
        </h1>

        <p>Sign in to manage your Orex website.</p>

        <label>
          Admin email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        <button className="primary-btn full" disabled={busy}>
          {busy ? "Signing in..." : "Sign in"}
        </button>

        {error && <p className="error">{error}</p>}

        <a className="text-link" href="/">
          ← Back to website
        </a>
      </form>
    </main>
  );
}
