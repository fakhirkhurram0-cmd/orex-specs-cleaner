"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

/* `required` is true once supabase/accounts.sql has been run. Until then ordering stays open to guests. */
export function useAccount() {
  const [user, setUser] = useState<User | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [required, setRequired] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user ?? null); setLoaded(true); });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    supabase.rpc("orex_ready").then(({ data }) => setRequired(data === true));
    return () => data.subscription.unsubscribe();
  }, []);

  return { user, required, loading: !loaded || required === null };
}

export const recordLogin = async () => { await supabase.rpc("orex_record_login"); };
