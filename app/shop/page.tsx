"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Info, ShoppingCart, Store } from "lucide-react";
import Stepper from "@/components/site/Stepper";
import { bottleFor, rupees, useProducts } from "@/components/site/data";
import { useAccount } from "@/components/site/account";
import { MIN_QTY, useShop } from "@/components/site/store";

export default function ShopPage() {
  const router = useRouter();
  const { products } = useProducts();
  const { user, required } = useAccount();
  const { cart, details, setDetails, setItem } = useShop();
  const [qty, setQty] = useState<Record<number, number>>({});
  const [selected, setSelected] = useState(30);

  const qtyFor = (size: number) => qty[size] ?? cart.find((i) => i.size === size)?.qty ?? MIN_QTY;
  const chosen = products.find((p) => p.size_ml === selected) ?? products[0];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!cart.some((i) => i.size === chosen.size_ml) || qty[chosen.size_ml]) setItem(chosen.size_ml, qtyFor(chosen.size_ml));
    router.push(required && !user ? "/account?next=cart" : "/cart");
  }

  return (
    <section className="shop">
      <div>
        <div className="title">
          <ShoppingCart size={44} />
          <div><h1>Our Products</h1><p>Choose your quantity and place order</p></div>
        </div>
        <div className="cards">
          {products.map((p) => {
            const inCart = cart.find((i) => i.size === p.size_ml)?.qty === qtyFor(p.size_ml);
            return (
              <article key={p.size_ml} className={p.size_ml === chosen.size_ml ? "glass card on" : "glass card"} onClick={() => setSelected(p.size_ml)}>
                <img src={bottleFor(p.size_ml)} alt={`Orex Specs Cleaner ${p.size_ml}ml`} />
                <div>
                  <span className="badge">{p.size_ml} ml</span>
                  <strong>{rupees(p.price)}</strong>
                  <small>Min Order: {MIN_QTY} Pcs</small>
                  <Stepper label={`${p.size_ml}ml`} value={qtyFor(p.size_ml)} onChange={(n) => { setQty((q) => ({ ...q, [p.size_ml]: n })); setSelected(p.size_ml); }} />
                  <button type="button" className="btn small" onClick={() => setItem(p.size_ml, qtyFor(p.size_ml))}>
                    {inCart ? <><Check size={15} /> In Cart</> : <><ShoppingCart size={15} /> Add to Cart</>}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        <p className="info"><Info size={16} /> Minimum Order: {MIN_QTY} Pcs <i /> Delivery: Karachi Only</p>
      </div>

      <form className="glass order" onSubmit={submit}>
        <h2><Store size={34} /> Place Your Order</h2>
        <label>Shop Name *<input required pattern=".*\S.*" value={details.shop} onChange={(e) => setDetails({ shop: e.target.value })} placeholder="Enter Shop Name" autoComplete="organization" /></label>
        <label>Contact Number *<input required type="tel" minLength={7} value={details.phone} onChange={(e) => setDetails({ phone: e.target.value })} placeholder="Enter Contact Number" autoComplete="tel" /></label>
        <label>Address *<input required pattern=".*\S.*" value={details.address} onChange={(e) => setDetails({ address: e.target.value })} placeholder="Enter Full Address" autoComplete="street-address" /></label>
        <button className="btn"><ShoppingCart size={19} /> Add to Cart</button>
        <p>Adds {qtyFor(chosen.size_ml)} × {chosen.size_ml} ml and opens your cart.</p>
      </form>
    </section>
  );
}
