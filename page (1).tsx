"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

export default function AdminLogin() {
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const [showPassword,setShowPassword] = useState(false);
  const router = useRouter();

  async function login(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const {data,error:authError} = await supabase.auth.signInWithPassword({email,password});
    if(authError || !data.user) { setError("Login failed. Check your admin email and password."); setBusy(false); return; }
    const {data:profile,error:profileError} = await supabase.from("profiles").select("role").eq("id",data.user.id).single();
    if(profileError || profile?.role !== "admin") {
      await supabase.auth.signOut(); setError("This account does not have administrator access."); setBusy(false); return;
    }
    router.replace("/admin"); router.refresh();
  }

  return <main className="oa-login-screen">
    <div className="oa-login-orb oa-login-orb-one"/><div className="oa-login-orb oa-login-orb-two"/>
    <a className="oa-login-back" href="/"><ArrowLeft size={15}/> Back to website</a>
    <form className="oa-login-card" onSubmit={login}>
      <div className="oa-login-brand"><span>O</span><div>OREX<small>SPECS CLEANER</small></div></div>
      <div className="oa-login-kicker">SECURE ADMINISTRATION</div>
      <h1>Welcome <em>back.</em></h1>
      <p>Sign in to your Orex business control centre.</p>
      <label>Email address<div className="oa-login-input"><Mail size={16}/><input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@example.com" required/></div></label>
      <label>Password<div className="oa-login-input"><LockKeyhole size={16}/><input type={showPassword?"text":"password"} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" required/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>
      <button className="oa-login-submit" disabled={busy}>{busy?"Signing in…":"Sign in to dashboard"} <span>↗</span></button>
      {error && <div className="oa-login-error">{error}</div>}
      <div className="oa-login-secure"> <LockKeyhole size={12}/> Protected administrator access</div>
    </form>
    <div className="oa-login-footer">OREX SPECS CLEANER · KARACHI, PAKISTAN</div>
  </main>;
}
