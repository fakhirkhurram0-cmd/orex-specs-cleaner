"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, UserRound } from "lucide-react";
import { recordLogin, useAccount } from "@/components/site/account";
import { useShop } from "@/components/site/store";
import { supabase } from "@/lib/supabase";

const BLANK = { full_name: "", shop_name: "", phone: "", address: "", email: "", password: "" };

export default function AccountPage() {
  const router = useRouter();
  const { user, loading } = useAccount();
  const { setDetails, reset } = useShop();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const field = (key: keyof typeof BLANK) => ({
    required: true,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value })
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setNote("");
    const { email, password, ...profile } = form;
    if (mode === "signup" && (Object.values(profile).some((v) => !v.trim()) || profile.phone.trim().length < 7)) {
      return setError("Fill in your name, shop name, full phone number and address.");
    }
    setBusy(true);
    const { data, error } = mode === "signup"
      ? await supabase.auth.signUp({ email: email.trim(), password, options: { data: profile } })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return setError(error.message);
    if (!data.session) {
      setMode("login");
      return setNote("Account created. Open the confirmation email we sent you, then log in here.");
    }
    const info = data.session.user.user_metadata;
    setDetails({ shop: info.shop_name ?? "", phone: info.phone ?? "", address: info.address ?? "" });
    await recordLogin();
    if (new URLSearchParams(window.location.search).get("next") === "cart") router.push("/cart");
  }

  async function logout() {
    await supabase.auth.signOut();
    reset();
    setForm(BLANK);
  }

  if (loading) return <p className="loading">Loading…</p>;

  if (user) {
    const info = user.user_metadata;
    return (
      <div className="glass order login">
        <h1><UserRound size={38} /> My Account</h1>
        <p><b>{info.shop_name || "Your shop"}</b><br />{info.full_name}<br />{info.phone}<br />{info.address}<br />{user.email}</p>
        <Link href="/cart" className="btn">Go to Cart</Link>
        <button type="button" className="btn ghost" onClick={logout}><LogOut size={17} /> Log out</button>
      </div>
    );
  }

  return (
    <form className="glass order login" onSubmit={submit}>
      <h1><UserRound size={38} /> {mode === "login" ? "Log in" : "Create account"}</h1>
      <p>You need an account to place an order.</p>
      {mode === "signup" && (
        <>
          <label>Your Name<input {...field("full_name")} autoComplete="name" /></label>
          <label>Shop Name<input {...field("shop_name")} autoComplete="organization" /></label>
          <label>Contact Number<input {...field("phone")} type="tel" autoComplete="tel" /></label>
          <label>Shop Address<input {...field("address")} autoComplete="street-address" /></label>
        </>
      )}
      <label>Email<input {...field("email")} type="email" autoComplete="username" /></label>
      <label>Password<input {...field("password")} type="password" minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
      <button className="btn" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button>
      <button type="button" className="btn ghost" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setNote(""); }}>
        {mode === "login" ? "New here? Create account" : "I already have an account"}
      </button>
      {note && <p role="status">{note}</p>}
      {error && <p className="err" role="alert">{error}</p>}
    </form>
  );
}
