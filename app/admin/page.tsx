
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";

import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Megaphone,
  LogOut,
  RefreshCw
} from "lucide-react";

type Order = {
  id: string;
  shop_name: string;
  phone: string;
  address: string;
  product_name: string;
  quantity: number;
  total_amount: number;
  status: string;
  created_at: string;
};

export default function AdminPage() {
  const router = useRouter();

  const [ready, setReady] = useState(false);

  const [tab, setTab] = useState<
    "overview" | "products" | "orders" | "campaigns"
  >("overview");

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const [campaignTitle, setCampaignTitle] = useState("");
  const [campaignText, setCampaignText] = useState("");
  const [note, setNote] = useState("");

  async function load() {
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      router.replace("/admin/login");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userData.user.id)
      .single();

    if (profile?.role !== "admin") {
      await supabase.auth.signOut();
      router.replace("/admin/login");
      return;
    }

    const [p, o] = await Promise.all([
      supabase.from("products").select("*").order("size_ml"),
      supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
    ]);

    setProducts(p.data ?? []);
    setOrders(o.data ?? []);
    setReady(true);
  }

  useEffect(() => {
    load();
  }, []);

  async function savePrice(p: Product, price: number) {
    const { error } = await supabase
      .from("products")
      .update({ price })
      .eq("id", p.id);

    setNote(
      error
        ? "Could not update product."
        : "Product price updated."
    );

    await load();
  }

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id);

    setNote(
      error
        ? "Could not update order."
        : "Order status updated."
    );

    await load();
  }

  async function addCampaign(e: React.FormEvent) {
    e.preventDefault();

    const now = new Date();
    const end = new Date(
      now.getTime() + 30 * 86400000
    );

    const { error } = await supabase
      .from("campaigns")
      .insert({
        title: campaignTitle,
        description: campaignText,
        starts_at: now.toISOString(),
        ends_at: end.toISOString(),
        active: true
      });

    setNote(
      error
        ? "Campaign could not be created."
        : "Campaign created."
    );

    setCampaignTitle("");
    setCampaignText("");
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  if (!ready) {
    return (
      <div className="admin-loading">
        Loading Orex Control Centre...
      </div>
    );
  }

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="wordmark" href="/">
          OREX<span> ADMIN</span>
        </a>

        <div className="admin-nav-label">
          WORKSPACE
        </div>

        <button
          className={tab === "overview" ? "admin-nav active" : "admin-nav"}
          onClick={() => setTab("overview")}
        >
          <LayoutDashboard /> Overview
        </button>

        <button
          className={tab === "products" ? "admin-nav active" : "admin-nav"}
          onClick={() => setTab("products")}
        >
          <Package /> Products
        </button>

        <button
          className={tab === "orders" ? "admin-nav active" : "admin-nav"}
          onClick={() => setTab("orders")}
        >
          <ShoppingBag /> Orders
        </button>

        <button
          className={tab === "campaigns" ? "admin-nav active" : "admin-nav"}
          onClick={() => setTab("campaigns")}
        >
          <Megaphone /> Campaigns
        </button>

        <button className="admin-nav logout" onClick={logout}>
          <LogOut /> Sign out
        </button>
      </aside>

      <section className="admin-main">
        <header className="admin-top">
          <div>
            <div className="eyebrow">
              OREX SPECS CLEANER / ADMIN
            </div>
            <h1>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </h1>
          </div>

          <button className="refresh-btn" onClick={load}>
            <RefreshCw size={16} /> Refresh
          </button>
        </header>

        {note && <p className="admin-note">{note}</p>}

        {tab === "overview" && (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <span>Total orders</span>
                <b>{orders.length}</b>
              </div>

              <div className="stat-card">
                <span>New orders</span>
                <b>
                  {orders.filter(o => o.status === "new").length}
                </b>
              </div>

              <div className="stat-card">
                <span>Products</span>
                <b>{products.length}</b>
              </div>

              <div className="stat-card">
                <span>Order value</span>
                <b>
                  Rs. {orders.reduce(
                    (s, o) => s + Number(o.total_amount),
                    0
                  ).toLocaleString("en-PK")}
                </b>
              </div>
            </div>

            <div className="admin-panel">
              <h2>Recent orders</h2>
              <OrdersTable
                orders={orders.slice(0, 6)}
                updateStatus={updateStatus}
              />
            </div>
          </>
        )}

        {tab === "products" && (
          <div className="admin-panel">
            <h2>Manage product prices</h2>
            <p className="muted">
              Edit the selling price shown on the public website.
            </p>

            {products.map(p => (
              <div className="product-edit" key={p.id}>
                <div>
                  <b>{p.name}</b>
                  <small>
                    {p.size_ml}ml · Current Rs. {p.price}
                  </small>
                </div>

                <input
                  aria-label={`${p.name} price`}
                  type="number"
                  min="1"
                  defaultValue={p.price}
                  onBlur={e => {
                    const v = Number(e.target.value);
                    if (v > 0 && v !== p.price) {
                      savePrice(p, v);
                    }
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {tab === "orders" && (
          <div className="admin-panel">
            <h2>All wholesale orders</h2>
            <OrdersTable
              orders={orders}
              updateStatus={updateStatus}
            />
          </div>
        )}

        {tab === "campaigns" && (
          <div className="admin-panel">
            <h2>Create campaign</h2>
            <p className="muted">
              Campaign publishing and homepage display can be
              expanded in the next admin build.
            </p>

            <form className="campaign-form" onSubmit={addCampaign}>
              <label>
                Campaign title
                <input
                  value={campaignTitle}
                  onChange={e => setCampaignTitle(e.target.value)}
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  value={campaignText}
                  onChange={e => setCampaignText(e.target.value)}
                  required
                />
              </label>

              <button className="primary-btn">
                Create 30-day campaign
              </button>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}

function OrdersTable({
  orders,
  updateStatus
}: {
  orders: Order[];
  updateStatus: (id: string, status: string) => void;
}) {
  if (!orders.length) {
    return <p className="muted">No orders received yet.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Shop / Contact</th>
            <th>Product</th>
            <th>Qty</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {orders.map(o => (
            <tr key={o.id}>
              <td>
                <b>{o.shop_name}</b>
                <small>
                  {o.phone}
                  <br />
                  {o.address}
                </small>
              </td>

              <td>{o.product_name}</td>
              <td>{o.quantity}</td>
              <td>Rs. {o.total_amount}</td>

              <td>
                <select
                  value={o.status}
                  onChange={e => updateStatus(o.id, e.target.value)}
                >
                  <option value="new">New</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="ready">Ready</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
