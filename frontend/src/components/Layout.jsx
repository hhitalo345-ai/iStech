import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, ShoppingCart, MessageCircle, Search } from "lucide-react";
import { useCart } from "../lib/cart";
import { useSettings, waLink } from "../lib/settings";

const NAV = [
  { to: "/", label: "Início" },
  { to: "/assistencia", label: "Assistência" },
  { to: "/is-select", label: "iS Select" },
  { to: "/loja", label: "Loja" },
  { to: "/suporte", label: "Suporte" },
  { to: "/is-care", label: "iS Care" },
  { to: "/empresarial", label: "Empresarial" },
  { to: "/diagnostico", label: "Diagnóstico IA" },
  { to: "/blog", label: "Blog" },
  { to: "/quem-somos", label: "Sobre" },
  { to: "/contato", label: "Contato" },
];

export default function Layout({ children, onOpenCart }) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const { count } = useCart();
  const settings = useSettings();
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F7]">
      <header
        data-testid="site-header"
        className="sticky top-0 z-40 backdrop-blur-xl bg-[#0A0A0A]/75 border-b border-[#262626]"
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8 flex items-center justify-between h-16">
          <Link data-testid="brand-link" to="/" className="flex items-center gap-2">
            <span className="w-9 h-9 grid place-items-center rounded-full bg-black border border-[#D4AF37] font-display font-bold text-white">iS</span>
            <span className="font-display font-semibold tracking-tight text-lg">iS <span className="text-[#D4AF37]">Tech</span></span>
          </Link>
          <nav className="hidden xl:flex items-center gap-1">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                data-testid={`nav-${n.to.replace(/\//g, "") || "home"}`}
                className={({ isActive }) =>
                  `px-3 py-2 text-sm rounded-full transition-colors ${
                    isActive ? "text-white bg-[#1A1A1A]" : "text-[#A0A0A6] hover:text-white"
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              data-testid="open-cart-btn"
              onClick={onOpenCart}
              className="relative w-10 h-10 grid place-items-center rounded-full bg-[#121212] border border-[#262626] hover:border-[#D4AF37]"
            >
              <ShoppingCart size={18} />
              {count > 0 && (
                <span
                  data-testid="cart-count"
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-[#D4AF37] text-[11px] font-semibold"
                >
                  {count}
                </span>
              )}
            </button>
            <a
              data-testid="header-whatsapp"
              href={waLink(settings, "Olá! Vim pelo site da iS Tech.")}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex btn-primary rounded-full px-4 py-2 text-sm font-medium"
            >
              Falar no WhatsApp
            </a>
            <button
              data-testid="mobile-menu-btn"
              className="xl:hidden w-10 h-10 grid place-items-center rounded-full bg-[#121212] border border-[#262626]"
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {open && (
          <div className="xl:hidden border-t border-[#262626] bg-[#0A0A0A]">
            <div className="max-w-7xl mx-auto px-5 py-3 grid grid-cols-2 gap-1">
              {NAV.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className={`px-3 py-2 rounded-lg text-sm ${
                    loc.pathname === n.to ? "bg-[#1A1A1A] text-white" : "text-[#A0A0A6]"
                  }`}
                >
                  {n.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      <main>{children}</main>

      {/* Floating WhatsApp */}
      <a
        data-testid="floating-whatsapp"
        href={waLink(settings, "Olá iS Tech! Preciso de ajuda.")}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full px-4 py-3 bg-[#25D366] text-black font-semibold shadow-2xl hover:scale-105 transition-transform"
      >
        <MessageCircle size={20} />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      <footer className="border-t border-[#262626] mt-24">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-14 grid md:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-9 h-9 grid place-items-center rounded-full bg-black border border-[#D4AF37] font-display font-bold text-white">iS</span>
              <span className="font-display font-semibold text-lg">iS <span className="text-[#D4AF37]">Tech</span></span>
            </div>
            <p className="text-sm text-[#A0A0A6]">
              Tecnologia com confiança. Assistência, seminovos e soluções inteligentes.
            </p>
          </div>
          <div>
            <h4 className="font-display font-semibold mb-3">Serviços</h4>
            <ul className="text-sm text-[#A0A0A6] space-y-2">
              <li><Link to="/assistencia">Assistência Técnica</Link></li>
              <li><Link to="/suporte">Suporte Online</Link></li>
              <li><Link to="/is-care">Planos iS Care</Link></li>
              <li><Link to="/empresarial">Empresarial</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display font-semibold mb-3">Comprar</h4>
            <ul className="text-sm text-[#A0A0A6] space-y-2">
              <li><Link to="/is-select">iS Select — Seminovos</Link></li>
              <li><Link to="/loja">Loja de acessórios</Link></li>
              <li><Link to="/rastreio">Rastreio de reparo</Link></li>
              <li><Link to="/diagnostico">Diagnóstico IA</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display font-semibold mb-3">Contato</h4>
            <ul className="text-sm text-[#A0A0A6] space-y-2">
              <li>Cachoeira Alta — GO</li>
              <li>{settings?.email || "contato@istech.com.br"}</li>
              <li>{settings?.whatsapp_display || "(64) 99999-0000"}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#262626] py-6 text-center text-xs text-[#A0A0A6]">
          © {new Date().getFullYear()} iS Tech. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  );
}
