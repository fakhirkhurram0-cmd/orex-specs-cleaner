"use client";

import { useEffect, useSyncExternalStore, useState } from "react";
import { supabase } from "@/lib/supabase";

export const MIN_QTY = 50;

export type CartItem = { size: number; qty: number };
export type Details = { shop: string; phone: string; address: string };
export type PastOrder = { date: string; items: (CartItem & { price: number })[]; total: number };
type State = { cart: CartItem[]; details: Details; history: PastOrder[] };

const KEY = "orex-shop";
const EMPTY: State = { cart: [], details: { shop: "", phone: "", address: "" }, history: [] };
let state: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (state) return state;
  try {
    state = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    state = EMPTY;
  }
  return state!;
}

function write(next: Partial<State>) {
  state = { ...read(), ...next };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => { listeners.delete(l); };
};

export function useShop() {
  const s = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    ...s,
    setItem(size: number, qty: number) {
      const cart = read().cart.filter((i) => i.size !== size);
      write({ cart: [...cart, { size, qty: Math.max(MIN_QTY, Math.round(qty) || MIN_QTY) }].sort((a, b) => a.size - b.size) });
    },
    remove: (size: number) => write({ cart: read().cart.filter((i) => i.size !== size) }),
    setDetails: (d: Partial<Details>) => write({ details: { ...read().details, ...d } }),
    reset: () => write(EMPTY),
    complete: (order: PastOrder) => write({ cart: [], history: [order, ...read().history].slice(0, 20) })
  };
}

/* Text the admin can edit under "Update Content". */
export const DEFAULT_CONTENT = {
  title: "Crystal Clear Vision",
  highlight: "All Day Long",
  intro: "A premium quality lens cleaner designed for spotless, smudge-free and crystal clear lenses.",
  points: ["Premium Quality", "Removes Smudges & Dust", "Streak-Free Finish", "For Glasses, Cameras & Screens"],
  notice: "",
  whatsapp: "0336 1239985"
};
export type Content = typeof DEFAULT_CONTENT;

export function useContent() {
  const [content, setContent] = useState<Content>(DEFAULT_CONTENT);
  useEffect(() => {
    supabase.from("site_content").select("value").eq("key", "public_site").maybeSingle()
      .then(({ data }) => { if (data?.value) setContent({ ...DEFAULT_CONTENT, ...(data.value as Partial<Content>) }); });
  }, []);
  return content;
}

export const waNumber = (shown: string) => shown.replace(/\D/g, "").replace(/^0/, "92");
