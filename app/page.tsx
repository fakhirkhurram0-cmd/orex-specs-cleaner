
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string;
  name: string;
  size_ml: number;
  price: number;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [shopName, setShopName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [productId, setProductId] = useState("");
  const [quantityType, setQuantityType] = useState("50");
  const [customQuantity, setCustomQuantity] = useState("50");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("id,name,size_ml,price")
        .eq("is_active", true)
        .order("size_ml");

      if (!error && data) {
        setProducts(data);
        if (data.length) setProductId(data[0].id);
      }
    }

    loadProducts();
  }, []);

  const quantity =
    quantityType === "custom"
      ? Number(customQuantity)
      : Number(quantityType);

  const selectedProduct = products.find(
    (p) => p.id === productId
  );

  const total = selectedProduct
    ? selectedProduct.price * quantity
    : 0;

  async function submitOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (quantity < 50 || !Number.isInteger(quantity)) {
      setMessage("Minimum order quantity is 50 pieces.");
      return;
    }

    if (!selectedProduct) {
      setMessage("Please select a product.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.from("orders").insert({
      shop_name: shopName.trim(),
      shop_address: address.trim(),
      phone_number: phone.trim(),
      product_id: selectedProduct.id,
      quantity,
      payment_method: "COD",
      order_status: "Pending",
    });

    setLoading(false);

    if (error) {
      setMessage("Order could not be submitted. Please try again or contact Orex on WhatsApp.");
      return;
    }

    setMessage("Your order request has been received. Orex will contact your shop to confirm it.");
    setShopName("");
    setAddress("");
    setPhone("");
    setQuantityType("50");
    setCustomQuantity("50");
  }

  return (
    <main>
      <nav className="navbar">
        <a href="#" className="brand">
          OREX <span>SPECS CLEANER</span>
        </a>
        <div className="navlinks">
          <a href="#products">Products</a>
          <a href="#wholesale">Wholesale</a>
          <a href="#order">Place Order</a>
          <a href="/admin/login" className="adminLink">Admin</a>
        </div>
      </nav>

      <section className="hero">
        <div className="heroCopy">
          <span className="eyebrow">PROFESSIONAL EYEWEAR CARE · KARACHI</span>
          <h1>
            Clear care.
            <span>Elevated.</span>
          </h1>
          <p>
            Give your optical business a professional eyewear
            cleaning solution. Discover Orex Specs Cleaner in
            two convenient sizes.
          </p>
          <div className="heroActions">
            <a href="#order" className="primaryBtn">
              Order for your shop ↗
            </a>
            <a href="#products" className="textBtn">
              Explore products
            </a>
          </div>
          <div className="heroNotes">
            <span>✦ Wholesale ordering</span>
            <span>✦ Karachi only</span>
            <span>✦ COD available</span>
          </div>
        </div>

        <div className="heroVisual">
          <div className="orbit orbitOne"></div>
          <div className="orbit orbitTwo"></div>
          <div className="glow"></div>
          <img
            src="/orex-products.webp"
            alt="Actual Orex Specs Cleaner 30ml and 60ml bottles"
            className="heroBottles"
          />
          <div className="floatingTag">OREX · EYEWEAR CARE</div>
        </div>
      </section>

      <div className="ticker">
        <div>
          MADE FOR OPTICAL SHOPS　✦　SIMPLE WHOLESALE ORDERING　✦　
          KARACHI, PAKISTAN　✦　OREX SPECS CLEANER　✦　
        </div>
      </div>

      <section className="products section" id="products">
        <div className="sectionHeading">
          <div>
            <span className="eyebrow">THE COLLECTION</span>
            <h2>Choose your <span>size.</span></h2>
          </div>
          <p>Two convenient sizes for your optical shop's everyday eyewear-care offering.</p>
        </div>

        <div className="productGrid">
          <article className="productCard">
            <div className="productImage">
              <span className="sizeBadge">30 ML</span>
              <img src="/orex-30ml.webp" alt="Orex Specs Cleaner 30ml" />
            </div>
            <div className="productInfo">
              <div>
                <span className="productLabel">COMPACT SIZE</span>
                <h3>Orex Specs Cleaner</h3>
                <p>30ml · Transparent bottle · White spray</p>
              </div>
              <strong>Rs. 60</strong>
            </div>
            <a href="#order" className="cardBtn">Order 30ml ↗</a>
          </article>

          <article className="productCard featured">
            <div className="productImage">
              <span className="sizeBadge">60 ML</span>
              <img src="/orex-60ml.webp" alt="Orex Specs Cleaner 60ml" />
            </div>
            <div className="productInfo">
              <div>
                <span className="productLabel">LARGER SIZE</span>
                <h3>Orex Specs Cleaner</h3>
                <p>60ml · Transparent bottle · White spray</p>
              </div>
              <strong>Rs. 70</strong>
            </div>
            <a href="#order" className="cardBtn">Order 60ml ↗</a>
          </article>
        </div>
        <p className="contactNote">Note: Not Suitable for Contact Lens.</p>
      </section>

      <section className="wholesale section" id="wholesale">
        <div className="wholesaleCopy">
          <span className="eyebrow">BUILT FOR OPTICAL BUSINESSES</span>
          <h2>Your shop.<br /><span>Your brand experience.</span></h2>
          <p>
            Stock Orex Specs Cleaner for your customers.
            Offer it as a complimentary customer gift or
            as an additional retail product.
          </p>
          <a href="#order" className="primaryBtn">Start a wholesale order ↗</a>
        </div>
        <div className="featurePanel">
          <div><b>01</b><span>Wholesale supply for optical shops</span></div>
          <div><b>02</b><span>Convenient 30ml and 60ml sizes</span></div>
          <div><b>03</b><span>Custom branding enquiries</span></div>
          <div><b>04</b><span>Cash on Delivery in Karachi</span></div>
        </div>
      </section>

      <section className="orderSection section" id="order">
        <div className="sectionHeading">
          <div>
            <span className="eyebrow">WHOLESALE ORDER</span>
            <h2>Let's get your <span>shop stocked.</span></h2>
          </div>
          <p>Complete the details below. Our team will contact you to confirm your order.</p>
        </div>

        <div className="orderLayout">
          <div className="orderIntro">
            <span>OREX / 01</span>
            <h3>Made simple for your business.</h3>
            <p>Choose a size, select your quantity and enter your optical shop details.</p>
            <div className="orderDecoration">O.</div>
          </div>

          <form className="orderForm" onSubmit={submitOrder}>
            <label>
              Shop Name
              <input required value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="Enter optical shop name" />
            </label>

            <label>
              Shop Address
              <textarea required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Enter your Karachi shop address" />
            </label>

            <label>
              Phone Number
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03XX XXXXXXX" />
            </label>

            <label>
              Select Product
              <select value={productId} onChange={(e) => setProductId(e.target.value)} required>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.size_ml}ml — Rs. {p.price}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Quantity
              <select value={quantityType} onChange={(e) => setQuantityType(e.target.value)}>
                <option value="50">50 Pieces</option>
                <option value="100">100 Pieces</option>
                <option value="custom">Custom Quantity</option>
              </select>
            </label>

            {quantityType === "custom" && (
              <label>
                Custom Quantity (Minimum 50)
                <input
                  type="number"
                  min="50"
                  step="1"
                  value={customQuantity}
                  onChange={(e) => setCustomQuantity(e.target.value)}
                  required
                />
              </label>
            )}

            <div className="orderTotal">
              <span>Estimated product total</span>
              <strong>Rs. {total.toLocaleString("en-PK")}</strong>
              <small>Final order will be confirmed by Orex. Payment: Cash on Delivery.</small>
            </div>

            <button className="submitBtn" disabled={loading || products.length === 0}>
              {loading ? "Submitting..." : "Submit Wholesale Order ↗"}
            </button>

            {message && <p className="formMessage">{message}</p>}
          </form>
        </div>
      </section>

      <footer className="footer">
        <div className="footerBrand">
          OREX <span>SPECS CLEANER</span>
        </div>
        <p>Professional eyewear cleaning solutions · Karachi, Pakistan</p>
        <a href="https://wa.me/923361239985">WhatsApp: 03361239985</a>
        <div className="footerBottom">
          © 2026 Orex Specs Cleaner
          <span>Note: Not Suitable for Contact Lens.</span>
        </div>
      </footer>
    </main>
  );
}
