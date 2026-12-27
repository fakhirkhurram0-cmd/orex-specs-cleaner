"use client";

import Link from "next/link";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { bottleFor, rupees, useProducts } from "@/components/site/data";
import { useContent } from "@/components/site/store";

export default function HomePage() {
  const c = useContent();
  const { products } = useProducts();

  return (
    <>
      <section className="hero">
        <div className="heroText">
          <h1 className="wordmark"><img src="/logo.webp" alt="Orex" /><span>Specs Cleaner</span></h1>
          <h2>{c.title}<b>{c.highlight}</b></h2>
          <p>{c.intro}</p>
          <ul>
            {c.points.filter(Boolean).map((p) => <li key={p}><i><Check size={13} strokeWidth={4} /></i>{p}</li>)}
          </ul>
          {c.notice && <p className="notice">{c.notice}</p>}
          <a href="#more" className="btn ghost">Learn More <ArrowRight size={16} /></a>
        </div>

        <div className="art">
          <img src="/splash.webp" alt="" className="splash" />
          <span className="magnifier" aria-hidden="true" />
          <span className="podium p2" aria-hidden="true" />
          <span className="podium p1" aria-hidden="true" />
          <img src="/bottle-30.webp" alt="Orex Specs Cleaner 30ml" className="bottle b30" />
          <img src="/bottle-60.webp" alt="Orex Specs Cleaner 60ml" className="bottle b60" />
        </div>
        <a href="#more" className="down" aria-label="Scroll down"><ChevronDown size={26} /></a>
      </section>

      <section id="more" className="more">
        <h2>Order for your optical shop</h2>
        <p>Wholesale only, from 50 pieces per size. Cash on Delivery in Karachi.</p>
        <div className="sizes">
          {products.map((p) => (
            <Link key={p.size_ml} href="/shop" className="glass size">
              <img src={bottleFor(p.size_ml)} alt="" />
              <div><h3>{p.size_ml} ml</h3><strong>{rupees(p.price)}</strong><span>Shop now <ArrowRight size={15} /></span></div>
            </Link>
          ))}
        </div>
        <ol className="flow">
          <li className="glass"><b>Choose</b>Pick your size and quantity in the Shop.</li>
          <li className="glass"><b>Checkout</b>Add your shop name, number and address.</li>
          <li className="glass"><b>Receive</b>Orex confirms your order. Pay when it arrives.</li>
        </ol>
        <p className="warn">Not suitable for contact lenses.</p>
      </section>
    </>
  );
}
