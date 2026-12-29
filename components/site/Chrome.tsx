"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, ShoppingCart, ShieldCheck, MessageCircle, UserRound } from "lucide-react";
import Bubbles from "./Bubbles";
import { useContent, useShop, waNumber } from "./store";

const LINKS = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/shop", label: "Shop", Icon: ShoppingBag },
  { href: "/cart", label: "Cart", Icon: ShoppingCart },
  { href: "/account", label: "Account", Icon: UserRound },
  { href: "/admin", label: "Admin", Icon: ShieldCheck }
];

export default function Chrome({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { cart } = useShop();
  const { whatsapp } = useContent();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const badge = (href: string) => (href === "/cart" && cart.length > 0 ? <em>{cart.length}</em> : null);

  return (
    <div className="site">
      <div className="streaks" aria-hidden="true"><i /><i /><i /><i /></div>
      <Bubbles />

      <header className="top">
        <Link href="/" className="brand" aria-label="Orex Specs Cleaner home">
          <img src="/logo.webp" alt="" /><span>Specs Cleaner</span>
        </Link>
        <nav className="pill" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}>{l.label}{badge(l.href)}</Link>
          ))}
        </nav>
        <a className="call" href={`https://wa.me/${waNumber(whatsapp)}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${whatsapp}`}>
          <i><MessageCircle size={17} /></i><span>{whatsapp}</span>
        </a>
      </header>

      <main key={path} className="page">{children}</main>

      <nav className="dock" aria-label="Quick menu">
        {LINKS.map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}>
            <span><Icon size={22} />{badge(href)}</span>{label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
