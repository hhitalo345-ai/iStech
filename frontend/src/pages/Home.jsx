import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck, Zap, Wrench, RefreshCcw, Headphones, Search, ArrowRight, Sparkles, Star,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { api } from "../lib/api";
import { useSettings, waLink } from "../lib/settings";
import { useEffect, useState } from "react";

const DIFFERENTIALS = [
  { icon: ShieldCheck, title: "Garantia nos serviços", desc: "Todos os reparos com garantia oficial iS Tech." },
  { icon: Wrench, title: "Técnicos especializados", desc: "Equipe certificada em micro-soldagem e software." },
  { icon: Zap, title: "Atendimento rápido", desc: "Diagnóstico em até 30 minutos." },
  { icon: RefreshCcw, title: "Seminovos revisados", desc: "iS Select: 100% testados e garantidos." },
  { icon: Headphones, title: "Suporte remoto", desc: "Resolvemos sem você sair de casa." },
  { icon: Search, title: "Diagnóstico transparente", desc: "Orçamento claro, sem surpresas." },
];

export default function Home() {
  const settings = useSettings();
  const [testimonials, setTestimonials] = useState([]);
  useEffect(() => {
    api.get("/testimonials").then((r) => setTestimonials(r.data)).catch(() => {});
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="hero-glow absolute inset-0" />
        <div className="relative max-w-7xl mx-auto px-5 lg:px-8 pt-16 md:pt-24 pb-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full border border-[#262626] text-[#F5D67A] mb-6">
                <Sparkles size={14} /> Cachoeira Alta — GO
              </span>
              <h1 className="font-display text-5xl md:text-7xl font-semibold leading-[1.02] tracking-tight">
                Tecnologia com <span className="text-[#D4AF37]">confiança</span>.
              </h1>
              <p className="mt-6 text-lg md:text-xl text-[#A0A0A6] max-w-xl">
                Assistência, seminovos e soluções inteligentes. Atendimento premium para você e sua empresa.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  data-testid="hero-whatsapp-btn"
                  href={waLink(settings, "Olá iS Tech! Gostaria de um orçamento.")}
                  target="_blank" rel="noreferrer"
                  className="btn-primary rounded-full px-6 py-3 text-sm font-medium inline-flex items-center gap-2"
                >
                  Solicitar orçamento <ArrowRight size={16} />
                </a>
                <Link
                  data-testid="hero-shop-btn"
                  to="/loja"
                  className="rounded-full px-6 py-3 text-sm font-medium border border-[#262626] hover:border-[#D4AF37] transition-colors inline-flex items-center gap-2"
                >
                  Comprar acessórios <ArrowRight size={16} />
                </Link>
              </div>
              <div className="mt-10 flex items-center gap-8 text-sm text-[#A0A0A6]">
                <div><span className="text-white text-2xl font-display font-semibold">10K+</span><br/>Reparos realizados</div>
                <div><span className="text-white text-2xl font-display font-semibold">98%</span><br/>Satisfação</div>
                <div><span className="text-white text-2xl font-display font-semibold">90d</span><br/>Garantia</div>
              </div>
            </motion.div>
          </div>
          <motion.div className="lg:col-span-5 relative" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }}>
            <div className="tracing-border rounded-3xl p-2">
              <img
                src="https://images.pexels.com/photos/22032432/pexels-photo-22032432.jpeg?w=1200"
                alt="iS Tech"
                className="w-full aspect-[4/5] object-cover rounded-2xl"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* DIFFERENTIALS - Bento */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-[#F5D67A] text-sm uppercase tracking-widest mb-2">Diferenciais</p>
            <h2 className="font-display text-4xl md:text-5xl font-semibold tracking-tight">Por que escolher a iS Tech</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {DIFFERENTIALS.map((d, idx) => {
            const spans = ["md:col-span-5", "md:col-span-4", "md:col-span-3", "md:col-span-4", "md:col-span-4", "md:col-span-4"];
            const Icon = d.icon;
            return (
              <div
                key={idx}
                data-testid={`diff-${idx}`}
                className={`is-card rounded-2xl p-6 md:p-8 ${spans[idx]}`}
              >
                <Icon size={28} className="text-[#D4AF37] mb-4" />
                <h3 className="font-display text-xl font-semibold mb-2">{d.title}</h3>
                <p className="text-sm text-[#A0A0A6]">{d.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Services CTA */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-16 grid md:grid-cols-2 gap-6">
        {[
          { to: "/assistencia", title: "Assistência Técnica", desc: "Troca de tela, bateria, micro-soldagem, recuperação de dados e mais.", img: "https://images.pexels.com/photos/6755056/pexels-photo-6755056.jpeg?w=1000" },
          { to: "/is-select", title: "iS Select", desc: "Seminovos revisados com garantia iS Tech e parcelamento facilitado.", img: "https://images.pexels.com/photos/6751554/pexels-photo-6751554.jpeg?w=1000" },
          { to: "/suporte", title: "Suporte Online", desc: "Formatação, instalação de programas, remoção de vírus — remotamente.", img: "https://images.pexels.com/photos/7681300/pexels-photo-7681300.jpeg?w=1000" },
          { to: "/is-care", title: "Planos iS Care", desc: "Assinatura mensal com suporte prioritário e descontos exclusivos.", img: "https://images.unsplash.com/photo-1550041473-d296a3a8a18a?w=1000" },
        ].map((c, i) => (
          <Link key={i} to={c.to} data-testid={`home-cta-${i}`} className="group is-card rounded-3xl overflow-hidden">
            <div className="aspect-[16/9] overflow-hidden">
              <img src={c.img} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="p-6">
              <h3 className="font-display text-2xl font-semibold">{c.title}</h3>
              <p className="text-[#A0A0A6] mt-2">{c.desc}</p>
              <p className="mt-4 text-[#D4AF37] text-sm inline-flex items-center gap-1">Explorar <ArrowRight size={14} /></p>
            </div>
          </Link>
        ))}
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-16">
        <p className="text-[#F5D67A] text-sm uppercase tracking-widest mb-2">Avaliações</p>
        <h2 className="font-display text-4xl md:text-5xl font-semibold tracking-tight mb-10">Clientes que confiam</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {testimonials.slice(0, 4).map((t) => (
            <div key={t.id} data-testid={`testimonial-${t.id}`} className="is-card rounded-2xl p-6">
              <div className="flex text-[#D4AF37] mb-3">
                {Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={14} fill="#D4AF37" />)}
              </div>
              <p className="text-sm text-[#F5F5F7] mb-4">"{t.comment}"</p>
              <p className="text-xs text-[#A0A0A6]">— {t.name} · {t.service}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
