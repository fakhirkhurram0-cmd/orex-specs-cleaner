"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type ShopProduct = { id: string; size_ml: number; price: number; name: string };

export const WHATSAPP = "923361239985";
export const WHATSAPP_DISPLAY = "0336 1239985";
export const waLink = (text: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
export const rupees = (n: number) => `Rs. ${Math.round(n).toLocaleString("en-PK")}`;
export const bottleFor = (size: number) => (size === 30 ? "/bottle-30.webp" : "/bottle-60.webp");

/* Shown while prices load, or if the database can't be reached. Orders are only accepted with live data. */
const FALLBACK: ShopProduct[] = [
  { id: "", size_ml: 30, price: 60, name: "Orex Specs Cleaner 30ml" },
  { id: "", size_ml: 60, price: 70, name: "Orex Specs Cleaner 60ml" }
];

export function useProducts() {
  const [products, setProducts] = useState<ShopProduct[]>(FALLBACK);
  const [status, setStatus] = useState<"loading" | "live" | "offline">("loading");

  useEffect(() => {
    let alive = true;
    supabase
      .from("products")
      .select("id,name,size_ml,price")
      .eq("is_active", true)
      .order("size_ml")
      .then(({ data, error }) => {
        if (!alive) return;
        if (error || !data?.length) return setStatus("offline");
        setProducts(data.map((p) => ({ ...p, price: Number(p.price) })));
        setStatus("live");
      });
    return () => { alive = false; };
  }, []);

  return { products, status };
}
