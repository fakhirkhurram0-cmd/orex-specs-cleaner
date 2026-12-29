"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Boxes, ChartColumn, ClipboardList, LayoutDashboard, LogOut, Package,
  History, PencilLine, Settings, ShieldCheck, ShoppingCart, Users
} from "lucide-react";
import SalesChart from "@/components/site/SalesChart";
import { bottleFor, rupees } from "@/components/site/data";
import { Content, DEFAULT_CONTENT } from "@/components/site/store";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";

type Order = {
  id: string; user_id: string | null; shop_name: string; phone: string; address: string; size_ml: number; quantity: number; total_amount: number; status: string; created_at: string;
};
type Customer = { id: string; email: string; full_name: string; shop_name: string; phone: string; address: string; created_at: string };
type Login = { id: number; user_id: string; created_at: string };
type Enquiry = { id: string; shop_name: string; phone: string; enquiry_type: string; created_at: string };

const VIEWS = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "products", label: "Manage Products", Icon: Package },
  { id: "orders", label: "View Orders", Icon: ClipboardList },
  { id: "customers", label: "Customers", Icon: Users },
  { id: "logins", label: "Logins", Icon: History },
  { id: "stock", label: "Manage Stock", Icon: Boxes },
  { id: "content", label: "Update Content", Icon: PencilLine },
  { id: "settings", label: "Settings", Icon: Settings }
];
const STATUS: Record<string, string> = {
  pending: "Pending", confirmed: "Confirmed", processing: "Processing",
  ready: "Ready", delivered: "Delivered", cancelled: "Cancelled"
};
const PERIODS = { week: "This Week", last: "Last Week", month: "Last 30 Days" };

function salesSeries(orders: Order[], period: string) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  if (period === "month") start.setDate(start.getDate() - 29);
  else start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - (period === "last" ? 7 : 0));
  return Array.from({ length: period === "month" ? 30 : 7 }, (_, i) => {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    const value = orders
      .filter((o) => o.status !== "cancelled" && new Date(o.created_at).toDateString() === day.toDateString())
      .reduce((s, o) => s + Number(o.total_amount), 0);
    return { label: day.toLocaleDateString("en-PK", period === "month" ? { day: "numeric", month: "short" } : { weekday: "short" }), value };
  });
}

