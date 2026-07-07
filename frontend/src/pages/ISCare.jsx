import React from "react";
import { Check, Sparkles } from "lucide-react";
import { useSettings, waLink } from "../lib/settings";

const PLANS = [
  {
    name: "Essencial", price: 29.9, tag: "Para começar",
    features: ["Suporte remoto", "Desconto em serviços", "Diagnóstico prioritário", "Atendimento via WhatsApp"],
  },
  {
    name: "Plus", price: 59.9, tag: "Mais escolhido", highlight: true,
    features: ["Tudo do Essencial", "Limpeza lógica do computador", "Configuração de celulares", "Backup e migração", "Descontos maiores em acessórios"],
  },
  {
    name: "Premium", price: 99.9, tag: "Experiência completa",
    features: ["Tudo do Plus", "Prioridade máxima", "Suporte remoto ilimitado", "Atendimento residencial/empresarial", "Revisão preventiva anual", "Condições especiais em seminovos"],
  },
];

export default function ISCare() {
  const settings = useSettings();
  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16">
      <p className="text-[#F5D67A] text-sm uppercase tracking-widest mb-2">iS Care</p>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">Planos mensais premium</h1>
      <p className="mt-4 text-[#A0A0A6] max-w-2xl">Cuide da sua tecnologia com um clube exclusivo. Suporte contínuo, descontos e prioridade em todos os serviços iS Tech.</p>

      <div className="mt-14 grid md:grid-cols-3 gap-6">
        {PLANS.map((p) => (
          <div
            key={p.name}
            data-testid={`plan-${p.name.toLowerCase()}`}
            className={`rounded-3xl p-8 relative ${p.highlight ? "tracing-border" : "is-card"}`}
          >
            {p.highlight && (
              <span className="absolute -top-3 left-8 text-xs px-3 py-1 rounded-full bg-[#D4AF37] text-white flex items-center gap-1">
                <Sparkles size={12} /> {p.tag}
              </span>
            )}
            <h3 className="font-display text-2xl font-semibold">{p.name}</h3>
            <p className="text-xs text-[#A0A0A6] mt-1">{p.tag}</p>
            <div className="mt-6">
              <span className="font-display text-5xl font-semibold">R$ {p.price.toFixed(2).replace(".", ",")}</span>
              <span className="text-[#A0A0A6]">/mês</span>
            </div>
            <ul className="mt-8 space-y-3">
              {p.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <Check size={16} className="text-[#D4AF37] shrink-0 mt-0.5" /> <span>{f}</span>
                </li>
              ))}
            </ul>
            <a
              data-testid={`sign-plan-${p.name.toLowerCase()}`}
              href={waLink(settings, `Olá iS Tech! Quero assinar o plano ${p.name} (R$ ${p.price}/mês).`)}
              target="_blank" rel="noreferrer"
              className="mt-8 block text-center btn-primary rounded-full py-3 text-sm font-medium"
            >
              Assinar Plano
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
