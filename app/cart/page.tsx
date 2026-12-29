"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleCheck, History, ShoppingCart, Trash2 } from "lucide-react";
import Stepper from "@/components/site/Stepper";
import { useAccount } from "@/components/site/account";
import { sendOrder } from "@/components/site/orders";
import { bottleFor, rupees, useProducts } from "@/components/site/data";
import { useShop } from "@/components/site/store";

export default function CartPage() {
  const router = useRouter();
  const { user, required, loading } = useAccount();
  const { products, status } = useProducts();
  const { cart, details, history, setDetails, setItem, remove, complete } = useShop();
  const [checkout, setCheckout] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const lines = cart.flatMap((i) => {
    const p = products.find((x) => x.size_ml === i.size);
    return p ? [{ ...i, product: p, total: p.price * i.qty }] : [];
  });
  const items = lines.reduce((s, l) => s + l.qty, 0);
  const amount = lines.reduce((s, l) => s + l.total, 0);

  const needsLogin = required === true && !user;

  function startCheckout() {
    if (needsLogin) return router.push("/account?next=cart");
    const info = user?.user_metadata;
    if (info) setDetails({ shop: details.shop || info.shop_name || "", phone: details.phone || info.phone || "", address: details.address || info.address || "" });
    setCheckout(true);
  }

  async function place(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (needsLogin) return router.push("/account?next=cart");
    const shop = details.shop.trim(), phone = details.phone.trim(), address = details.address.trim();
    if (!shop || !address || phone.length < 7) return setError("Add your shop name, a full phone number and your address.");
    setBusy(true);
    const error = await sendOrder(shop, phone, address, lines.map((l) => ({ productId: l.product.id, quantity: l.qty, unitPrice: l.product.price })));
    setBusy(false);
    if (error) return setError(`Your order wasn't sent. Try again, or order on WhatsApp. (Error ${error.code || "network"}: ${error.message})`);
    complete({ date: new Date().toISOString(), items: lines.map((l) => ({ size: l.size, qty: l.qty, price: l.product.price })), total: amount });
    setCheckout(false);
    setDone(true);
  }

  return (
    <section className="cart">
      <div className="title wide">
        <ShoppingCart size={44} />
        <div><h1>Your Cart</h1><p>Review your order before checkout</p></div>
      </div>

      <div className="cartMain">
        {done && lines.length === 0 && (
          <div className="glass empty" role="status">
            <CircleCheck size={46} />
            <h2>Order placed</h2>
            <p>Orex will contact your shop to confirm it. Pay by Cash on Delivery.</p>
          </div>
        )}
        {!done && lines.length === 0 && (
          <div className="glass empty">
            <h2>Your cart is empty</h2>
            <p>Add a size from the shop to start your order.</p>
            <Link href="/shop" className="btn">Go to Shop</Link>
          </div>
        )}
        {lines.length > 0 && (
          <div className="glass tableBox">
            <table>
              <thead><tr><th>Product</th><th>Quantity</th><th>Unit Price</th><th>Total</th><th>Action</th></tr></thead>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.size}>
                    <td className="prod"><img src={bottleFor(l.size)} alt="" />{l.size} ml</td>
                    <td data-label="Quantity"><Stepper label={`${l.size}ml`} value={l.qty} onChange={(n) => setItem(l.size, n)} /></td>
                    <td data-label="Unit Price">{rupees(l.product.price)}</td>
                    <td data-label="Total">{rupees(l.total)}</td>
                    <td className="act"><button className="trash" onClick={() => remove(l.size)} aria-label={`Remove ${l.size}ml`}><Trash2 size={18} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="glass historyBox">
          <History size={38} />
          <div><h3>Order History</h3><p>Orders placed from this device</p></div>
          <button className="btn ghost" onClick={() => setShowHistory(!showHistory)} aria-expanded={showHistory}>
            {showHistory ? "Hide History" : "View History"} <ArrowRight size={16} />
          </button>
          {showHistory && (
            <ul>
              {history.length === 0 && <li>No past orders on this device yet.</li>}
              {history.map((h) => (
                <li key={h.date}>
                  <span>{new Date(h.date).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}</span>
                  <span>{h.items.map((i) => `${i.qty} × ${i.size}ml`).join(", ")}</span>
                  <b>{rupees(h.total)}</b>
                  <button onClick={() => { h.items.forEach((i) => setItem(i.size, i.qty)); setDone(false); }}>Order again</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <aside>
        <div className="glass summary">
          <h2>Order Summary</h2>
          <p>Total Items: {items}</p>
          <p>Total Amount:</p>
          <strong key={amount}>{rupees(amount)}</strong>
          {!checkout || lines.length === 0 ? (
            <button className="btn" disabled={lines.length === 0 || loading} onClick={startCheckout}>
              <ShoppingCart size={17} /> Proceed to Checkout <ArrowRight size={17} />
            </button>
          ) : (
            <form onSubmit={place} noValidate>
              <label>Shop Name<input value={details.shop} onChange={(e) => setDetails({ shop: e.target.value })} /></label>
              <label>Contact Number<input type="tel" value={details.phone} onChange={(e) => setDetails({ phone: e.target.value })} /></label>
              <label>Address<input value={details.address} onChange={(e) => setDetails({ address: e.target.value })} /></label>
              <p>Payment: Cash on Delivery, Karachi only.</p>
              <button className="btn" disabled={busy || status !== "live"}>{busy ? "Placing order…" : "Place Order"}</button>
              {status === "offline" && <p className="err">Online ordering is unavailable right now. Please order on WhatsApp.</p>}
              {error && <p className="err" role="alert">{error}</p>}
            </form>
          )}
        </div>
        <div className="basket" aria-hidden="true">
          <img src="/bottle-30.webp" alt="" /><img src="/bottle-60.webp" alt="" /><img src="/bottle-30.webp" alt="" />
          <ShoppingCart size={170} strokeWidth={1} />
        </div>
      </aside>
    </section>
  );
}