export default function AdminPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [view, setView] = useState("dashboard");
  const [period, setPeriod] = useState("week");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [logins, setLogins] = useState<Login[]>([]);
  const [content, setContent] = useState<Content>(DEFAULT_CONTENT);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [search, setSearch] = useState("");
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return router.replace("/admin/login");
    const { data: isAdmin } = await supabase.rpc("is_orex_admin");
    if (isAdmin !== true) { await supabase.auth.signOut(); return router.replace("/admin/login"); }
    const [p, o, e, c, u, l] = await Promise.all([
      supabase.from("products").select("*").order("size_ml"),
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("business_enquiries").select("*").order("created_at", { ascending: false }),
      supabase.from("site_content").select("value").eq("key", "public_site").maybeSingle(),
      supabase.from("orex_customers").select("*").order("created_at", { ascending: false }),
      supabase.from("orex_logins").select("*").order("created_at", { ascending: false }).limit(200)
    ]);
    setCustomers((u.data ?? []) as Customer[]);
    setLogins((l.data ?? []) as Login[]);
    if (p.error || o.error || u.error || l.error) setNote("Some data couldn't be loaded. Refresh the page to try again.");
    const list = (p.data ?? []) as Product[];
    setProducts(list);
    setOrders((o.data ?? []).map((row) => {
      const product = list.find((x) => x.id === row.product_id);
      const quantity = Number(row.quantity);
      return {
        id: row.id,
        user_id: row.user_id ?? null,
        shop_name: row.shop_name ?? "",
        phone: row.phone_number ?? "",
        address: row.shop_address ?? "",
        size_ml: product?.size_ml ?? 0,
        quantity,
        total_amount: Number(row.total_amount ?? quantity * Number(row.unit_price ?? product?.price ?? 0)),
        status: String(row.order_status ?? "Pending").toLowerCase(),
        created_at: row.created_at
      };
    }));
    setEnquiries((e.data ?? []) as Enquiry[]);
    if (c.data?.value) setContent({ ...DEFAULT_CONTENT, ...(c.data.value as Partial<Content>) });
    setEmail(auth.user.email ?? "");
    setReady(true);
  }, [router]);

  useEffect(() => { void load(); }, [load]);

  async function update(table: "orders" | "products", id: string, values: object, done: string) {
    const { error } = await supabase.from(table).update(values).eq("id", id);
    setNote(error ? `Not saved: ${error.message}` : done);
    await load();
  }
  async function saveContent(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("site_content").upsert({ key: "public_site", value: content, updated_at: new Date().toISOString() });
    setNote(error ? `Not saved: ${error.message}` : "Website text saved.");
  }
  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    setNote(error ? `Password not changed: ${error.message}` : "Password changed.");
    if (!error) setPassword("");
  }
  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }
  function exportOrders() {
    const cell = (v: unknown) => {
      let s = String(v ?? "");
      if (/^[=+\-@]/.test(s)) s = `'${s}`; // stops spreadsheets running customer text as a formula
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = [["Shop", "Phone", "Address", "Product", "Quantity", "Total", "Status", "Date"],
      ...orders.map((o) => [o.shop_name, o.phone, o.address, `${o.size_ml} ml`, o.quantity, o.total_amount, STATUS[o.status], o.created_at])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = "orex-orders.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  if (!ready) return <p className="loading">Loading dashboard…</p>;

  const hasStock = products.some((p) => p.stock !== undefined);
  const stats = [
    { label: "Total Orders", value: orders.length, Icon: ShoppingCart },
    { label: "Total Customers", value: customers.length, Icon: Users },
    { label: "Total Sales", value: rupees(orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + Number(o.total_amount), 0)), Icon: ChartColumn },
    { label: "In Stock", value: hasStock ? `${products.reduce((s, p) => s + (p.stock ?? 0), 0)} Pcs` : "Not set", Icon: Package }
  ];
  const found = orders.filter((o) => `${o.shop_name} ${o.phone} ${STATUS[o.status]}`.toLowerCase().includes(search.toLowerCase()));
  const who = (id: string | null) => customers.find((x) => x.id === id);
  const when = (d: string) => new Date(d).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" });
  const pill = (s: string) => <span className={`status ${s}`}>{STATUS[s] ?? s}</span>;

  return (
    <section className="admin">
      <aside className="glass side">
        {VIEWS.map(({ id, label, Icon }) => (
          <button key={id} aria-current={view === id ? "page" : undefined} onClick={() => { setView(id); setNote(""); }}><Icon size={19} />{label}</button>
        ))}
        <button onClick={logout}><LogOut size={19} />Logout</button>
      </aside>

      <div className="adminMain">
        <div className="title">
          <ShieldCheck size={44} />
          <div><h1>Admin Dashboard</h1><p>Manage your website easily</p></div>
        </div>
        {note && <p className="glass note" role="status">{note}</p>}

        {view === "dashboard" && (
          <>
            <div className="stats">
              {stats.map(({ label, value, Icon }) => (
                <div className="glass" key={label}><Icon size={32} /><div><small>{label}</small><b>{value}</b></div></div>
              ))}
            </div>
            <div className="dash">
              <div className="glass panel">
                <header><h2>Sales Overview</h2>
                  <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Period">
                    {Object.entries(PERIODS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </header>
                <SalesChart data={salesSeries(orders, period)} />
              </div>
              <div className="glass panel">
                <header><h2>Recent Orders</h2></header>
                <div className="scroll">
                  <table>
                    <thead><tr><th>#</th><th>Shop Name</th><th>Amount</th><th>Status</th></tr></thead>
                    <tbody>
                      {orders.slice(0, 5).map((o, i) => (
                        <tr key={o.id}><td>{String(orders.length - i).padStart(3, "0")}</td><td>{o.shop_name}</td><td>{rupees(o.total_amount)}</td><td>{pill(o.status)}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {orders.length === 0 && <p>New orders will appear here.</p>}
              </div>
            </div>
          </>
        )}

        {view === "orders" && (
          <div className="glass panel">
            <header><h2>All Orders</h2>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search shop, phone or status" aria-label="Search orders" />
              <button className="btn small" onClick={exportOrders}>Export CSV</button>
            </header>
            <div className="scroll">
              <table>
                <thead><tr><th>Shop</th><th>Product</th><th>Qty</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead>
                <tbody>
                  {found.map((o) => (
                    <tr key={o.id}>
                      <td><b>{o.shop_name}</b><small>{o.phone}<br />{o.address}{who(o.user_id) && <><br />Account: {who(o.user_id)!.email}</>}</small></td>
                      <td>{o.size_ml} ml</td><td>{o.quantity}</td><td>{rupees(o.total_amount)}</td>
                      <td>{new Date(o.created_at).toLocaleDateString("en-PK")}</td>
                      <td><select value={o.status} aria-label={`Status for ${o.shop_name}`} onChange={(e) => update("orders", o.id, { order_status: STATUS[e.target.value] }, "Order status updated.")}>
                        {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {found.length === 0 && <p>No orders found.</p>}
            {enquiries.length > 0 && (
              <>
                <header><h2>Earlier Enquiries</h2></header>
                <ul>{enquiries.map((e) => <li key={e.id}>{e.shop_name}, {e.phone}, {e.enquiry_type.replace("_", " ")}</li>)}</ul>
              </>
            )}
          </div>
        )}

        {view === "customers" && (
          <div className="glass panel">
            <header><h2>Customer Accounts</h2></header>
            <div className="scroll">
              <table>
                <thead><tr><th>Shop</th><th>Name and contact</th><th>Joined</th><th>Orders</th><th>Total</th><th>Last login</th></tr></thead>
                <tbody>
                  {customers.map((c) => {
                    const mine = orders.filter((o) => o.user_id === c.id);
                    const last = logins.find((l) => l.user_id === c.id);
                    return (
                      <tr key={c.id}>
                        <td><b>{c.shop_name || "Not given"}</b><small>{c.address}</small></td>
                        <td>{c.full_name}<small>{c.phone}<br />{c.email}</small></td>
                        <td>{when(c.created_at)}</td>
                        <td>{mine.length}</td>
                        <td>{rupees(mine.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total_amount, 0))}</td>
                        <td>{last ? when(last.created_at) : "Not yet"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {customers.length === 0 && <p>New accounts will appear here.</p>}
          </div>
        )}

        {view === "logins" && (
          <div className="glass panel">
            <header><h2>Recent Logins</h2></header>
            <div className="scroll">
              <table>
                <thead><tr><th>Date and time</th><th>Shop</th><th>Email</th></tr></thead>
                <tbody>
                  {logins.map((l) => (
                    <tr key={l.id}><td>{when(l.created_at)}</td><td>{who(l.user_id)?.shop_name}</td><td>{who(l.user_id)?.email}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            {logins.length === 0 && <p>Logins will appear here.</p>}
          </div>
        )}

        {(view === "products" || view === "stock") && (
          <div className="glass panel">
            <header><h2>{view === "products" ? "Products and Prices" : "Stock"}</h2></header>
            {view === "stock" && !hasStock && <p>To use stock, your products table needs a stock column.</p>}
            {products.map((p) => (
              <div className="row" key={p.id}>
                <img src={p.image_url || bottleFor(p.size_ml)} alt="" />
                <span><b>{p.name}</b><small>{p.size_ml} ml</small></span>
                {view === "products" ? (
                  <>
                    <label>Price (Rs.)<input type="number" min="1" key={p.price} defaultValue={p.price} onBlur={(e) => { const v = Number(e.target.value); if (v > 0 && v !== Number(p.price)) void update("products", p.id, { price: v }, "Price updated."); }} /></label>
                    <button className="btn small ghost" onClick={() => update("products", p.id, { is_active: !p.is_active }, "Visibility updated.")}>{p.is_active ? "Visible" : "Hidden"}</button>
                  </>
                ) : hasStock && (
                  <label>Pieces in stock<input type="number" min="0" step="1" key={p.stock} defaultValue={p.stock} onBlur={(e) => { const v = Number(e.target.value); if (e.target.value !== "" && Number.isInteger(v) && v >= 0 && v !== p.stock) void update("products", p.id, { stock: v }, "Stock updated."); }} /></label>
                )}
              </div>
            ))}
            <p>Changes save when you leave a box.</p>
          </div>
        )}

        {view === "content" && (
          <form className="glass panel fields" onSubmit={saveContent}>
            <header><h2>Website Text</h2></header>
            <label>Heading<input value={content.title} onChange={(e) => setContent({ ...content, title: e.target.value })} /></label>
            <label>Blue heading<input value={content.highlight} onChange={(e) => setContent({ ...content, highlight: e.target.value })} /></label>
            <label>Introduction<textarea value={content.intro} onChange={(e) => setContent({ ...content, intro: e.target.value })} /></label>
            <label>Tick points, one per line<textarea value={content.points.join("\n")} onChange={(e) => setContent({ ...content, points: e.target.value.split("\n") })} /></label>
            <label>Offer or announcement (optional)<input value={content.notice} onChange={(e) => setContent({ ...content, notice: e.target.value })} /></label>
            <label>WhatsApp number<input value={content.whatsapp} onChange={(e) => setContent({ ...content, whatsapp: e.target.value })} /></label>
            <button className="btn">Save text</button>
          </form>
        )}

        {view === "settings" && (
          <form className="glass panel fields" onSubmit={savePassword}>
            <header><h2>Account</h2></header>
            <p>Signed in as {email}</p>
            <label>New password<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button className="btn">Change password</button>
          </form>
        )}
      </div>
    </section>
  );
}
