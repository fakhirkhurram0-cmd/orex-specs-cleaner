"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";
import {
  Activity, Bell, Box, CalendarDays, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, Command, Download, Eye, FileText, LayoutDashboard, LogOut,
  Mail, Menu, MessageCircle, Package, Plus, RefreshCw, Search, Settings,
  ShoppingBag, SlidersHorizontal, Sparkles, Users, X, Megaphone, Building2
} from "lucide-react";

type Order = {
  id: string; shop_name: string; phone: string; address: string;
  product_name: string; size_ml: number; quantity: number;
  total_amount: number; status: string; created_at: string;
};
type Enquiry = {
  id: string; shop_name: string; contact_name: string | null; phone: string;
  enquiry_type: string; status: string; created_at: string;
};
type Tab = "overview" | "orders" | "products" | "campaigns" | "enquiries";

const money = (n: number) => `Rs. ${Math.round(n).toLocaleString("en-PK")}`;
const statusClass = (s: string) => `status status-${s.toLowerCase()}`;

export default function AdminPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [search, setSearch] = useState("");
  const [note, setNote] = useState("");
  const [campaignTitle, setCampaignTitle] = useState("");
  const [campaignText, setCampaignText] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) { router.replace("/admin/login"); return; }
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", userData.user.id).single();
    if (profile?.role !== "admin") { await supabase.auth.signOut(); router.replace("/admin/login"); return; }

    const [p, o, e] = await Promise.all([
      supabase.from("products").select("*").order("size_ml"),
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("business_enquiries").select("*").order("created_at", { ascending: false })
    ]);
    setProducts((p.data ?? []) as Product[]);
    setOrders((o.data ?? []) as Order[]);
    setEnquiries((e.data ?? []) as Enquiry[]);
    setReady(true);
  }, [router]);

  useEffect(() => { void load(); }, [load]);

  const totals = useMemo(() => {
    const now = new Date();
    const monthOrders = orders.filter(o => {
      const d = new Date(o.created_at);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    return {
      revenue: monthOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0),
      orders: monthOrders.length,
      shops: new Set(monthOrders.map(o => o.shop_name.trim().toLowerCase())).size,
      pending: orders.filter(o => o.status === "new" || o.status === "confirmed").length
    };
  }, [orders]);

  const chartData = useMemo(() => {
    const days = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (11 - i));
      const key = d.toDateString();
      const dayOrders = orders.filter(o => new Date(o.created_at).toDateString() === key);
      return {
        label: d.toLocaleDateString("en-PK", { day: "2-digit", month: "short" }),
        count: dayOrders.length,
        revenue: dayOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0),
        completed: dayOrders.filter(o => o.status === "delivered").length,
        processing: dayOrders.filter(o => o.status === "processing" || o.status === "ready").length
      };
    });
    const max = Math.max(1, ...days.map(d => d.count));
    return days.map(d => ({ ...d, h: Math.max(5, d.count / max * 100) }));
  }, [orders]);

  const filteredOrders = useMemo(() => orders.filter(o =>
    `${o.shop_name} ${o.phone} ${o.product_name} ${o.status}`.toLowerCase().includes(search.toLowerCase())
  ), [orders, search]);

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    setNote(error ? "Could not update order status." : "Order status updated.");
    await load();
  }
  async function savePrice(p: Product, price: number) {
    if (!Number.isFinite(price) || price <= 0) return;
    const { error } = await supabase.from("products").update({ price }).eq("id", p.id);
    setNote(error ? "Could not update product price." : "Product price updated.");
    await load();
  }
  async function toggleProduct(p: Product) {
    const { error } = await supabase.from("products").update({ active: !p.active }).eq("id", p.id);
    setNote(error ? "Could not update product visibility." : "Product visibility updated.");
    await load();
  }
  async function addCampaign(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    const now = new Date(); const end = new Date(now.getTime() + 30 * 86400000);
    const { error } = await supabase.from("campaigns").insert({
      title: campaignTitle, description: campaignText, starts_at: now.toISOString(),
      ends_at: end.toISOString(), active: true, discount_percent: 0
    });
    setBusy(false); setNote(error ? `Campaign could not be created: ${error.message}` : "Campaign created.");
    if (!error) { setCampaignTitle(""); setCampaignText(""); }
  }
  async function logout() { await supabase.auth.signOut(); router.replace("/admin/login"); }
  function exportOrders() {
    const rows = [["Shop","Phone","Address","Product","Quantity","Total","Status","Date"],
      ...orders.map(o => [o.shop_name,o.phone,o.address,o.product_name,String(o.quantity),String(o.total_amount),o.status,o.created_at])];
    const csv = rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g,'""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a"); a.href = url; a.download = "orex-orders.csv"; a.click(); URL.revokeObjectURL(url);
  }

  if (!ready) return <div className="orex-admin-loading"><div className="oa-loader"/>Loading Orex Control Centre…</div>;

  const nav = (key: Tab, label: string, Icon: typeof LayoutDashboard, count?: number) => (
    <button className={`oa-nav-item ${tab === key ? "active" : ""}`} onClick={() => { setTab(key); setMobileNav(false); }} key={key}>
      <Icon size={17}/><span>{label}</span>{count ? <small>{count}</small> : null}
    </button>
  );

  return (
    <main className="orex-admin">
      <aside className={`oa-sidebar ${mobileNav ? "open" : ""}`}>
        <a href="/" className="oa-logo"><span className="oa-logo-mark">O</span><span>OREX<small>CONTROL CENTRE</small></span></a>
        <div className="oa-profile"><div className="oa-avatar">O</div><div><b>Orex Admin</b><small>Administrator</small></div><Settings size={16}/></div>
        <div className="oa-nav-caption">MAIN MENU</div>
        {nav("overview","Dashboard",LayoutDashboard)}
        {nav("orders","Orders",ShoppingBag, totals.pending)}
        {nav("products","Products",Package)}
        {nav("campaigns","Campaigns",Megaphone)}
        {nav("enquiries","Business Enquiries",Building2,enquiries.length)}
        <div className="oa-nav-caption oa-spaced">MANAGEMENT</div>
        <button className="oa-nav-item" onClick={() => router.push("/")}><Eye size={17}/><span>View Website</span></button>
        <button className="oa-nav-item" onClick={exportOrders}><FileText size={17}/><span>Export Orders</span></button>
        <div className="oa-sidebar-bottom">
          <div className="oa-help"><CircleHelp size={18}/><span><b>Need help?</b><small>Contact Orex support</small></span></div>
          <button className="oa-nav-item oa-logout" onClick={logout}><LogOut size={17}/><span>Sign out</span></button>
        </div>
      </aside>

      {mobileNav && <button className="oa-backdrop" aria-label="Close menu" onClick={() => setMobileNav(false)}/>}
      <section className="oa-main">
        <header className="oa-topbar">
          <button className="oa-icon-btn oa-mobile-menu" onClick={() => setMobileNav(!mobileNav)}><Menu size={19}/></button>
          <div className="oa-search"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search orders, shops, products…"/></div>
          <div className="oa-top-actions">
            <button className="oa-icon-btn" title="Help"><CircleHelp size={18}/></button>
            <button className="oa-icon-btn" title="Messages"><Mail size={18}/></button>
            <button className="oa-icon-btn oa-notice" title="Notifications"><Bell size={18}/><i>{totals.pending}</i></button>
            <div className="oa-language">EN <ChevronDown size={13}/></div>
            <div className="oa-user"><div className="oa-avatar small">O</div><span>Orex Admin</span><ChevronDown size={14}/></div>
          </div>
        </header>

        <div className="oa-content">
          <div className="oa-breadcrumb"><span>OREX</span><ChevronRight size={13}/><span>Admin</span><ChevronRight size={13}/><b>{tab === "overview" ? "Dashboard" : tab[0].toUpperCase()+tab.slice(1)}</b></div>
          <div className="oa-page-heading">
            <div><div className="oa-eyebrow">BUSINESS OVERVIEW</div><h1>{tab === "overview" ? "Dashboard" : tab === "enquiries" ? "Business Enquiries" : tab[0].toUpperCase()+tab.slice(1)}</h1><p>Monitor and manage your Orex Specs Cleaner business.</p></div>
            <div className="oa-heading-actions"><span className="oa-live"><i/> Live data</span><button className="oa-secondary-btn" onClick={() => void load()}><RefreshCw size={15}/> Refresh</button></div>
          </div>
          {note && <div className="oa-toast"><Sparkles size={15}/>{note}<button onClick={() => setNote("")}><X size={14}/></button></div>}

          {tab === "overview" && <>
            <div className="oa-stat-grid">
              <StatCard title="Monthly Sales" value={money(totals.revenue)} note="Current month order value" tone="cyan" icon={<Activity size={18}/>} />
              <StatCard title="Total Orders" value={String(orders.length)} note={`${totals.orders} received this month`} tone="violet" icon={<ShoppingBag size={18}/>} />
              <StatCard title="New Shops" value={String(new Set(orders.map(o => o.shop_name.toLowerCase())).size)} note={`${totals.shops} active this month`} tone="gold" icon={<Users size={18}/>} />
              <StatCard title="Pending Orders" value={String(totals.pending)} note="Awaiting next action" tone="blue" icon={<Package size={18}/>} />
            </div>

            <div className="oa-analytics-grid">
              <section className="oa-panel oa-chart-panel">
                <div className="oa-panel-head"><div><h2>Order Statistics</h2><p>Order activity over the last 12 days</p></div><span className="oa-period"><CalendarDays size={14}/> Last 12 days</span></div>
                <div className="oa-chart-legend"><span><i className="legend-line"/> Orders</span><span><i className="legend-bar"/> Revenue (scaled)</span></div>
                <div className="oa-chart">
                  <div className="oa-ylabels"><span>{Math.max(1,...chartData.map(d=>d.count))}</span><span>75%</span><span>50%</span><span>25%</span><span>0</span></div>
                  <div className="oa-chart-plot">
                    {[0,1,2,3,4].map(i=><div className="oa-gridline" key={i}/>)}
                    <div className="oa-bars">{chartData.map((d,i)=><div className="oa-bar-group" key={d.label}><div className="oa-bar" style={{height:`${Math.max(4,d.h)}%`}} title={`${d.count} orders · ${money(d.revenue)}`}/><span>{d.label}</span></div>)}</div>
                    <svg className="oa-line-svg" viewBox="0 0 1000 220" preserveAspectRatio="none" aria-label="Order trend line">
                      <polyline points={chartData.map((d,i)=>`${i*(1000/11)},${205-d.h*1.75}`).join(" ")} fill="none" stroke="#5ed7c3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                      {chartData.map((d,i)=><circle key={d.label} cx={i*(1000/11)} cy={205-d.h*1.75} r="4" fill="#70e4d1" stroke="#172236" strokeWidth="2"/>)}
                    </svg>
                  </div>
                </div>
                <div className="oa-chart-foot"><span>Daily activity</span><b>{orders.length} total orders recorded</b></div>
              </section>

              <section className="oa-panel oa-summary-panel">
                <div className="oa-panel-head"><div><h2>Business Snapshot</h2><p>Live operational summary</p></div><SlidersHorizontal size={17}/></div>
                <div className="oa-snapshot-highlight"><span>Order value</span><b>{money(orders.reduce((s,o)=>s+Number(o.total_amount||0),0))}</b><small>Across all recorded orders</small></div>
                <div className="oa-snapshot-grid">
                  <div><small>Products listed</small><b>{products.length}</b><span>In catalogue</span></div>
                  <div><small>Delivered</small><b>{orders.filter(o=>o.status==="delivered").length}</b><span>Completed orders</span></div>
                  <div><small>In progress</small><b>{orders.filter(o=>["processing","ready"].includes(o.status)).length}</b><span>Being prepared</span></div>
                  <div><small>Enquiries</small><b>{enquiries.length}</b><span>Business leads</span></div>
                </div>
                <button className="oa-link-btn" onClick={()=>setTab("orders")}>View all orders <ChevronRight size={15}/></button>
              </section>
            </div>

            <div className="oa-bottom-grid">
              <section className="oa-panel">
                <div className="oa-panel-head"><div><h2>Product Inventory</h2><p>Current products and pricing</p></div><button className="oa-small-btn" onClick={()=>setTab("products")}><Plus size={14}/> Manage</button></div>
                <div className="oa-inventory-list">
                  {products.map(p=><div className="oa-inventory-row" key={p.id}><div className="oa-product-thumb"><img src={p.image_url || (p.size_ml===30?"/orex-30ml.webp":"/orex-60ml.webp")} alt=""/></div><div className="oa-product-name"><b>{p.name}</b><small>{p.size_ml}ml cleaner</small></div><div className="oa-product-price"><small>Price</small><b>{money(Number(p.price))}</b></div><span className={`oa-stock ${p.active?"on":"off"}`}><i/>{p.active?"Active":"Hidden"}</span></div>)}
                  {!products.length && <Empty text="No products found in your catalogue."/>}
                </div>
              </section>
              <section className="oa-panel">
                <div className="oa-panel-head"><div><h2>Recent Orders</h2><p>Latest wholesale requests</p></div><button className="oa-small-btn" onClick={exportOrders}><Download size={14}/> Export CSV</button></div>
                <div className="oa-recent-list">
                  {orders.slice(0,5).map((o,i)=><div className="oa-recent-row" key={o.id}><div className="oa-order-avatar">{o.shop_name.slice(0,1).toUpperCase()}</div><div className="oa-order-shop"><b>{o.shop_name}</b><small>{o.product_name} · {o.quantity} pcs</small></div><div className="oa-order-amount"><b>{money(Number(o.total_amount))}</b><span className={statusClass(o.status)}>{o.status}</span></div></div>)}
                  {!orders.length && <Empty text="New orders will appear here."/>}
                </div>
                <button className="oa-link-btn" onClick={()=>setTab("orders")}>View all orders <ChevronRight size={15}/></button>
              </section>
            </div>
          </>}

          {tab === "orders" && <section className="oa-panel oa-full-panel"><div className="oa-panel-head"><div><h2>All Wholesale Orders</h2><p>{filteredOrders.length} matching orders</p></div><button className="oa-secondary-btn" onClick={exportOrders}><Download size={15}/> Export CSV</button></div><OrdersTable orders={filteredOrders} updateStatus={updateStatus}/></section>}

          {tab === "products" && <section className="oa-panel oa-full-panel"><div className="oa-panel-head"><div><h2>Product Inventory</h2><p>Update public prices and product visibility.</p></div></div><div className="oa-product-manage">{products.map(p=><div className="oa-manage-product" key={p.id}><img src={p.image_url || (p.size_ml===30?"/orex-30ml.webp":"/orex-60ml.webp")} alt=""/><div className="oa-manage-product-info"><b>{p.name}</b><small>{p.size_ml}ml · Wholesale product</small></div><label>Price (Rs.)<input type="number" min="1" defaultValue={p.price} onBlur={e=>{const v=Number(e.target.value);if(v>0&&v!==Number(p.price))void savePrice(p,v);}}/></label><button className={`oa-toggle ${p.active?"enabled":""}`} onClick={()=>void toggleProduct(p)}>{p.active?"Visible":"Hidden"}</button></div>)}</div></section>}

          {tab === "campaigns" && <section className="oa-panel oa-full-panel"><div className="oa-panel-head"><div><h2>Campaign Manager</h2><p>Create a campaign for your website.</p></div></div><form className="oa-campaign-form" onSubmit={addCampaign}><label>Campaign title<input value={campaignTitle} onChange={e=>setCampaignTitle(e.target.value)} required placeholder="e.g. Optical Shop Partnership"/></label><label>Campaign description<textarea value={campaignText} onChange={e=>setCampaignText(e.target.value)} required placeholder="Describe the campaign…"/></label><button className="oa-primary-btn" disabled={busy}>{busy?"Creating…":"Create 30-day campaign"}</button></form></section>}

          {tab === "enquiries" && <section className="oa-panel oa-full-panel"><div className="oa-panel-head"><div><h2>Business Enquiries</h2><p>Wholesale and custom branding requests.</p></div></div>{enquiries.length ? <div className="oa-table-wrap"><table className="oa-table"><thead><tr><th>Shop</th><th>Contact</th><th>Type</th><th>Phone</th><th>Status</th><th>Date</th></tr></thead><tbody>{enquiries.map(e=><tr key={e.id}><td><b>{e.shop_name}</b></td><td>{e.contact_name || "—"}</td><td>{e.enquiry_type.replace("_"," ")}</td><td>{e.phone}</td><td><span className={statusClass(e.status)}>{e.status}</span></td><td>{new Date(e.created_at).toLocaleDateString("en-PK")}</td></tr>)}</tbody></table></div>:<Empty text="No business enquiries received yet."/>}</section>}
          <footer className="oa-footer">OREX SPECS CLEANER <span>ADMINISTRATION · KARACHI, PAKISTAN</span></footer>
        </div>
      </section>
    </main>
  );
}

