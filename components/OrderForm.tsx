
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";

export default function OrderForm({
  products
}: {
  products: Product[];
}) {
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [quantityMode, setQuantityMode] =
    useState<"50" | "100" | "custom">("50");

  const [customQty, setCustomQty] = useState("50");
  const [shopName, setShopName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const product = products.find((p) => p.id === productId);

  const quantity =
    quantityMode === "custom"
      ? Number(customQty)
      : Number(quantityMode);

  const validQuantity =
    Number.isInteger(quantity) && quantity >= 50;

  const total = useMemo(
    () => product ? product.price * quantity : 0,
    [product, quantity]
  );

  useEffect(() => {
    if (!productId && products[0]) {
      setProductId(products[0].id);
    }
  }, [products, productId]);

  async function submitOrder(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (
      !product ||
      !shopName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !validQuantity
    ) {
      setMessage(
        "Please complete all fields. Minimum order quantity is 50 pcs."
      );
      return;
    }

    setBusy(true);

    const { error } = await supabase.from("orders").insert({
      shop_name: shopName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      product_id: product.id,
      product_name: product.name,
      size_ml: product.size_ml,
      unit_price: product.price,
      quantity,
      total_amount: total,
      payment_method: "COD",
      status: "new"
    });

    setBusy(false);

    if (error) {
      setMessage(
        "Order could not be submitted. Please try again or contact Orex on WhatsApp."
      );
    } else {
      setMessage(
        "Your order request has been received. Orex will contact you to confirm it."
      );

      setShopName("");
      setPhone("");
      setAddress("");
      setQuantityMode("50");
      setCustomQty("50");
    }
  }

  return (
    <form className="order-form" onSubmit={submitOrder}>
      <label>
        Product
        <select
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          required
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — Rs. {p.price}
            </option>
          ))}
        </select>
      </label>

      <div className="field-label">Order quantity</div>

      <div className="quantity-options">
        {(["50", "100", "custom"] as const).map((v) => (
          <button
            type="button"
            key={v}
            className={quantityMode === v ? "qty active" : "qty"}
            onClick={() => setQuantityMode(v)}
          >
            {v === "custom" ? "Custom quantity" : `${v} pcs`}
          </button>
        ))}
      </div>

      {quantityMode === "custom" && (
        <label>
          Custom quantity (minimum 50 pcs)
          <input
            type="number"
            min="50"
            step="1"
            value={customQty}
            onChange={(e) => setCustomQty(e.target.value)}
            required
          />
        </label>
      )}

      {!validQuantity && (
        <p className="error">
          Custom quantity must be a whole number of at least 50 pcs.
        </p>
      )}

      <label>
        Optical shop name
        <input
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
          placeholder="Your shop name"
          required
        />
      </label>

      <label>
        Phone number
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="03XXXXXXXXX"
          inputMode="tel"
          required
        />
      </label>

      <label>
        Shop address in Karachi
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Complete shop address"
          required
        />
      </label>

      <div className="total-row">
        <span>Estimated order total</span>
        <strong>
          Rs. {validQuantity ? total.toLocaleString("en-PK") : "—"}
        </strong>
      </div>

      <div className="cod-note">
        Payment method: <strong>Cash on Delivery (COD) only</strong>
      </div>

      <button
        className="primary-btn full"
        disabled={busy || !validQuantity || !product}
      >
        {busy ? "Submitting..." : "Place wholesale order"}
      </button>

      {message && (
        <p className={message.startsWith("Your order") ? "success" : "error"}>
          {message}
        </p>
      )}
    </form>
  );
}
