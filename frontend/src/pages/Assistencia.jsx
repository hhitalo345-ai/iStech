import React from "react";
import { Smartphone, Battery, Cable, Cpu, HardDrive, RefreshCw, Monitor, Zap, ShieldCheck, Database, Wrench } from "lucide-react";
import { useSettings, waLink } from "../lib/settings";

const SERVICES = [
  { icon: Smartphone, name: "Troca de tela", desc: "Reposição de displays originais e compatíveis para todas as marcas." },
  { icon: Battery, name: "Troca de bateria", desc: "Baterias novas com garantia. Recupere a autonomia do seu aparelho." },
  { icon: Cable, name: "Troca de conectores", desc: "Conector de carga, alto-falante, receptor e mais." },
  { icon: Cpu, name: "Microsoldagem", desc: "Reparos em placa lógica com equipamentos de precisão." },
  { icon: RefreshCw, name: "Recuperação de aparelhos", desc: "Aparelhos molhados, com placa danificada ou sem imagem." },
  { icon: Wrench, name: "Software Android", desc: "Formatação, atualização, desbloqueio e otimização." },
  { icon: ShieldCheck, name: "Software iPhone", desc: "iOS, iCloud, restauração e desbloqueio iTunes." },
  { icon: Monitor, name: "Formatação de computadores", desc: "Windows, macOS e Linux com backup completo dos seus dados." },
  { icon: Zap, name: "Limpeza preventiva", desc: "Limpeza interna, troca de pasta térmica e higienização." },
  { icon: HardDrive, name: "Upgrade SSD e memória", desc: "Deixe seu computador até 10x mais rápido." },
  { icon: Database, name: "Recuperação de dados", desc: "HDs, SSDs, cartões e pendrives com falha." },
];

export default function Assistencia() {
  const settings = useSettings();
  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16">
      <p className="text-[#F5D67A] text-sm uppercase tracking-widest mb-2">Assistência Técnica</p>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">Reparos com garantia</h1>
      <p className="mt-4 text-[#A0A0A6] max-w-2xl">Diagnóstico transparente, peças de qualidade, técnicos certificados. Sua tecnologia em boas mãos.</p>

      <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SERVICES.map((s, i) => (
          <div key={i} data-testid={`service-${i}`} className="is-card rounded-2xl p-6">
            <s.icon size={26} className="text-[#D4AF37] mb-4" />
            <h3 className="font-display text-lg font-semibold mb-2">{s.name}</h3>
            <p className="text-sm text-[#A0A0A6]">{s.desc}</p>
            <a
              data-testid={`service-quote-${i}`}
              href={waLink(settings, `Olá! Gostaria de um orçamento para: ${s.name}`)}
              target="_blank" rel="noreferrer"
              className="mt-5 inline-flex btn-primary rounded-full px-4 py-2 text-xs font-medium"
            >
              Solicitar orçamento
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