function StatCard({title,value,note,tone,icon}:{title:string;value:string;note:string;tone:string;icon:React.ReactNode}) {
  return <article className={`oa-stat-card tone-${tone}`}><div className="oa-stat-top"><span>{title}</span><i>{icon}</i></div><div className="oa-stat-bottom"><b>{value}</b><small>{note}</small></div><div className="oa-stat-ring"><span/></div></article>;
}
function Empty({text}:{text:string}) { return <div className="oa-empty">{text}</div>; }
function OrdersTable({orders,updateStatus}:{orders:Order[];updateStatus:(id:string,status:string)=>void}) {
  if (!orders.length) return <Empty text="No orders found yet."/>;
  return <div className="oa-table-wrap"><table className="oa-table"><thead><tr><th>Shop / Contact</th><th>Product</th><th>Quantity</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td><b>{o.shop_name}</b><small>{o.phone}<br/>{o.address}</small></td><td>{o.product_name}</td><td>{o.quantity} pcs</td><td><b>{money(Number(o.total_amount))}</b></td><td>{new Date(o.created_at).toLocaleDateString("en-PK")}</td><td><select className="oa-status-select" value={o.status} onChange={e=>updateStatus(o.id,e.target.value)}><option value="new">New</option><option value="confirmed">Confirmed</option><option value="processing">Processing</option><option value="ready">Ready</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select></td></tr>)}</tbody></table></div>;
}
