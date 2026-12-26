
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Scene3D from "@/components/Scene3D";
import OrderForm from "@/components/OrderForm";
import {
  ArrowRight,
  ShieldCheck,
  Store,
  PackageCheck
} from "lucide-react";

export const revalidate = 0;

export default async function Home() {
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("size_ml");

  const products = data ?? [];

  return (
    <main>
      <nav className="nav container">
        <a href="#" className="wordmark">
          OREX<span> SPECS CLEANER</span>
        </a>

        <div className="nav-links">
          <a href="#products">Products</a>
          <a href="#wholesale">Wholesale</a>
          <a href="#order">Place order</a>
          <Link href="/admin/login" className="admin-link">
            Admin
          </Link>
        </div>
      </nav>

      <section className="hero container">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            WHOLESALE FOR OPTICAL SHOPS · KARACHI
          </div>

          <h1>
            Clear care.
            <br />
            <em>Elevated.</em>
          </h1>

          <p className="hero-text">
            Professional eyewear cleaning solutions for optical businesses.
            Discover Orex Specs Cleaner in two convenient sizes.
          </p>

          <div className="hero-actions">
            <a className="primary-btn" href="#order">
              Order for your shop <ArrowRight size={17} />
            </a>
            <a className="text-link" href="#products">
              Explore products
            </a>
          </div>

          <div className="hero-proof">
            <span><ShieldCheck size={16} /> Wholesale ordering</span>
            <span><Store size={16} /> Karachi only</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="orb orb-one" />
          <div className="orb orb-two" />
          <Scene3D />
          <div className="visual-caption">OREX / EYEWEAR CARE</div>
        </div>
      </section>

      <section className="ticker">
        <div>
          MADE FOR OPTICAL SHOPS <b>✳</b>
          SIMPLE WHOLESALE ORDERING <b>✳</b>
          KARACHI, PAKISTAN <b>✳</b>
          MADE FOR OPTICAL SHOPS <b>✳</b>
        </div>
      </section>

      <section className="section container" id="products">
        <div className="section-heading">
          <div>
            <div className="eyebrow">THE COLLECTION</div>
            <h2>Choose your <em>size.</em></h2>
          </div>
          <p>
            Two convenient sizes for your optical shop's everyday
            eyewear-care offering.
          </p>
        </div>

        <div className="product-grid">
          {products.map((p) => (
            <article className="product-card" key={p.id}>
              <div className="product-art">
                <div className="product-glow" />
                <div className="mini-bottle">
                  <div className="sprayer" />
                  <div className="bottle-label">
                    <b>Orex</b>
                    <span>Specs Cleaner</span>
                    <small>CARE FOR OPTICAL LENS</small>
                  </div>
                </div>
                <span className="size-pill">{p.size_ml} ML</span>
              </div>

              <div className="product-info">
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.description}</p>
                </div>
                <strong>Rs. {p.price}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="business-band" id="wholesale">
        <div className="container band-inner">
          <div>
            <div className="eyebrow light">
              BUILT FOR THE OPTICAL TRADE
            </div>
            <h2>
              Your shop.
              <br />
              <em>Our solution.</em>
            </h2>
            <p>
              Order in wholesale quantities with a simple process
              designed for optical shops in Karachi.
            </p>
          </div>

          <div className="band-points">
            <div>
              <PackageCheck />
              <span>
                <b>50 pcs minimum</b>
                <small>Choose 50, 100 or custom quantity.</small>
              </span>
            </div>

            <div>
              <ShieldCheck />
              <span>
                <b>Cash on Delivery</b>
                <small>Pay when your order arrives.</small>
              </span>
            </div>

            <div>
              <Store />
              <span>
                <b>Optical shops only</b>
                <small>Orders are currently accepted in Karachi.</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section container order-section" id="order">
        <div className="section-heading">
          <div>
            <div className="eyebrow">WHOLESALE ORDER</div>
            <h2>
              Let's get your <em>shop stocked.</em>
            </h2>
          </div>

          <p>
            Complete the details below. Our team will contact you
            to confirm your order.
          </p>
        </div>

        <div className="order-layout">
          <div className="order-aside">
            <div className="order-number">01 / 02</div>
            <h3>
              Made simple
              <br />
              for your business.
            </h3>
            <p>
              Choose a size, select your quantity and enter your
              optical shop details.
            </p>
            <div className="aside-line" />
          </div>

          <div className="form-card">
            {products.length ? (
              <OrderForm products={products} />
            ) : (
              <p>
                Products are being prepared. Please contact Orex on WhatsApp.
              </p>
            )}
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer-inner">
          <a className="wordmark footer-mark" href="#">
            OREX<span> SPECS CLEANER</span>
          </a>

          <p>
            Professional eyewear cleaning solutions · Karachi, Pakistan
          </p>

          <a
            href="https://wa.me/923361239985"
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp: 03361239985
          </a>
        </div>

        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Orex Specs Cleaner</span>
          <span>Not suitable for contact lenses.</span>
        </div>
      </footer>
    </main>
  );
}
