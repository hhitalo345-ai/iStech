import React from "react";
import { Building2, Network, Shield, Wrench, Users, ChevronRight } from "lucide-react";
import { useSettings, waLink } from "../lib/settings";

const B2B = [
  { icon: Wrench, title: "Manutenção preventiva", desc: "Contratos mensais que evitam paradas na sua operação." },
  { icon: Network, title: "Configuração de redes", desc: "Roteadores, servidores, VPN, Wi-Fi corporativo." },
  { icon: Shield, title: "Suporte remoto ilimitado", desc: "Sua equipe sempre atendida em minutos." },
  { icon: Building2, title: "Formatação e provisionamento", desc: "Prepare novas máquinas com padrão corporativo." },
  { icon: Users, title: "Consultoria em tecnologia", desc: "Estratégia de TI para PMEs e empresas em crescimento." },
];

export default function Empresarial() {
  const settings = useSettings();
  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16">
      <div className="grid lg:grid-cols-2 gap-10 items-start">
        <div>
          <p className="text-[#F5D67A] text-sm uppercase tracking-widest mb-2">Empresarial</p>
          <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">Tecnologia para sua empresa</h1>
          <p className="mt-4 text-[#A0A0A6]">Contratos flexíveis para empresas que valorizam performance, segurança e continuidade. Reduza custos e ganhe tranquilidade.</p>
          <a
            data-testid="b2b-whatsapp"
            href={waLink(settings, "Olá! Quero saber sobre contratos empresariais iS Tech.")}
            target="_blank" rel="noreferrer"
            className="mt-8 inline-flex btn-primary rounded-full px-6 py-3 text-sm font-medium items-center gap-2"
          >
            Falar com consultor <ChevronRight size={16} />
          </a>
        </div>
        <div className="grid gap-3">
          {B2B.map((s, i) => (
            <div key={i} data-testid={`b2b-${i}`} className="is-card rounded-2xl p-5 flex items-start gap-4">
              <s.icon size={22} className="text-[#D4AF37] mt-1" />
              <div>
                <h3 className="font-display text-base font-semibold">{s.title}</h3>
                <p className="text-sm text-[#A0A0A6] mt-1">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
